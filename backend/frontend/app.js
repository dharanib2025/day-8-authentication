
const API = "http://localhost:5000/api/auth";

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const message = document.getElementById("message");

// Switch to Login
function showLogin() {
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");

    document.getElementById("loginTab").classList.add("active");
    document.getElementById("signupTab").classList.remove("active");

    message.textContent = "";
}

// Switch to Signup
function showSignup() {
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    document.getElementById("signupTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");

    message.textContent = "";
}

// SIGNUP
signupForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    try {

        const response = await fetch(`${API}/register`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed");
        }

        message.style.color = "green";
        message.textContent = "Registration successful! Please login.";

        document.getElementById("loginEmail").value = email;

        signupForm.reset();

        showLogin();

        message.style.color = "green";
        message.textContent = "Account created! Please login.";

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    }

});


// LOGIN
loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {

        const response = await fetch(`${API}/login`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Store JWT token
        localStorage.setItem("token", data.token);

        // Store user details
        localStorage.setItem("user", JSON.stringify(data.user));

        // Navigate according to role
        if (data.user.role === "admin") {

            window.location.href = "admin.html";

        } else if (data.user.role === "member") {

            window.location.href = "member.html";

        } else {

            throw new Error("Invalid user role");

        }

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    }

});
