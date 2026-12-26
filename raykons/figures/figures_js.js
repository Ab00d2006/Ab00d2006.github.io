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
const modalEdition = document.getElementById("modal-edition");
const modalScale = document.getElementById("modal-scale");
const modalQuantity = document.getElementById("modal-quantity");
const confirmAddBtn = document.getElementById("confirm-add");

let selectedProduct = null;
async function loadProducts() {
  try {
    const res = await fetch("http://localhost:3000/api/products");
    const data = await res.json();

    const figures = data.filter(p => p.category_id === 3);

    const container = document.querySelector(".figures-container");
    if (!container) return;

    container.innerHTML = figures.map(p => `
      <div class="figure-card">
        <img src="${p.image_url || 'images/default.jpg'}" alt="${p.product_name}">
        <h2>${p.product_name}</h2>
        <span>$${Number(p.price).toFixed(2)}</span>
        <div class="card-buttons">
          <button class="details-btn" type="button">View Details</button>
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
/* =========================
   CART HELPERS
========================= */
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

function generateCartItemKey(productId, edition, scale) {
  return `${productId}-${edition}-${scale}`;
}

function getAdjustedPrice(basePrice, edition, scale) {
  let price = Number(basePrice);
  if (isNaN(price)) return 0;
  if (edition === "Collector") price += 20;
  if (edition === "Exclusive") price += 35;
  if (scale === "1/8") price += 15;
  if (scale === "1/6") price += 30;
  return price;
}

/* =========================
   CART DRAWER
========================= */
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

/* =========================
   PRODUCT ACTIONS
========================= */
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".add-btn");
  const detailsBtn = e.target.closest(".details-btn");

  if (detailsBtn) {
    const detailUrl = detailsBtn.dataset.detailUrl || detailsBtn.getAttribute("data-detail-url");
    if (detailUrl && detailUrl.trim() !== "") {
      window.location.href = detailUrl;
    } else {
      alert("This product details page is not linked yet.");
    }
    return;
  }

  if (addBtn) {
    const rawPrice = Number(addBtn.dataset.price);
    selectedProduct = {
      id: addBtn.dataset.id,
      name: addBtn.dataset.name,
      price: isNaN(rawPrice) ? 0 : rawPrice,
      image: addBtn.dataset.image || ""
    };

    if (modalImage) { modalImage.src = selectedProduct.image; modalImage.alt = selectedProduct.name; }
    if (modalTitle) modalTitle.textContent = selectedProduct.name;
    if (modalEdition) modalEdition.value = "Standard";
    if (modalScale) modalScale.value = "1/12";
    if (modalQuantity) modalQuantity.value = 1;
    if (modalPrice) {
      modalPrice.textContent = `$${getAdjustedPrice(selectedProduct.price, "Standard", "1/12")}`;
    }
    if (quickAddModal) quickAddModal.classList.add("active");
  }
});

/* =========================
   MODAL
========================= */
if (closeModal) {
  closeModal.addEventListener("click", () => {
    quickAddModal?.classList.remove("active");
  });
}

if (quickAddModal) {
  quickAddModal.addEventListener("click", (e) => {
    if (e.target === quickAddModal) quickAddModal.classList.remove("active");
  });
}

function refreshModalPrice() {
  if (!selectedProduct || !modalEdition || !modalScale || !modalPrice) return;
  modalPrice.textContent = `$${getAdjustedPrice(selectedProduct.price, modalEdition.value, modalScale.value)}`;
}

if (modalEdition) modalEdition.addEventListener("change", refreshModalPrice);
if (modalScale) modalScale.addEventListener("change", refreshModalPrice);

if (confirmAddBtn) {
  confirmAddBtn.addEventListener("click", () => {
    if (!selectedProduct) return;

    const edition = modalEdition ? modalEdition.value.trim() : "Standard";
    const scale = modalScale ? modalScale.value.trim() : "1/12";
    const quantity = modalQuantity ? parseInt(modalQuantity.value, 10) : 1;

    if (!edition || !scale || isNaN(quantity) || quantity < 1) {
      alert("Please select a valid edition, scale, and quantity.");
      return;
    }

    const price = getAdjustedPrice(selectedProduct.price, edition, scale);
    addToCart(selectedProduct, edition, scale, quantity, price);
    quickAddModal?.classList.remove("active");
  });
}

/* =========================
   CART LOGIC
========================= */
async function addToCart(product, edition, scale, quantity, price) {
  try {
    // 1 - تأكد إن المستخدم مسجل دخول
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "../login/login_html.html";
      return;
    }

    const authRes = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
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

    // 3 - حدّث localStorage عشان الـ badge يتحدث
    const cart = getCart();
    const itemKey = generateCartItemKey(product.id, edition, scale);
    const existingIndex = cart.findIndex(item => item.cartKey === itemKey);

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ cartKey: itemKey, id: product.id, name: product.name, image: product.image, edition, scale, quantity, price });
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

function displayCart(cartData) {
  if (!cartItems || !cartCount || !cartTotal) return;
  const cart = Array.isArray(cartData) ? cartData : [];
  cartItems.innerHTML = "";
  let total = 0;
  let totalItems = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `<li class="empty-cart" style="text-align:center; color:#ccc; padding:20px 0;">Your cart is empty!</li>`;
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
    li.className = "cart-item";
    li.innerHTML = `
      <div class="cart-item-top">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${itemTotal}</div>
      </div>
      <div class="cart-item-details">Edition: ${item.edition} | Scale: ${item.scale}</div>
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

if (cartItems) {
  cartItems.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    const cartKey = target.dataset.cartKey;
    if (!action || !cartKey) return;
    const cart = getCart();
    const currentItem = cart.find((item) => item.cartKey === cartKey);
    if (action === "remove") { removeItem(cartKey); return; }
    if (!currentItem) return;
    if (action === "increase") updateQuantity(cartKey, currentItem.quantity + 1);
    if (action === "decrease") updateQuantity(cartKey, currentItem.quantity - 1);
  });
}

/* =========================
   CHECKOUT
========================= */
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (!cart.length) { alert("Your cart is empty!"); return; }
    window.location.href = "../check out/checkout_html.html";
  });
}

/* =========================
   INIT
========================= */
displayCart(getCart());