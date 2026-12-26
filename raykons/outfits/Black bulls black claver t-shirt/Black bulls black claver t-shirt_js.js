document.addEventListener("DOMContentLoaded", () => {

  // ===== Elements =====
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

  const addBtns = document.querySelectorAll(".add-btn");

  const colorBtns = document.querySelectorAll(".color-btn");
  const sizeBtns = document.querySelectorAll(".size-btn");
  const finalPrice = document.getElementById("final-price");

  // ===== Cart Data =====
  let cart = []; // الكارت يبدأ فاضي
  localStorage.removeItem("cart"); // امسح أي بيانات قديمة

  let selectedColor = "Black";
  let selectedSize = "S";
  let basePrice = 105;
  let currentPrice = 110;

  // ===== Functions =====
  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function updateDisplayedPrice() {
    const activeSize = document.querySelector(".size-btn.active");
    if (!activeSize) return;
    const extraPrice = parseInt(activeSize.dataset.extra) || 0;
    currentPrice = basePrice + extraPrice;
    if (finalPrice) finalPrice.textContent = currentPrice;
  }

  function updateCart() {
    cartItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      const emptyMsg = document.createElement("div");
      emptyMsg.textContent = "Your cart is empty 😢";
      emptyMsg.style.textAlign = "center";
      emptyMsg.style.padding = "20px";
      emptyMsg.style.color = "#555";
      cartItems.appendChild(emptyMsg);

      cartCount.textContent = 0;
      cartTotal.textContent = "0.00";
      return;
    }

    cart.forEach((item, index) => {
      total += item.price * item.qty;

      const li = document.createElement("li");
      li.classList.add("cart-item");

      const topDiv = document.createElement("div");
      topDiv.classList.add("cart-item-top");

      const nameWrapper = document.createElement("div");
      nameWrapper.style.display = "flex";
      nameWrapper.style.flexDirection = "column";
      nameWrapper.style.gap = "4px";
      nameWrapper.style.flex = "1";

      const nameSpan = document.createElement("span");
      nameSpan.classList.add("cart-item-name");
      nameSpan.textContent = item.name;

      const detailsSpan = document.createElement("span");
      detailsSpan.style.fontSize = "12px";
      detailsSpan.style.color = "#aaa";
      detailsSpan.textContent = `${item.color} | ${item.size}`;

      const priceSpan = document.createElement("span");
      priceSpan.classList.add("cart-item-price");
      priceSpan.textContent = "$" + item.price;

      nameWrapper.appendChild(nameSpan);
      nameWrapper.appendChild(detailsSpan);
      topDiv.appendChild(nameWrapper);
      topDiv.appendChild(priceSpan);

      const bottomDiv = document.createElement("div");
      bottomDiv.classList.add("cart-item-bottom");

      const qtyBox = document.createElement("div");
      qtyBox.classList.add("quantity-box");

      const minusBtn = document.createElement("button");
      minusBtn.textContent = "-";
      minusBtn.classList.add("qty-btn");
      minusBtn.addEventListener("click", () => changeQty(index, -1));

      const qtyNum = document.createElement("span");
      qtyNum.textContent = item.qty;

      const plusBtn = document.createElement("button");
      plusBtn.textContent = "+";
      plusBtn.classList.add("qty-btn");
      plusBtn.addEventListener("click", () => changeQty(index, 1));

      qtyBox.appendChild(minusBtn);
      qtyBox.appendChild(qtyNum);
      qtyBox.appendChild(plusBtn);

      const removeBtn = document.createElement("span");
      removeBtn.classList.add("remove");
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => removeItem(index));

      bottomDiv.appendChild(qtyBox);
      bottomDiv.appendChild(removeBtn);

      li.appendChild(topDiv);
      li.appendChild(bottomDiv);

      cartItems.appendChild(li);
    });

    cartCount.textContent = cart.reduce((acc, item) => acc + item.qty, 0);
    cartTotal.textContent = total.toFixed(2);

    saveCart();
  }

  function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty < 1) cart[index].qty = 1;
    updateCart();
  }

  function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
  }

  function addToCart(name, price, qty, color, size) {
    const existing = cart.find(item =>
      item.name === name &&
      item.color === color &&
      item.size === size
    );
    if (existing) existing.qty += qty;
    else cart.push({ name, price, qty, color, size });
    updateCart();
  }

  // ===== Color Selection =====
  colorBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      colorBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedColor = btn.dataset.color;
    });
  });

  // ===== Size Selection =====
  sizeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      sizeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedSize = btn.dataset.size;
      updateDisplayedPrice();
    });
  });

  // ===== Cart Drawer =====
  cartBtn.addEventListener("click", () => cartDrawer.classList.toggle("active"));
  closeCart.addEventListener("click", () => cartDrawer.classList.remove("active"));

  // ===== Checkout =====
 checkoutBtn.addEventListener("click", (e) => {
  e.preventDefault(); // يمنع أي تصرف افتراضي

  if (cart.length === 0) {
    // بدل alert، نظهر الرسالة جوا الكارت
    const emptyMsg = document.createElement("li");
    emptyMsg.textContent = "Your cart is empty! Add items first.";
    emptyMsg.style.color = "#ff4d4d"; // لون أحمر لتنبيه
    emptyMsg.style.textAlign = "center";
    emptyMsg.style.padding = "10px 0";

    // نمسح أي رسالة فاضية سابقة ونضيف الرسالة الجديدة
    cartItems.innerHTML = "";
    cartItems.appendChild(emptyMsg);

    return; // نوقف أي عملية متابعة
  }

  // لو الكارت فيه حاجات، نروح لصفحة الدفع
  localStorage.setItem("cart", JSON.stringify(cart));
  window.location.href = "../../check out/checkout_html.html";
});

  // ===== Add To Cart =====
  addBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const qty = parseInt(qtyValue.textContent) || 1;
      const name = btn.dataset.name;
      addToCart(name, currentPrice, qty, selectedColor, selectedSize);
    });
  });

  // ===== Quantity Buttons =====
  qtyPlus.addEventListener("click", () => {
    qtyValue.textContent = parseInt(qtyValue.textContent) + 1;
  });

  qtyMinus.addEventListener("click", () => {
    if (parseInt(qtyValue.textContent) > 1) qtyValue.textContent = parseInt(qtyValue.textContent) - 1;
  });

  // ===== Thumbnail Images =====
  thumbImages.forEach(thumb => {
    thumb.addEventListener("click", () => {
      mainImg.src = thumb.src;
      thumbImages.forEach(t => t.classList.remove("active-thumb"));
      thumb.classList.add("active-thumb");
    });
  });

  // ===== Related Products Carousel =====
  const carousel = document.querySelector(".related-container");
  const prevBtn = document.querySelector(".carousel-btn.prev");
  const nextBtn = document.querySelector(".carousel-btn.next");
  const scrollAmount = 260;

  nextBtn.addEventListener("click", () => carousel.scrollBy({ left: scrollAmount, behavior: "smooth" }));
  prevBtn.addEventListener("click", () => carousel.scrollBy({ left: -scrollAmount, behavior: "smooth" }));

  // ===== Initialize =====
  updateDisplayedPrice();
  updateCart();

});