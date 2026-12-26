document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("paymentForm");
  const cardNameInput = document.getElementById("cardName");
  const cardNumberInput = document.getElementById("cardNumber");
  const expiryDateInput = document.getElementById("expiryDate");
  const cvvInput = document.getElementById("cvv");
  const paymentMessage = document.getElementById("paymentMessage");
  const orderTotalElement = document.getElementById("payment-order-total");

  renderOrderTotal();

  if (cardNumberInput) {
    cardNumberInput.addEventListener("input", function () {
      const digitsOnly = this.value.replace(/\D/g, "").slice(0, 16);
      this.value = digitsOnly.replace(/(.{4})/g, "$1 ").trim();
    });
  }

  if (expiryDateInput) {
    expiryDateInput.addEventListener("input", function () {
      let value = this.value.replace(/\D/g, "").slice(0, 4);

      if (value.length >= 3) {
        value = `${value.slice(0, 2)}/${value.slice(2)}`;
      }

      this.value = value;
    });
  }

  if (cvvInput) {
    cvvInput.addEventListener("input", function () {
      this.value = this.value.replace(/\D/g, "").slice(0, 3);
    });
  }

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const cardName = cardNameInput?.value.trim() || "";
    const cardNumber = (cardNumberInput?.value || "").replace(/\s/g, "");
    const expiryDate = expiryDateInput?.value.trim() || "";
    const cvv = cvvInput?.value.trim() || "";

    clearMessage();

    if (!cardName) {
      showMessage("Please enter the card owner full name.", false);
      return;
    }

    if (!/^\d{16}$/.test(cardNumber)) {
      showMessage("Card number must be 16 digits.", false);
      return;
    }

    if (!isValidExpiryDate(expiryDate)) {
      showMessage("Expiry date must be valid and in MM/YY format.", false);
      return;
    }

    if (!/^\d{3}$/.test(cvv)) {
      showMessage("CVV must be exactly 3 digits.", false);
      return;
    }

    const paymentData = {
      cardName,
      cardLast4: cardNumber.slice(-4),
      expiryDate,
      paidAt: new Date().toISOString(),
      amount: getCheckoutTotal()
    };

    localStorage.setItem("paymentData", JSON.stringify(paymentData));
    localStorage.removeItem("checkoutData");

    showMessage("Payment successful! Redirecting to home page...", true);

    setTimeout(() => {
      window.location.href = "../index.html";
    }, 1200);
  });

  function renderOrderTotal() {
    if (!orderTotalElement) return;
    const total = getCheckoutTotal();
    orderTotalElement.textContent = `Total: $${total.toFixed(2)}`;
  }

  function getCheckoutTotal() {
    try {
      const checkoutData = JSON.parse(localStorage.getItem("checkoutData"));
      const total = Number(checkoutData?.total || 0);
      return Number.isFinite(total) ? total : 0;
    } catch (error) {
      return 0;
    }
  }

  function isValidExpiryDate(value) {
    if (!/^\d{2}\/\d{2}$/.test(value)) return false;

    const [monthStr, yearStr] = value.split("/");
    const month = Number(monthStr);
    const year = Number(`20${yearStr}`);

    if (!Number.isInteger(month) || month < 1 || month > 12) return false;

    const now = new Date();
    const expiry = new Date(year, month, 0, 23, 59, 59);
    return expiry >= now;
  }

  function showMessage(message, success) {
    if (!paymentMessage) return;
    paymentMessage.textContent = message;
    paymentMessage.style.color = success ? "#53f8c9" : "#ff7b7b";
  }

  function clearMessage() {
    if (!paymentMessage) return;
    paymentMessage.textContent = "";
  }
});