import { supabase } from "./supabase.js";

const email = document.getElementById("email");
const password = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const errorText = document.getElementById("error");

const DASHBOARD_PATH = "admin dashboard_html.html";
const ADMIN_SESSION_KEY = "raykons_admin_session";

document.addEventListener("DOMContentLoaded", async () => {
  await redirectIfAlreadyLoggedIn();

  password?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      loginBtn?.click();
    }
  });

  email?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      loginBtn?.click();
    }
  });
});

loginBtn?.addEventListener("click", async () => {
  clearMessage();

  const emailValue = email?.value.trim() || "";
  const passwordValue = password?.value || "";

  if (!emailValue || !passwordValue) {
    showMessage("Please enter both email and password.");
    return;
  }

  setLoading(true);

  try {
    const isSupabaseConfigured = isValidSupabaseConfig();

    if (!isSupabaseConfigured) {
      showMessage(
        "Supabase keys are not configured yet. Front-end login flow is fixed, but real login needs valid Supabase credentials."
      );
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailValue,
      password: passwordValue
    });

    if (error) {
      showMessage(error.message || "Login failed.");
      setLoading(false);
      return;
    }

    const user = data?.user || null;

    saveAdminSession({
      email: user?.email || emailValue,
      fullName:
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        "Admin",
      loggedInAt: new Date().toISOString()
    });

    showMessage("Login successful. Redirecting to dashboard...", true);

    window.location.href = DASHBOARD_PATH;
  } catch (error) {
    console.error("Admin login error:", error);
    showMessage("Something went wrong while trying to login.");
  } finally {
    setLoading(false);
  }
});

async function redirectIfAlreadyLoggedIn() {
  try {
    const localSession = getAdminSession();
    if (localSession) {
      window.location.href = DASHBOARD_PATH;
      return;
    }

    if (!isValidSupabaseConfig()) return;

    const {
      data: { session }
    } = await supabase.auth.getSession();

    if (session?.user) {
      saveAdminSession({
        email: session.user.email || "admin@example.com",
        fullName:
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          "Admin",
        loggedInAt: new Date().toISOString()
      });

      window.location.href = DASHBOARD_PATH;
    }
  } catch (error) {
    console.error("Session check failed:", error);
  }
}

function saveAdminSession(sessionData) {
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData));
}

function getAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    return parsed;
  } catch (error) {
    return null;
  }
}

function isValidSupabaseConfig() {
  try {
    const url = supabase?.supabaseUrl || "";
    const key = supabase?.supabaseKey || "";

    if (!url || !key) return false;
    if (String(url).includes("YOUR-PROJECT-REF")) return false;
    if (String(key).includes("YOUR_SUPABASE_ANON_KEY")) return false;

    return true;
  } catch (error) {
    return false;
  }
}

function showMessage(message, success = false) {
  if (!errorText) return;
  errorText.textContent = message;
  errorText.classList.toggle("success-message", success);
}

function clearMessage() {
  if (!errorText) return;
  errorText.textContent = "";
  errorText.classList.remove("success-message");
}

function setLoading(isLoading) {
  if (!loginBtn) return;
  loginBtn.disabled = isLoading;
  loginBtn.textContent = isLoading ? "Logging in..." : "Login";
}