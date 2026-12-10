
import { useState } from "react";
import "./App.css";

import MemberDashboard from "./MemberDashboard";
import AdminDashboard from "./AdminDashboard";

const API = "http://localhost:5000/api/auth";

function App() {
    const [isLogin, setIsLogin] = useState(true);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    function switchForm(loginMode) {
        setIsLogin(loginMode);
        setMessage("");
        setName("");
        setPassword("");
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        const endpoint = isLogin ? "login" : "register";

        const body = isLogin
            ? { email, password }
            : { name, email, password, role: "member" };

        try {
            const response = await fetch(`${API}/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            if (isLogin) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));

                setUser(data.user);
                setMessageType("success");
                setMessage("Login successful!");
            } else {
                setIsLogin(true);
                setPassword("");
                setName("");

                setMessageType("success");
                setMessage("Account created successfully! Please login.");
            }

        } catch (error) {
            setMessageType("error");
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setEmail("");
        setPassword("");
        setMessage("");
        setIsLogin(true);
    }

    // ADMIN DASHBOARD
    if (user && user.role === "admin") {
        return (
            <AdminDashboard
                user={user}
                onLogout={handleLogout}
            />
        );
    }

    // MEMBER DASHBOARD
    if (user && user.role === "member") {
        return (
            <MemberDashboard
                user={user}
                onLogout={handleLogout}
            />
        );
    }

    // LOGIN AND SIGNUP PAGE
    return (
        <div className="auth-container">
            <div className="auth-card">

                <div className="brand">
                    <h1>Day 8</h1>
                    <p>Smart User Management System</p>
                </div>

                <div className="tabs">
                    <button
                        className={isLogin ? "active" : ""}
                        onClick={() => switchForm(true)}
                        type="button"
                    >
                        Login
                    </button>

                    <button
                        className={!isLogin ? "active" : ""}
                        onClick={() => switchForm(false)}
                        type="button"
                    >
                        Sign Up
                    </button>
                </div>

                <h2>
                    {isLogin ? "Welcome Back!" : "Create Account"}
                </h2>

                <p className="subtitle">
                    {isLogin
                        ? "Login to continue to your account"
                        : "Register as a new member"}
                </p>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />
                    </div>

                    {message && (
                        <p className={`message ${messageType}`}>
                            {message}
                        </p>
                    )}

                    <button
                        className="submit-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>

                </form>

                <p className="switch-text">
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        onClick={() => switchForm(!isLogin)}
                    >
                        {isLogin ? " Sign Up" : " Login"}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default App;
