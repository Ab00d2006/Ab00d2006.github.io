const form = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const loginBtn = document.getElementById("loginBtn");

  const loginData = {
    email: emailInput.value.trim(),
    password: passwordInput.value,
  };

  loginMessage.textContent = "";

  if (!loginData.email || !loginData.password) {
    loginMessage.textContent = "Please enter your email and password.";
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Signing In...";

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(loginData),
    });

    const data = await res.json();

    if (res.ok && data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "../profile/profile_html.html";
    } else {
    loginMessage.textContent = data.error || "Login failed.";
    }
    
  } catch (err) {
    console.error("Login error:", err);
    loginMessage.textContent = "Server error.";
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Sign In";
  }
});
