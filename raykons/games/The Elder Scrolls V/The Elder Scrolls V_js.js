const PRODUCT = {
  id: "2",
  name: "The Elder Scrolls V",
  basePrice: 50,
  image: "../images/The Elder Scrolls V.jpg"
};

document.addEventListener("DOMContentLoaded", () => {
  const cartBtn = document.getElementById("cart-btn");
  const cartDrawer = document.getElementById("cart-drawer");
  const closeCart = document.getElementById("close-cart");
  const checkoutBtn = document.getElementById("checkout-btn");
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");

  const qtyValue = document.getElementById("qty-value");
  const qtyPlus = document.getElementById("plus");
  const qtyMinus = document.getElementById("minus");

  const thumbImages = document.querySelectorAll(".thumb");
  const mainImg = document.getElementById("current-img");

  const platformBtns = document.querySelectorAll(".platform-btn");
  const editionBtns = document.querySelectorAll(".edition-btn");
  const finalPrice = document.getElementById("final-price");
  const addBtn = document.getElementById("add-btn");

  let selectedPlatform = "PC";
  let selectedEdition = "Standard";
  let currentQty = 1;
  let currentPrice = PRODUCT.basePrice;

  function getCart() {
    try {
      const cart = JSON.parse(localStorage.getItem("cart"));
      return Array.isArray(cart) ? cart : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function getAdjustedPrice(basePrice, edition) {
    let price = Number(basePrice);
    if (edition === "Deluxe") price += 10;
    if (edition === "Ultimate") price += 20;
    return price;
  }

  function updateDisplayedPrice() {
    currentPrice = getAdjustedPrice(PRODUCT.basePrice, selectedEdition);
    if (finalPrice) finalPrice.textContent = currentPrice;
  }

  function generateCartItemKey(productId, platform, edition) {
    return `${productId}-${platform}-${edition}`;
  }

  function displayCart(cartData) {
    cartItems.innerHTML = "";
    let total = 0;
    let totalItems = 0;

    if (!cartData || cartData.length === 0) {
      const emptyMsg = document.createElement("li");
      emptyMsg.textContent = "Your cart is empty!";
      emptyMsg.style.color = "#ccc";
      emptyMsg.style.textAlign = "center";
      emptyMsg.style.padding = "20px 0";
      cartItems.appendChild(emptyMsg);

      cartCount.textContent = "0";
      cartTotal.textContent = "0";
      return;
    }

    cartData.forEach((item) => {
      const itemTotal = Number(item.price) * Number(item.quantity);
      total += itemTotal;
      totalItems += Number(item.quantity);

      const detailsText = item.platform && item.edition
        ? `Platform: ${item.platform} | Edition: ${item.edition}`
        : item.color && item.size
        ? `Color: ${item.color} | Size: ${item.size}`
        : "Product option details";

      const li = document.createElement("li");
      li.classList.add("cart-item");

      li.innerHTML = `
        <div class="cart-item-top">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${itemTotal}</div>
        </div>

        <div class="cart-item-details">${detailsText}</div>

        <div class="cart-item-bottom">
          <div class="quantity-box">
            <button class="qty-btn" data-action="decrease" data-cart-key="${item.cartKey}">-</button>
            <span>${item.quantity}</span>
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

  function addToCart() {
    const cart = getCart();
    const itemKey = generateCartItemKey(PRODUCT.id, selectedPlatform, selectedEdition);

    const existingItemIndex = cart.findIndex((item) => item.cartKey === itemKey);

    if (existingItemIndex !== -1) {
      cart[existingItemIndex].quantity += currentQty;
    } else {
      cart.push({
        cartKey: itemKey,
        id: PRODUCT.id,
        category: "games",
        name: PRODUCT.name,
        image: PRODUCT.image,
        platform: selectedPlatform,
        edition: selectedEdition,
        quantity: currentQty,
        price: currentPrice
      });
    }

    saveCart(cart);
    displayCart(cart);
    cartDrawer.classList.add("active");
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

  function removeItem(cartKey) {
    const cart = getCart().filter((item) => item.cartKey !== cartKey);
    saveCart(cart);
    displayCart(cart);
  }

  platformBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      platformBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedPlatform = btn.dataset.platform;
    });
  });

  editionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      editionBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedEdition = btn.dataset.edition;
      updateDisplayedPrice();
    });
  });

  qtyPlus.addEventListener("click", () => {
    currentQty++;
    qtyValue.textContent = currentQty;
  });

  qtyMinus.addEventListener("click", () => {
    if (currentQty > 1) currentQty--;
    qtyValue.textContent = currentQty;
  });

  thumbImages.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbImages.forEach((t) => t.classList.remove("active-thumb"));
      thumb.classList.add("active-thumb");
      mainImg.src = thumb.src;
    });
  });

  cartBtn.addEventListener("click", () => cartDrawer.classList.add("active"));
  closeCart.addEventListener("click", () => cartDrawer.classList.remove("active"));

  cartItems.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    const cartKey = e.target.dataset.cartKey;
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

  checkoutBtn.addEventListener("click", () => {
    const cart = getCart();
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }
    window.location.href = "../../check out/checkout_html.html";
  });

  addBtn.addEventListener("click", addToCart);

  updateDisplayedPrice();
  displayCart(getCart());
});