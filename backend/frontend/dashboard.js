
// Get logged-in user details
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Logout function
function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "index.html";
}

// Check user authentication
function checkAccess() {

    const currentPage = document.body.dataset.page;

    // Check login
    if (!token || !user) {

        window.location.href = "index.html";
        return;

    }

    // Check user role
    if (user.role !== currentPage) {

        if (user.role === "admin") {

            window.location.href = "admin.html";

        } else if (user.role === "member") {

            window.location.href = "member.html";

        } else {

            logout();

        }

        return;
    }

    // Display username
    document.getElementById("username").textContent = user.name;

}

// Run authentication check
checkAccess();
