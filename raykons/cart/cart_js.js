const API = "http://localhost:3000/api/cart";

document.addEventListener("DOMContentLoaded", async function () {
  await renderCartPage();
  setupCheckoutButton();
});

async function getCartFromAPI() {
  const token = localStorage.getItem("token");
  if (!token) return [];

  try {
    const authRes = await fetch("http://localhost:3000/api/auth/me", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const authData = await authRes.json();
    if (!authData.user) return [];

    const res = await fetch(`${API}/${authData.user.id}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    return data.cart || [];
  } catch (err) {
    console.error("Error fetching cart:", err);
    return [];
  }
}

async function renderCartPage() {
  const cartMessage = document.getElementById("cartMessage");
  const cartItemsContainer = document.getElementById("cartItems");
  if (!cartItemsContainer) return;

  const items = await getCartFromAPI();

  if (cartMessage) cartMessage.textContent = "";

  if (!items.length) {
    cartItemsContainer.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
    updateSummary([]);
    return;
  }

  cartItemsContainer.innerHTML = items.map((item) => {
    const quantity = Number(item.quantity || 1);
    const price = Number(item.products?.price || 0);
    const total = (price * quantity).toFixed(2);
    const name = item.products?.product_name || "Unnamed Product";
    const image = item.products?.image_url || "";

    return `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${escapeAttribute(image)}" alt="${escapeAttribute(name)}" />
        </div>
        <div class="cart-item-info">
          <h3>${escapeHtml(name)}</h3>
          <p>Quantity: ${quantity}</p>
          <div class="quantity-box">
            <button type="button" onclick="changeQuantity('${item.cart_id}', ${quantity - 1})">-</button>
            <span>${quantity}</span>
            <button type="button" onclick="changeQuantity('${item.cart_id}', ${quantity + 1})">+</button>
          </div>
        </div>
        <div class="cart-item-actions">
          <div class="item-price">$${total}</div>
          <button class="remove-btn" type="button" onclick="removeCartItem('${item.cart_id}')">Remove</button>
        </div>
      </div>
    `;
  }).join("");

  updateSummary(items);
}

function updateSummary(items) {
  const summaryItems = document.getElementById("summaryItems");
  const summaryTotal = document.getElementById("summaryTotal");

  const totalItems = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + Number(item.products?.price || 0) * Number(item.quantity || 0), 0
  );

  if (summaryItems) summaryItems.textContent = totalItems;
  if (summaryTotal) summaryTotal.textContent = `$${totalPrice.toFixed(2)}`;
}

async function changeQuantity(cartId, newQuantity) {
  const token = localStorage.getItem("token");
  if (!token) return;

  if (newQuantity <= 0) {
    await removeCartItem(cartId);
    return;
  }

  await fetch(`${API}/${cartId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ quantity: newQuantity })
  });

  await renderCartPage();
}

async function removeCartItem(cartId) {
  const token = localStorage.getItem("token");
  if (!token) return;

  await fetch(`${API}/${cartId}`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${token}` }
  });

  await renderCartPage();
}

function setupCheckoutButton() {
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!checkoutBtn) return;

  checkoutBtn.addEventListener("click", async function () {
    const items = await getCartFromAPI();
    if (!items.length) {
      alert("Your cart is empty.");
      return;
    }
    window.location.href = "../check out/checkout_html.html";
  });
}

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