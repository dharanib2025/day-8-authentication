
import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const AUTH_API = "http://localhost:5000/api/auth";
const TASK_API = "http://localhost:5000/api/tasks";
const PRODUCT_API = "http://localhost:5000/api/products";

function AdminDashboard({ user, onLogout }) {
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [products, setProducts] = useState([]);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    async function loadDashboard() {
        setLoading(true);

        try {
            const [userRes, taskRes, productRes] = await Promise.all([
                fetch(`${AUTH_API}/users`, { headers }),
                fetch(TASK_API, { headers }),
                fetch(PRODUCT_API)
            ]);

            const userData = await userRes.json();
            const taskData = await taskRes.json();
            const productData = await productRes.json();

            if (!userRes.ok) throw new Error(userData.message || "Unable to load users");
            if (!taskRes.ok) throw new Error(taskData.message || "Unable to load tasks");
            if (!productRes.ok) throw new Error(productData.message || "Unable to load products");

            setUsers(Array.isArray(userData) ? userData : userData.users || []);
            setTasks(Array.isArray(taskData) ? taskData : taskData.tasks || []);
            setProducts(Array.isArray(productData) ? productData : productData.products || []);

            setMessage("");
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    async function addProduct(e) {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(PRODUCT_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    description,
                    price: Number(price),
                    category
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to add product");
            }

            setName("");
            setDescription("");
            setPrice("");
            setCategory("");
            setMessage("Product added successfully!");

            await loadDashboard();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function deleteProduct(id) {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            const response = await fetch(`${PRODUCT_API}/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete product");
            }

            setMessage("Product deleted successfully!");
            await loadDashboard();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function deleteTask(id) {
        if (!window.confirm("Delete this task?")) return;

        try {
            const response = await fetch(`${TASK_API}/${id}`, {
                method: "DELETE",
                headers
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.message || "Unable to delete task");

            setMessage("Task deleted successfully!");
            await loadDashboard();
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Smart User Management System</p>
                </div>
                <button onClick={onLogout}>Logout</button>
            </header>

            <main className="admin-content">
                <section className="admin-welcome">
                    <h2>Welcome, {user.name}! 👋</h2>
                    <p>Manage users, tasks and products.</p>
                </section>

                <section className="admin-stats">
                    <div className="admin-stat-card">
                        <h3>{users.length}</h3>
                        <p>Total Users</p>
                    </div>
                    <div className="admin-stat-card">
                        <h3>{tasks.length}</h3>
                        <p>Total Tasks</p>
                    </div>
                    <div className="admin-stat-card">
                        <h3>{products.length}</h3>
                        <p>Total Products</p>
                    </div>
                </section>

                {message && <p className="admin-message">{message}</p>}

                {loading ? (
                    <p>Loading dashboard...</p>
                ) : (
                    <>
                        <section className="admin-section">
                            <h2>All Users</h2>
                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(item => (
                                            <tr key={item._id}>
                                                <td>{item.name}</td>
                                                <td>{item.email}</td>
                                                <td>{item.role}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {users.length === 0 && <p>No users found.</p>}
                            </div>
                        </section>

                        <section className="admin-section">
                            <h2>Add New Product</h2>

                            <form onSubmit={addProduct} className="product-form">
                                <label>Product Name</label>
                                <input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Enter product name"
                                    required
                                />

                                <label>Description</label>
                                <textarea
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder="Enter description"
                                    required
                                />

                                <label>Price</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    placeholder="Enter price"
                                    required
                                />

                                <label>Category</label>
                                <input
                                    value={category}
                                    onChange={e => setCategory(e.target.value)}
                                    placeholder="Enter category"
                                    required
                                />

                                <button type="submit">Add Product</button>
                            </form>
                        </section>

                        <section className="admin-section">
                            <h2>All Products ({products.length})</h2>

                            <div className="admin-product-list">
                                {products.map(product => (
                                    <div className="admin-product-card" key={product._id}>
                                        <div>
                                            <h3>{product.name}</h3>
                                            <p>{product.description}</p>
                                            <p>Category: {product.category}</p>
                                            <p>Price: ₹{product.price}</p>
                                        </div>

                                        <button
                                            className="admin-delete-btn"
                                            onClick={() => deleteProduct(product._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {products.length === 0 && <p>No products available.</p>}
                        </section>

                        <section className="admin-section">
                            <h2>All Tasks ({tasks.length})</h2>

                            <div className="admin-task-list">
                                {tasks.map(task => (
                                    <div className="admin-task-card" key={task._id}>
                                        <div>
                                            <h3>{task.title}</h3>
                                            <p>{task.description}</p>
                                            <p>Status: {task.status}</p>
                                            <p>Priority: {task.priority}</p>
                                        </div>

                                        <button
                                            className="admin-delete-btn"
                                            onClick={() => deleteTask(task._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {tasks.length === 0 && <p>No tasks found.</p>}
                        </section>
                    </>
                )}

                <button className="admin-refresh-btn" onClick={loadDashboard}>
                    Refresh Dashboard
                </button>
            </main>
        </div>
    );
}

export default AdminDashboard;
