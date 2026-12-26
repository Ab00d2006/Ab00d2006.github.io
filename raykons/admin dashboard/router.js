const pages = document.querySelectorAll(".page-section");
const links = document.querySelectorAll("[data-page]");

// =======================
// SHOW PAGE FUNCTION
// =======================
function showPage(pageId) {

  pages.forEach(page => {
    page.classList.add("hidden");
  });

  const target = document.getElementById(pageId);
  if (target) {
    target.classList.remove("hidden");
  }

  // active class sidebar
  links.forEach(link => {
    link.parentElement.classList.remove("active");

    if (link.getAttribute("data-page") === pageId) {
      link.parentElement.classList.add("active");
    }
  });

}

// =======================
// SIDEBAR NAVIGATION
// =======================
links.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    const page = link.getAttribute("data-page");
    showPage(page);
  });
});

// =======================
// BUTTON ACTIONS
// =======================

// Add Product → Products page
document.getElementById("addProductBtn")?.addEventListener("click", () => {
  showPage("products");
});

// View All Orders
document.getElementById("viewAllOrdersBtn")?.addEventListener("click", () => {
  showPage("orders");
});

// Manage Products
document.getElementById("manageProductsBtn")?.addEventListener("click", () => {
  showPage("products");
});

// View Activity
document.getElementById("viewActivityBtn")?.addEventListener("click", () => {
  alert("Activity page will be expanded later");
});

// Notifications
document.querySelector(".notification-btn")?.addEventListener("click", () => {
  alert("No new notifications");
});

// =======================
// DEFAULT PAGE
// =======================
showPage("dashboard");