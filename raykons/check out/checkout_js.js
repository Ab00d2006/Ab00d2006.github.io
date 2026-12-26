const cartItemsContainer = document.getElementById("checkout-items");
const checkoutForm = document.getElementById("checkout-form");
const totalAmount = document.getElementById("cart-total");

document.addEventListener("DOMContentLoaded", renderCheckoutCart);

// ================= CART =================
function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(raw) ? raw : [];
  } catch (error) {
    console.error("Failed to load checkout cart:", error);
    return [];
  }
}

function clearCart() {
  localStorage.setItem("cart", JSON.stringify([]));
  window.dispatchEvent(new CustomEvent("cart:updated", { detail: [] }));
}

// ================= RENDER CART =================
function renderCheckoutCart() {
  const cart = getCart();

  if (!cartItemsContainer || !totalAmount) return;

  cartItemsContainer.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty!</p>";
    totalAmount.textContent = "$0.00";
    return;
  }

  cart.forEach((item) => {
    const quantity = Number(item.quantity ?? 1);
    const price = Number(item.price ?? 0);
    const lineTotal = price * quantity;
    total += lineTotal;

    const details = [];
    if (item.edition) details.push(`Edition: ${escapeHtml(item.edition)}`);
    if (item.scale) details.push(`Scale: ${escapeHtml(item.scale)}`);
    if (item.platform) details.push(`Platform: ${escapeHtml(item.platform)}`);
    if (item.color) details.push(`Color: ${escapeHtml(item.color)}`);
    if (item.size) details.push(`Size: ${escapeHtml(item.size)}`);

    const div = document.createElement("div");
    div.className = "checkout-card";
    div.innerHTML = `
      <img src="${escapeAttribute(item.image ?? "")}" alt="${escapeAttribute(item.name ?? "Product")}">
      <div>
        <p><strong>${escapeHtml(item.name ?? "Unnamed Product")}</strong></p>
        ${details.map(d => `<p>${d}</p>`).join("")}
        <p>${quantity} x $${price.toFixed(2)} = $${lineTotal.toFixed(2)}</p>
      </div>
    `;
    cartItemsContainer.appendChild(div);
  });

  totalAmount.textContent = `$${total.toFixed(2)}`;
}

// ================= CHECKOUT =================
if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const cart = getCart();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // 1 - تأكد إن المستخدم مسجل دخول
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "../login/login_html.html";
      return;
    }

    const authRes = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      headers: { "Authorization": `Bearer ${token}` }
    });

    const authData = await authRes.json();

    if (!authData.user) {
      window.location.href = "../login/login_html.html";
      return;
    }

    // 2 - جيب بيانات الفورم
    const requiredFields = ["full-name", "email", "phone", "address", "city", "province", "zip"];
    const missing = requiredFields.some(id => {
      const el = document.getElementById(id);
      return !el?.value.trim();
    });

    if (missing) {
      alert("Please complete all checkout fields.");
      return;
    }

    const address = `${document.getElementById("address")?.value.trim()}, ${document.getElementById("city")?.value.trim()}, ${document.getElementById("province")?.value.trim()}, ${document.getElementById("zip")?.value.trim()}`;

    // 3 - ابعت الأوردر للـ API
    try {
      const response = await fetch("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: authData.user.id,
          shipping_address: address
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert("حصل error: " + data.message);
        return;
      }

      // 4 - مسح الكارت والروح لصفحة payment
      clearCart();
      alert("تم الطلب بنجاح! 🎉");
      window.location.href = "../payment/payment_html.html";

    } catch (error) {
      console.error("Checkout error:", error);
      alert("مشكلة في الاتصال بالسيرفر");
    }
  });
}

// ================= HELPERS =================
function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(text) {
  return escapeHtml(text);
}