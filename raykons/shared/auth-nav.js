document.addEventListener("DOMContentLoaded", async function () {
  await updateNavbarAuthState();
});

async function updateNavbarAuthState() {
  const loginLink = document.getElementById("loginLink");
  const profileLink = document.getElementById("profileLink");

  if (!loginLink || !profileLink) return;

  showLoggedOutState(loginLink, profileLink);

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      showLoggedOutState(loginLink, profileLink);
      return;
    }

    const response = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.ok && data.user) {
      showLoggedInState(loginLink, profileLink);
    } else {
      showLoggedOutState(loginLink, profileLink);
    }

  } catch (error) {
    console.error("Navbar auth check failed:", error);
    showLoggedOutState(loginLink, profileLink);
  }
}

function showLoggedInState(loginLink, profileLink) {
  loginLink.style.display = "none";
  profileLink.style.display = "inline-flex";
}

function showLoggedOutState(loginLink, profileLink) {
  loginLink.style.display = "inline-flex";
  profileLink.style.display = "none";
}