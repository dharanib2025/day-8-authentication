
import { useEffect, useState } from "react";
import "./MemberDashboard.css";

const TASK_API = "http://localhost:5000/api/tasks";

function MemberDashboard({ user, onLogout }) {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [filter, setFilter] = useState("All");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");

    async function loadTasks() {
        try {
            const response = await fetch(TASK_API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load tasks");
            }

            setTasks(data);
        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadTasks();
    }, []);

    async function createTask(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(TASK_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description,
                    priority
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create task");
            }

            setTitle("");
            setDescription("");
            setPriority("Medium");
            setMessage("Task created successfully!");

            await loadTasks();

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function updateTask(taskId, status) {
        try {
            const response = await fetch(`${TASK_API}/${taskId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update task");
            }

            setMessage("Task updated successfully!");
            await loadTasks();

        } catch (error) {
            setMessage(error.message);
        }
    }

    async function deleteTask(taskId) {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            const response = await fetch(`${TASK_API}/${taskId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete task");
            }

            setMessage("Task deleted successfully!");
            await loadTasks();

        } catch (error) {
            setMessage(error.message);
        }
    }

    const filteredTasks = filter === "All"
        ? tasks
        : tasks.filter(task => task.status === filter);

    return (
        <div className="member-dashboard">

            <header className="member-header">
                <div>
                    <h1>Member Dashboard</h1>
                    <p>Smart User Management System</p>
                </div>

                <button onClick={onLogout}>Logout</button>
            </header>

            <main className="member-content">

                <section className="welcome-section">
                    <h2>Welcome, {user.name}! 👋</h2>
                    <p>Manage your personal tasks here.</p>
                </section>

                <section className="profile-card">
                    <h2>My Profile</h2>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>
                </section>

                <section className="profile-card">
                    <h2>Create New Task</h2>

                    <form onSubmit={createTask}>
                        <div className="task-form-group">
                            <label>Task Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="Enter task title"
                                required
                            />
                        </div>

                        <div className="task-form-group">
                            <label>Description</label>
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Enter task description"
                            />
                        </div>

                        <div className="task-form-group">
                            <label>Priority</label>
                            <select
                                value={priority}
                                onChange={e => setPriority(e.target.value)}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Create Task"}
                        </button>
                    </form>
                </section>

                <section className="profile-card">
                    <h2>My Tasks ({tasks.length})</h2>

                    <div className="task-filters">
                        {["All", "Pending", "In Progress", "Completed"].map(item => (
                            <button
                                key={item}
                                className={filter === item ? "selected-filter" : ""}
                                onClick={() => setFilter(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    {message && <p className="task-message">{message}</p>}

                    {filteredTasks.length === 0 ? (
                        <p>No tasks found. Create your first task!</p>
                    ) : (
                        <div className="task-list">
                            {filteredTasks.map(task => (
                                <div className="task-card" key={task._id}>
                                    <h3>{task.title}</h3>
                                    <p>{task.description || "No description"}</p>

                                    <p>
                                        <strong>Priority:</strong> {task.priority}
                                    </p>

                                    <p>
                                        <strong>Status:</strong> {task.status}
                                    </p>

                                    <div className="task-actions">
                                        <select
                                            value={task.status}
                                            onChange={e =>
                                                updateTask(task._id, e.target.value)
                                            }
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                        </select>

                                        <button
                                            type="button"
                                            className="delete-task"
                                            onClick={() => deleteTask(task._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default MemberDashboard;
