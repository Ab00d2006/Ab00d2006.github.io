const API = "http://localhost:3000/api/admin";
const token = localStorage.getItem("token");

const state = {
  products: [],
  orders: [],
  users: [],
  payments: [],
  currentSection: "dashboard",
  currentSearch: "",
  editingId: null
};

const elements = {
  navLinks: document.querySelectorAll(".nav-link"),
  sections: {
    dashboard: document.getElementById("dashboardSection"),
    products: document.getElementById("productsSection"),
    orders: document.getElementById("ordersSection"),
    users: document.getElementById("usersSection"),
    payments: document.getElementById("paymentsSection"),
    settings: document.getElementById("settingsSection"),
  },
  pageTitle: document.getElementById("pageTitle"),
  globalSearch: document.getElementById("globalSearch"),
  refreshBtn: document.getElementById("refreshBtn"),
  logoutBtn: document.getElementById("logoutBtn"),
  menuToggle: document.getElementById("menuToggle"),
  totalProducts: document.getElementById("totalProducts"),
  totalOrders: document.getElementById("totalOrders"),
  totalUsers: document.getElementById("totalUsers"),
  totalRevenue: document.getElementById("totalRevenue"),
  recentProducts: document.getElementById("recentProducts"),
  recentOrders: document.getElementById("recentOrders"),
  productsTableBody: document.getElementById("productsTableBody"),
  ordersTableBody: document.getElementById("ordersTableBody"),
  usersTableBody: document.getElementById("usersTableBody"),
  paymentsTableBody: document.getElementById("paymentsTableBody"),
  addProductBtn: document.getElementById("addProductBtn"),
  productModal: document.getElementById("productModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  productForm: document.getElementById("productForm"),
  modalTitle: document.getElementById("modalTitle"),
  productName: document.getElementById("productName"),
  productCategory: document.getElementById("productCategory"),
  productPrice: document.getElementById("productPrice"),
  productStock: document.getElementById("productStock"),
  productImage: document.getElementById("productImage"),
  productDescription: document.getElementById("productDescription"),
  feedbackMessage: document.getElementById("feedbackMessage"),
  // Settings
  storeName: document.getElementById("storeName"),
  adminName: document.getElementById("adminName"),
  adminEmail: document.getElementById("adminEmail"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn"),
};

// ================= INIT =================
init();

async function init() {
  if (!token) {
    window.location.href = "../login/login_html.html";
    return;
  }
  bindEvents();
  switchSection("dashboard");
  await loadAllData();
  await loadSettings();
}

// ================= EVENTS =================
function bindEvents() {
  elements.navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSection(btn.dataset.section);
      document.body.classList.remove("sidebar-open");
    });
  });

  elements.globalSearch.addEventListener("input", (e) => {
    state.currentSearch = e.target.value.trim().toLowerCase();
    renderVisibleSection();
  });

  elements.refreshBtn.addEventListener("click", async () => {
    await loadAllData();
    showMessage("تم التحديث بنجاح", "success");
  });

  elements.addProductBtn.addEventListener("click", openCreateModal);
  elements.closeModalBtn.addEventListener("click", closeModal);
  elements.cancelModalBtn.addEventListener("click", closeModal);
  elements.productForm.addEventListener("submit", handleProductSubmit);

  elements.productModal.addEventListener("click", (e) => {
    if (e.target === elements.productModal) closeModal();
  });

  elements.logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "../login/login_html.html";
  });

  if (elements.menuToggle) {
    elements.menuToggle.addEventListener("click", () => {
      document.body.classList.toggle("sidebar-open");
    });
  }

  // Settings
  if (elements.saveSettingsBtn) {
    elements.saveSettingsBtn.addEventListener("click", saveSettings);
  }
}

// ================= LOAD DATA =================
async function loadAllData() {
  await Promise.all([fetchProducts(), fetchOrders(), fetchUsers(), fetchPayments()]);
  renderStats();
  renderAll();
}

async function fetchProducts() {
  try {
    const res = await fetch(`${API}/products`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    state.products = await res.json();
  } catch (err) {
    state.products = [];
  }
}

async function fetchOrders() {
  try {
    const res = await fetch(`${API}/orders`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    state.orders = await res.json();
  } catch (err) {
    state.orders = [];
  }
}

async function fetchUsers() {
  try {
    const res = await fetch(`${API}/users`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    state.users = await res.json();
  } catch (err) {
    state.users = [];
  }
}

async function fetchPayments() {
  try {
    const res = await fetch(`${API}/payments`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    state.payments = await res.json();
  } catch (err) {
    state.payments = [];
  }
}

async function loadSettings() {
  try {
    const res = await fetch(`${API}/settings`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    if (elements.storeName) elements.storeName.value = data.store_name || "";
    if (elements.adminName) elements.adminName.value = data.admin_name || "";
    if (elements.adminEmail) elements.adminEmail.value = data.admin_email || "";
  } catch (err) {
    console.error("loadSettings error:", err);
  }
}

async function saveSettings() {
  const store_name = elements.storeName?.value.trim();
  const admin_name = elements.adminName?.value.trim();
  const admin_email = elements.adminEmail?.value.trim();

  if (!store_name) {
    showMessage("اسم المتجر مطلوب", "error");
    return;
  }

  try {
    const res = await fetch(`${API}/settings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ store_name, admin_name, admin_email })
    });

    const data = await res.json();
    if (!res.ok) { showMessage(data.message, "error"); return; }
    showMessage("تم حفظ الإعدادات بنجاح ✅", "success");
  } catch (err) {
    showMessage("مشكلة في الاتصال بالسيرفر", "error");
  }
}

// ================= RENDER =================
function renderAll() {
  renderRecentProducts();
  renderRecentOrders();
  renderProductsTable();
  renderOrdersTable();
  renderUsersTable();
  renderPaymentsTable();
}

function renderVisibleSection() {
  if (state.currentSection === "products") renderProductsTable();
  else if (state.currentSection === "orders") renderOrdersTable();
  else if (state.currentSection === "users") renderUsersTable();
  else if (state.currentSection === "payments") renderPaymentsTable();
  else if (state.currentSection === "settings") loadSettings();
  else { renderRecentProducts(); renderRecentOrders(); }
}

function renderStats() {
  if (elements.totalProducts) elements.totalProducts.textContent = state.products.length;
  if (elements.totalOrders) elements.totalOrders.textContent = state.orders.length;
  if (elements.totalUsers) elements.totalUsers.textContent = state.users.length;
  if (elements.totalRevenue) {
    const revenue = state.orders.reduce((sum, o) => sum + Number(o.total_price || 0), 0);
    elements.totalRevenue.textContent = `$${revenue.toFixed(2)}`;
  }
}

function renderRecentProducts() {
  if (!elements.recentProducts) return;
  const items = filterBySearch(state.products, ["product_name", "status"]).slice(0, 4);
  if (!items.length) { elements.recentProducts.innerHTML = "<p>No products found.</p>"; return; }
  elements.recentProducts.innerHTML = items.map(p => `
    <div class="list-item">
      <div>
        <div class="list-item-title">${escapeHtml(p.product_name)}</div>
        <div class="list-item-meta">Stock: ${p.stock_quantity}</div>
      </div>
      <div class="price-tag">$${Number(p.price).toFixed(2)}</div>
    </div>
  `).join("");
}

function renderRecentOrders() {
  if (!elements.recentOrders) return;
  const items = filterBySearch(state.orders, ["order_id", "status"]).slice(0, 4);
  if (!items.length) { elements.recentOrders.innerHTML = "<p>No orders yet.</p>"; return; }
  elements.recentOrders.innerHTML = items.map(o => `
    <div class="list-item">
      <div>
        <div class="list-item-title">Order #${o.order_id}</div>
        <div class="list-item-meta">${formatDate(o.created_at)}</div>
      </div>
      <span class="status-badge">${escapeHtml(o.status)}</span>
    </div>
  `).join("");
}

function renderProductsTable() {
  if (!elements.productsTableBody) return;
  const items = filterBySearch(state.products, ["product_name", "status"]);
  if (!items.length) { elements.productsTableBody.innerHTML = `<tr><td colspan="6">No products found.</td></tr>`; return; }
  elements.productsTableBody.innerHTML = items.map(p => `
    <tr>
      <td>${escapeHtml(p.product_name)}</td>
      <td>${p.category_id}</td>
      <td>$${Number(p.price).toFixed(2)}</td>
      <td>${p.stock_quantity}</td>
      <td><span class="status-badge">${escapeHtml(p.status)}</span></td>
      <td>
        <button class="action-btn" data-edit-product="${p.product_id}">Edit</button>
        <button class="action-btn delete" data-delete-product="${p.product_id}">Delete</button>
      </td>
    </tr>
  `).join("");
  bindProductActionButtons();
}

function renderOrdersTable() {
  if (!elements.ordersTableBody) return;
  const items = filterBySearch(state.orders, ["order_id", "status"]);
  if (!items.length) { elements.ordersTableBody.innerHTML = `<tr><td colspan="6">No orders yet.</td></tr>`; return; }
  elements.ordersTableBody.innerHTML = items.map(o => `
    <tr>
      <td>#${o.order_id}</td>
      <td>${escapeHtml(o.user_id || "-")}</td>
      <td>$${Number(o.total_price).toFixed(2)}</td>
      <td>
        <select data-order-id="${o.order_id}" class="order-status-select">
          <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
          <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>Shipped</option>
          <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
      <td>${formatDate(o.created_at)}</td>
      <td>
        <button class="action-btn delete" data-delete-order="${o.order_id}">Delete</button>
      </td>
    </tr>
  `).join("");

  document.querySelectorAll(".order-status-select").forEach(select => {
    select.addEventListener("change", async () => {
      const res = await fetch(`${API}/orders/${select.dataset.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status: select.value })
      });
      if (res.ok) showMessage("تم تحديث حالة الأوردر", "success");
      else showMessage("حصل error", "error");
    });
  });

  document.querySelectorAll("[data-delete-order]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("هل أنت متأكد من حذف الأوردر؟")) return;
      const res = await fetch(`${API}/orders/${btn.dataset.deleteOrder}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        showMessage("تم حذف الأوردر", "success");
        await fetchOrders();
        renderAll();
        renderStats();
      } else showMessage("حصل error", "error");
    });
  });
}

function renderUsersTable() {
  if (!elements.usersTableBody) return;
  const items = filterBySearch(state.users, ["full_name", "email"]);
  if (!items.length) { elements.usersTableBody.innerHTML = `<tr><td colspan="5">No users yet.</td></tr>`; return; }
  elements.usersTableBody.innerHTML = items.map(u => `
    <tr>
      <td>${escapeHtml(u.full_name || "-")}</td>
      <td>${escapeHtml(u.email || "-")}</td>
      <td><span class="status-badge">${escapeHtml(u.status || "Active")}</span></td>
      <td>${formatDate(u.created_at)}</td>
      <td>
        <button class="action-btn delete" data-delete-user="${u.id}">Delete</button>
      </td>
    </tr>
  `).join("");

  document.querySelectorAll("[data-delete-user]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("هل أنت متأكد من حذف المستخدم؟")) return;
      const res = await fetch(`${API}/users/${btn.dataset.deleteUser}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        showMessage("تم حذف المستخدم", "success");
        await fetchUsers();
        renderAll();
        renderStats();
      } else showMessage("حصل error", "error");
    });
  });
}

function renderPaymentsTable() {
  if (!elements.paymentsTableBody) return;
  const items = filterBySearch(state.payments, ["payment_id", "status", "method"]);
  if (!items.length) {
    elements.paymentsTableBody.innerHTML = `<tr><td colspan="6">No payments yet.</td></tr>`;
    return;
  }
  elements.paymentsTableBody.innerHTML = items.map(p => `
    <tr>
      <td>#${p.payment_id}</td>
      <td>#${p.order_id}</td>
      <td>${escapeHtml(p.method || "-")}</td>
      <td>$${Number(p.amount).toFixed(2)}</td>
      <td>
        <select data-payment-id="${p.payment_id}" class="payment-status-select">
          <option value="pending" ${p.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="paid" ${p.status === 'paid' ? 'selected' : ''}>Paid</option>
          <option value="failed" ${p.status === 'failed' ? 'selected' : ''}>Failed</option>
        </select>
      </td>
      <td>
        <button class="action-btn delete" data-delete-payment="${p.payment_id}">Delete</button>
      </td>
    </tr>
  `).join("");

  document.querySelectorAll(".payment-status-select").forEach(select => {
    select.addEventListener("change", async () => {
      const res = await fetch(`${API}/payments/${select.dataset.paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status: select.value })
      });
      if (res.ok) showMessage("تم تحديث حالة الدفع", "success");
      else showMessage("حصل error", "error");
    });
  });

  document.querySelectorAll("[data-delete-payment]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("هل أنت متأكد من حذف الـ payment؟")) return;
      const res = await fetch(`${API}/payments/${btn.dataset.deletePayment}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        showMessage("تم حذف الـ payment", "success");
        await fetchPayments();
        renderAll();
      } else showMessage("حصل error", "error");
    });
  });
}

// ================= PRODUCT ACTIONS =================
function bindProductActionButtons() {
  document.querySelectorAll("[data-edit-product]").forEach(btn => {
    btn.addEventListener("click", () => editProduct(btn.dataset.editProduct));
  });
  document.querySelectorAll("[data-delete-product]").forEach(btn => {
    btn.addEventListener("click", () => deleteProduct(btn.dataset.deleteProduct));
  });
}

function openCreateModal() {
  state.editingId = null;
  elements.modalTitle.textContent = "Add Product";
  elements.productForm.reset();
  elements.productModal.classList.remove("hidden");
}

function closeModal() {
  elements.productModal.classList.add("hidden");
  elements.productForm.reset();
  state.editingId = null;
}

async function handleProductSubmit(e) {
  e.preventDefault();

  const productData = {
    product_name: elements.productName.value.trim(),
    category_id: Number(elements.productCategory.value),
    price: Number(elements.productPrice.value),
    stock_quantity: Number(elements.productStock.value),
    image_url: elements.productImage.value.trim(),
    description: elements.productDescription.value.trim(),
    status: "Available"
  };

  const url = state.editingId ? `${API}/products/${state.editingId}` : `${API}/products`;
  const method = state.editingId ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(productData)
    });

    const data = await res.json();
    if (!res.ok) { showMessage(data.message, "error"); return; }

    showMessage(state.editingId ? "تم التعديل بنجاح" : "تمت الإضافة بنجاح", "success");
    closeModal();
    await fetchProducts();
    renderAll();
    renderStats();
  } catch (err) {
    showMessage("مشكلة في الاتصال بالسيرفر", "error");
  }
}

function editProduct(id) {
  const product = state.products.find(p => String(p.product_id) === String(id));
  if (!product) return;
  state.editingId = id;
  elements.modalTitle.textContent = "Edit Product";
  elements.productName.value = product.product_name || "";
  elements.productCategory.value = product.category_id || "";
  elements.productPrice.value = product.price || "";
  elements.productStock.value = product.stock_quantity || "";
  elements.productImage.value = product.image_url || "";
  elements.productDescription.value = product.description || "";
  elements.productModal.classList.remove("hidden");
}

async function deleteProduct(id) {
  if (!confirm("هل أنت متأكد من حذف المنتج؟")) return;
  try {
    const res = await fetch(`${API}/products/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) { showMessage(data.message, "error"); return; }
    showMessage("تم الحذف بنجاح", "success");
    await fetchProducts();
    renderAll();
    renderStats();
  } catch (err) {
    showMessage("مشكلة في الاتصال بالسيرفر", "error");
  }
}

// ================= HELPERS =================
function switchSection(sectionName) {
  state.currentSection = sectionName;
  Object.entries(elements.sections).forEach(([name, section]) => {
    if (section) section.classList.toggle("active", name === sectionName);
  });
  elements.navLinks.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.section === sectionName);
  });
  if (elements.pageTitle) elements.pageTitle.textContent = sectionName.charAt(0).toUpperCase() + sectionName.slice(1);
  renderVisibleSection();
}

function filterBySearch(items, keys) {
  if (!state.currentSearch) return items;
  return items.filter(item =>
    keys.some(key => String(item[key] ?? "").toLowerCase().includes(state.currentSearch))
  );
}

function showMessage(message, type = "success") {
  if (!elements.feedbackMessage) return;
  elements.feedbackMessage.textContent = message;
  elements.feedbackMessage.className = `feedback ${type}`;
  clearTimeout(showMessage.timeoutId);
  showMessage.timeoutId = setTimeout(() => {
    elements.feedbackMessage.className = "feedback hidden";
  }, 4000);
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}