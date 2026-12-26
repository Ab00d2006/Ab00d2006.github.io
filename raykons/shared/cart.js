(function () {
  const CART_KEY = "cart";

  function normalizeNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function sanitizeCartItem(item) {
    if (!item || typeof item !== "object") return null;

    const quantity = Math.max(1, Math.floor(normalizeNumber(item.quantity, 1)));
    const price = Math.max(0, normalizeNumber(item.price, 0));

    return {
      cartKey:
        item.cartKey ||
        `${item.id || item.name || "item"}-${item.edition || ""}-${item.scale || ""}-${item.platform || ""}-${item.color || ""}-${item.size || ""}`,
      id: item.id ?? "",
      name: String(item.name || "Unnamed Product"),
      image: String(item.image || ""),
      edition: String(item.edition || ""),
      scale: String(item.scale || ""),
      platform: String(item.platform || ""),
      color: String(item.color || ""),
      size: String(item.size || ""),
      quantity,
      price
    };
  }

  function getCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY));
      if (!Array.isArray(raw)) return [];
      return raw.map(sanitizeCartItem).filter(Boolean);
    } catch (error) {
      console.error("Failed to read cart from localStorage:", error);
      return [];
    }
  }

  function saveCart(cart) {
    const safeCart = Array.isArray(cart)
      ? cart.map(sanitizeCartItem).filter(Boolean)
      : [];

    localStorage.setItem(CART_KEY, JSON.stringify(safeCart));
    updateCartBadge(safeCart);
    window.dispatchEvent(new CustomEvent("cart:updated", { detail: safeCart }));
  }

  function getCartCount(cart = getCart()) {
    return cart.reduce((sum, item) => sum + normalizeNumber(item.quantity, 0), 0);
  }

  function getCartTotal(cart = getCart()) {
    return cart.reduce(
      (sum, item) =>
        sum + normalizeNumber(item.price, 0) * normalizeNumber(item.quantity, 0),
      0
    );
  }

  function updateCartBadge(cart = getCart()) {
    const badge = document.getElementById("cart-count");
    if (badge) {
      badge.textContent = String(getCartCount(cart));
    }

    const totalElement = document.getElementById("cart-total");
    if (totalElement) {
      totalElement.textContent = getCartTotal(cart).toFixed(2);
    }
  }

  function removeItem(cartKey) {
    const updatedCart = getCart().filter((item) => item.cartKey !== cartKey);
    saveCart(updatedCart);
    return updatedCart;
  }

  function updateQuantity(cartKey, quantity) {
    const safeQuantity = Math.floor(normalizeNumber(quantity, 1));
    const cart = getCart();
    const itemIndex = cart.findIndex((item) => item.cartKey === cartKey);

    if (itemIndex === -1) return cart;

    if (safeQuantity <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = safeQuantity;
    }

    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
  }

  window.CartStore = {
    key: CART_KEY,
    getCart,
    saveCart,
    getCartCount,
    getCartTotal,
    updateCartBadge,
    removeItem,
    updateQuantity,
    clearCart
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === CART_KEY) {
      updateCartBadge();
    }
  });

  window.addEventListener("cart:updated", (event) => {
    updateCartBadge(event.detail);
  });
})();