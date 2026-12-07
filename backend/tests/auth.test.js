
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);


import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import User from "../models/User.js";

// Connect to separate test database
beforeAll(async () => {
    if (!process.env.MONGODB_TEST_URI) {
        throw new Error("MONGODB_TEST_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_TEST_URI);
});

// Delete only the test user
afterEach(async () => {
    await User.deleteMany({
        email: "rahul@gmail.com"
    });
});

// Close database connection
afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
    }
});

describe("Authentication API", () => {

    // TEST 1: Register a new user
    test("should register a new user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul@gmail.com",
                password: "Rahul@123"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe("User registered successfully");
        expect(response.body.user.email).toBe("rahul@gmail.com");

        const user = await User.findOne({
            email: "rahul@gmail.com"
        });

        expect(user).not.toBeNull();
        expect(user.password).not.toBe("Rahul@123");
    });

    // TEST 2: Reject registration without password
    test("should not register a user without password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul@gmail.com"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Name, email and password are required"
        );

        const user = await User.findOne({
            email: "rahul@gmail.com"
        });

        expect(user).toBeNull();
    });

    // TEST 3: Reject duplicate email
    test("should reject duplicate email", async () => {
        const userData = {
            name: "Rahul",
            email: "rahul@gmail.com",
            password: "Rahul@123"
        };

        const firstResponse = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(firstResponse.statusCode).toBe(201);

        const secondResponse = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(secondResponse.statusCode).toBe(409);
        expect(secondResponse.body.message).toBe("User already exists");
    });

    // TEST 4: Login with correct credentials
    test("should login with correct credentials", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul@gmail.com",
                password: "Rahul@123"
            });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "rahul@gmail.com",
                password: "Rahul@123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Login successful");
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe("rahul@gmail.com");
        expect(response.body.user.role).toBe("member");
    });

    // TEST 5: Login with incorrect password
    test("should reject login with incorrect password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rahul",
                email: "rahul@gmail.com",
                password: "Rahul@123"
            });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "rahul@gmail.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

});
