const form = document.getElementById("contactForm");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const full_name = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message_body = document.getElementById("message").value.trim();

  if (!full_name || !email || !subject || !message_body) {
    alert("Please fill in all fields.");
    return;
  }

  const submitBtn = form.querySelector("button");
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  try {
    const response = await fetch("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, email, message_body })
    });

    const data = await response.json();

    if (response.ok) {
      alert("تم إرسال رسالتك بنجاح! ✅");
      form.reset();
    } else {
      alert("حصل error: " + data.message);
    }

  } catch (error) {
    console.error("Contact error:", error);
    alert("مشكلة في الاتصال بالسيرفر");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Message";
  }
});