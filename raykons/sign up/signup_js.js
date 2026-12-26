const form = document.getElementById("registerForm");
const errorElement = document.getElementById("error");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  errorElement.textContent = "";

  const firstName = document.getElementById("firstname").value.trim();
  const lastName = document.getElementById("lastname").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const city = document.getElementById("city").value.trim();
  const country = document.getElementById("country").value.trim();
  const address = document.getElementById("address").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (!firstName || !lastName || !email || !phone || !city || !country || !address || !password || !confirmPassword) {
    errorElement.textContent = "Please fill in all fields.";
    return;
  }

  if (password !== confirmPassword) {
    errorElement.textContent = "Passwords do not match.";
    return;
  }

  if (password.length < 6) {
    errorElement.textContent = "Password must be at least 6 characters.";
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating Account...";

  try {
    const res = await fetch("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        email,
        password,
        full_name: `${firstName} ${lastName}`
      }),
    });

    const data = await res.json();

    if (res.ok && data.user) {
      window.location.href = "../login/login_html.html";
    } else {
      errorElement.textContent = data.error || "Registration failed.";
    }

  } catch (err) {
    console.error("Register error:", err);
    errorElement.textContent = "Server error.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Account";
  }
});