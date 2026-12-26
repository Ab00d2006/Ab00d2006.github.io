const cartBtn = document.getElementById("cart-btn");
const cartDrawer = document.getElementById("cart-drawer");
const closeCart = document.getElementById("close-cart");
const checkoutBtn = document.getElementById("checkout-btn");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const productPrice = document.getElementById("product-price");
const editionSelect = document.getElementById("edition");
const scaleSelect = document.getElementById("scale");
const quantityInput = document.getElementById("quantity");
const addToCartBtn = document.getElementById("add-to-cart-btn");

const mainProductImage = document.getElementById("main-product-image");
const thumbs = document.querySelectorAll(".thumb");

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

  if (edition === "Collector") price += 20;
  if (edition === "Exclusive") price += 35;

  if (scale === "1/8") price += 15;
  if (scale === "1/6") price += 30;

  return price;
}

function updateDisplayedPrice() {
  const basePrice = Number(addToCartBtn.dataset.price);
  const edition = editionSelect.value;
  const scale = scaleSelect.value;

  const newPrice = getAdjustedPrice(basePrice, edition, scale);
  productPrice.textContent = `$${newPrice}`;
}

if (editionSelect) editionSelect.addEventListener("change", updateDisplayedPrice);
if (scaleSelect) scaleSelect.addEventListener("change", updateDisplayedPrice);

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

if (thumbs.length && mainProductImage) {
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      mainProductImage.src = thumb.src;

      thumbs.forEach((item) => item.classList.remove("active"));
      thumb.classList.add("active");
    });
  });
}

function addToCart(product, edition, scale, quantity, price) {
  const cart = getCart();
  const itemKey = generateCartItemKey(product.id, edition, scale);

  const existingIndex = cart.findIndex((item) => item.cartKey === itemKey);

  if (existingIndex !== -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      cartKey: itemKey,
      id: product.id,
      name: product.name,
      image: product.image,
      edition,
      scale,
      quantity,
      price
    });
  }

  saveCart(cart);
  displayCart(cart);
}

if (addToCartBtn) {
  addToCartBtn.addEventListener("click", () => {
    const quantity = parseInt(quantityInput.value, 10);

    if (isNaN(quantity) || quantity < 1) {
      alert("Please enter a valid quantity.");
      return;
    }

    const product = {
      id: addToCartBtn.dataset.id,
      name: addToCartBtn.dataset.name,
      image: addToCartBtn.dataset.image
    };

    const edition = editionSelect.value;
    const scale = scaleSelect.value;
    const price = getAdjustedPrice(Number(addToCartBtn.dataset.price), edition, scale);

    addToCart(product, edition, scale, quantity, price);
    cartDrawer.classList.add("active");
  });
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

  if (newQuantity <= 0) {
    cart.splice(itemIndex, 1);
  } else {
    cart[itemIndex].quantity = newQuantity;
  }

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
    cartItems.innerHTML = `
      <li class="empty-cart" style="text-align:center; color:#ccc; padding:20px 0;">
        Your cart is empty!
      </li>
    `;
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

      <div class="cart-item-details">
        Edition: ${item.edition} | Scale: ${item.scale}
      </div>

      <div class="cart-item-bottom">
        <div class="quantity-box">
          <button class="qty-btn" data-action="decrease" data-cart-key="${item.cartKey}">-</button>
          <span class="qty-number">${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-cart-key="${item.cartKey}">+</button>
        </div>

        <span class="remove" data-action="remove" data-cart-key="${item.cartKey}">
          Remove
        </span>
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

    if (action === "remove") {
      removeItem(cartKey);
      return;
    }

    if (!currentItem) return;

    if (action === "increase") {
      updateQuantity(cartKey, currentItem.quantity + 1);
    }

    if (action === "decrease") {
      updateQuantity(cartKey, currentItem.quantity - 1);
    }
  });
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const cart = getCart();

    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    window.location.href = "../../check out/checkout_html.html";
  });
}

updateDisplayedPrice();
displayCart(getCart());