
import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const validStatuses = ["Pending", "In Progress", "Completed"];
const validPriorities = ["Low", "Medium", "High"];

// CREATE TASK
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, description, status, priority } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority"
            });
        }

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            userId: req.user._id
        });

        res.status(201).json(task);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET TASKS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const filter = {};

        // Members see only their own tasks.
        // Admins can see all tasks.
        if (req.user.role !== "admin") {
            filter.userId = req.user._id;
        }

        if (req.query.status) {
            if (!validStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            filter.status = req.query.status;
        }

        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET TASK BY ID
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.userId = req.user._id;
        }

        const task = await Task.findOne(filter);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE TASK
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const updates = {};

        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (status !== undefined) updates.status = status;
        if (priority !== undefined) updates.priority = priority;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        if (updates.title !== undefined &&
            (!updates.title || !updates.title.trim())) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        if (priority !== undefined && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.userId = req.user._id;
        }

        const task = await Task.findOneAndUpdate(
            filter,
            updates,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found or access denied"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE TASK
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.userId = req.user._id;
        }

        const task = await Task.findOneAndDelete(filter);

        if (!task) {
            return res.status(404).json({
                message: "Task not found or access denied"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
