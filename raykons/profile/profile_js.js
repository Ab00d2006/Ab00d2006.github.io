const API_BASE_URL = "http://localhost:3000";

let currentUser = null;

document.addEventListener("DOMContentLoaded", async function () {
  await loadProfileData();
  setupLogout();
});

// ================= LOAD PROFILE =================
async function loadProfileData() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "../login/login_html.html";
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok || !data.user) {
      window.location.href = "../login/login_html.html";
      return;
    }

    currentUser = data.user;
    renderUserData(currentUser);

  } catch (error) {
    console.error("Failed to load profile:", error);
    window.location.href = "../login/login_html.html";
  }
}

// ================= RENDER =================
function renderUserData(user) {
  const nameElement = document.getElementById("profileName");
  const emailElement = document.getElementById("profileEmail");
  const avatarInitial = document.getElementById("avatarInitial");

  const fullName = user.user_metadata?.full_name || user.email || "User";
  const firstLetter = fullName.charAt(0).toUpperCase();

  if (nameElement) nameElement.textContent = fullName;
  if (emailElement) emailElement.textContent = user.email || "No email";
  if (avatarInitial) avatarInitial.textContent = firstLetter;
}

// ================= LOGOUT =================
function setupLogout() {
  const logoutBtn = document.getElementById("logoutBtn");

  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", async function () {
    try {
      const token = localStorage.getItem("token");

      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      localStorage.removeItem("token");
      window.location.href = "../index.html";

    } catch (error) {
      console.error("Logout error:", error);
      localStorage.removeItem("token");
      window.location.href = "../index.html";
    }
  });
}