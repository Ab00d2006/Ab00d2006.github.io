// ===== Cart JS for Outfits page =====

const cartBtn = document.getElementById("cart-btn");
const cartDrawer = document.getElementById("cart-drawer");
const closeCart = document.getElementById("close-cart");
const checkoutBtn = document.getElementById("checkout-btn");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const quickAddModal = document.getElementById("quick-add-modal");
const closeModal = document.getElementById("close-modal");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalPrice = document.getElementById("modal-price");
const modalColor = document.getElementById("modal-color");
const modalSize = document.getElementById("modal-size");
const modalQuantity = document.getElementById("modal-quantity");
const confirmAddBtn = document.getElementById("confirm-add");

let selectedProduct = null;

async function loadProducts() {
  try {
    const res = await fetch("http://localhost:3000/api/products");
    const data = await res.json();

    const outfits = data.filter(p => p.category_id === 2);

    const container = document.querySelector(".cosplay-container");
    if (!container) return;

    container.innerHTML = outfits.map(p => `
      <div class="card">
        <img src="${p.image_url || 'images/default.jpg'}" alt="${p.product_name}">
        <h2>${p.product_name}</h2>
        <span>$${Number(p.price).toFixed(2)}</span>
        <div class="card-buttons">
          <a class="details-btn" href="#">View Details</a>
          <button class="btn add-btn"
            data-id="${p.product_id}"
            data-name="${p.product_name}"
            data-price="${p.price}"
            data-image="${p.image_url || ''}">
            Add To Cart
          </button>
        </div>
      </div>
    `).join("");

  } catch (err) {
    console.error("Failed to load products:", err);
  }
}

document.addEventListener("DOMContentLoaded", loadProducts);
// ==========================================
// Storage Helpers
// ==========================================
function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error("Error reading cart:", error);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function generateCartItemKey(productId, color, size) {
  return `${productId}-${color}-${size}`;
}

function getAdjustedPrice(basePrice, size) {
  let price = Number(basePrice);
  if (isNaN(price)) return 0;
  if (size === "S") price -= 5;
  if (size === "L") price += 5;
  return price;
}

// ==========================================
// Cart Drawer
// ==========================================
if (cartBtn) {
  cartBtn.addEventListener("click", () => {
    cartDrawer.classList.toggle("active");
  });
}

if (closeCart) {
  closeCart.addEventListener("click", () => {
    cartDrawer.classList.remove("active");
  });
}

// ==========================================
// Open Quick Add Modal
// ==========================================
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-btn")) {
    const rawPrice = Number(e.target.dataset.price);

    selectedProduct = {
      id: e.target.dataset.id,
      name: e.target.dataset.name,
      price: isNaN(rawPrice) ? 0 : rawPrice,
      image: e.target.dataset.image
    };

    if (modalImage) { modalImage.src = selectedProduct.image; modalImage.alt = selectedProduct.name; }
    if (modalTitle) modalTitle.textContent = selectedProduct.name;
    if (modalColor) modalColor.value = "Black";
    if (modalSize) modalSize.value = "M";
    if (modalQuantity) modalQuantity.value = 1;
    if (modalPrice) modalPrice.textContent = `$${getAdjustedPrice(selectedProduct.price, "M")}`;
    if (quickAddModal) quickAddModal.classList.add("active");
  }
});

// ==========================================
// Close Modal
// ==========================================
if (closeModal) {
  closeModal.addEventListener("click", () => {
    if (quickAddModal) quickAddModal.classList.remove("active");
  });
}

if (quickAddModal) {
  quickAddModal.addEventListener("click", (e) => {
    if (e.target === quickAddModal) quickAddModal.classList.remove("active");
  });
}

if (modalSize) {
  modalSize.addEventListener("change", () => {
    if (!selectedProduct) return;
    if (modalPrice) modalPrice.textContent = `$${getAdjustedPrice(selectedProduct.price, modalSize.value)}`;
  });
}

// ==========================================
// Confirm Add To Cart
// ==========================================
if (confirmAddBtn) {
  confirmAddBtn.addEventListener("click", () => {
    if (!selectedProduct) return;

    const color = modalColor ? modalColor.value.trim() : "";
    const size = modalSize ? modalSize.value.trim() : "";
    const quantity = modalQuantity ? parseInt(modalQuantity.value, 10) : 0;

    if (!color || !size || isNaN(quantity) || quantity < 1) {
      alert("Please select a valid color, size, and quantity.");
      return;
    }

    const price = getAdjustedPrice(selectedProduct.price, size);
    addToCart(selectedProduct, color, size, quantity, price);
    if (quickAddModal) quickAddModal.classList.remove("active");
  });
}

// ==========================================
// Cart Logic
// ==========================================
async function addToCart(product, color, size, quantity, price) {
  try {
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

    const user_id = authData.user.id;

    // 2 - ابعت للـ API
    const response = await fetch("http://localhost:3000/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id,
        product_id: Number(product.id),
        quantity
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert("حصل error: " + data.message);
      return;
    }

    // 3 - حدّث localStorage
    const cart = getCart();
    const itemKey = generateCartItemKey(product.id, color, size);
    const existingIndex = cart.findIndex(item => item.cartKey === itemKey);

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        cartKey: itemKey,
        id: product.id,
        name: product.name,
        image: product.image,
        color,
        size,
        quantity,
        price
      });
    }

    saveCart(cart);
    displayCart(cart);
    cartDrawer?.classList.add("active");

  } catch (error) {
    console.error("Error adding to cart:", error);
    alert("مشكلة في الاتصال بالسيرفر");
  }
}

function removeItem(cartKey) {
  const cart = getCart().filter((item) => item.cartKey !== cartKey);
  saveCart(cart);
  displayCart(cart);
}

function updateQuantity(cartKey, newQuantity) {
  const cart = getCart();
  const itemIndex = cart.findIndex((item) => item.cartKey === cartKey);
  if (itemIndex === -1) return;
  if (newQuantity <= 0) { cart.splice(itemIndex, 1); } else { cart[itemIndex].quantity = newQuantity; }
  saveCart(cart);
  displayCart(cart);
}

// ==========================================
// Display Cart
// ==========================================
function displayCart(cartData) {
  if (!cartItems || !cartCount || !cartTotal) return;

  const cart = Array.isArray(cartData) ? cartData : [];
  cartItems.innerHTML = "";
  let total = 0;
  let totalItems = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `<li style="color:#ccc; text-align:center; padding:20px 0;">Your cart is empty!</li>`;
    cartCount.textContent = "0";
    cartTotal.textContent = "0";
    return;
  }

  cart.forEach((item) => {
    const itemPrice = Number(item.price) || 0;
    const itemQty = Number(item.quantity) || 0;
    const itemTotal = itemPrice * itemQty;
    total += itemTotal;
    totalItems += itemQty;

    const li = document.createElement("li");
    li.classList.add("cart-item");
    li.innerHTML = `
      <div class="cart-item-top">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${itemTotal}</div>
      </div>
      <div class="cart-item-details">Color: ${item.color} | Size: ${item.size}</div>
      <div class="cart-item-bottom">
        <div class="quantity-box">
          <button class="qty-btn" data-action="decrease" data-cart-key="${item.cartKey}">-</button>
          <span class="qty-number">${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-cart-key="${item.cartKey}">+</button>
        </div>
        <span class="remove" data-action="remove" data-cart-key="${item.cartKey}">Remove</span>
      </div>
    `;
    cartItems.appendChild(li);
  });

  cartCount.textContent = String(totalItems);
  cartTotal.textContent = String(total);
}

// ==========================================
// Cart Actions
// ==========================================
if (cartItems) {
  cartItems.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    const cartKey = e.target.dataset.cartKey;
    if (!action || !cartKey) return;
    const cart = getCart();
    const currentItem = cart.find((item) => item.cartKey === cartKey);
    if (action === "remove") { removeItem(cartKey); return; }
    if (!currentItem) return;
    if (action === "increase") updateQuantity(cartKey, currentItem.quantity + 1);
    if (action === "decrease") updateQuantity(cartKey, currentItem.quantity - 1);
  });
}

// ==========================================
// Checkout
// ==========================================
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (!cart || cart.length === 0) { alert("Your cart is empty!"); return; }
    window.location.href = "../check out/checkout_html.html";
  });
}

// ==========================================
// Initial Load
// ==========================================
displayCart(getCart());