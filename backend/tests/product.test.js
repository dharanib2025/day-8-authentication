
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import Product from "../models/Product.js";

// Connect to separate test database
beforeAll(async () => {
    if (!process.env.MONGODB_TEST_URI) {
        throw new Error("MONGODB_TEST_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_TEST_URI, {
        serverSelectionTimeoutMS: 15000
    });
}, 60000);

// Clean up test products
afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
        await Product.deleteMany({
            name: "Jest Test Product"
        });
    }
});

// Close database connection
afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
    }
});

describe("Product API", () => {

    // TEST 1: Add a new product
    test("should add a new product", async () => {
        const response = await request(app)
            .post("/api/products")
            .send({
                name: "Jest Test Product",
                description: "Product created during testing",
                price: 1500,
                category: "Electronics"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe(
            "Product added successfully"
        );
        expect(response.body.product.name).toBe(
            "Jest Test Product"
        );

        const product = await Product.findOne({
            name: "Jest Test Product"
        });

        expect(product).not.toBeNull();
    });

    // TEST 2: Delete an existing product
    test("should delete an existing product", async () => {
        const createResponse = await request(app)
            .post("/api/products")
            .send({
                name: "Jest Test Product",
                description: "Product created during testing",
                price: 1500,
                category: "Electronics"
            });

        expect(createResponse.statusCode).toBe(201);

        const productId = createResponse.body.product._id;

        const deleteResponse = await request(app)
            .delete(`/api/products/${productId}`);

        expect(deleteResponse.statusCode).toBe(200);
        expect(deleteResponse.body.message).toBe(
            "Product deleted successfully"
        );

        const product = await Product.findById(productId);

        expect(product).toBeNull();
    });

});
