import { supabase } from "./supabase.js";

let editMode = false;
let editId = null;
let products = [];

// =======================
// ELEMENTS
// =======================
const modal = document.getElementById("productModal");
const openBtn = document.getElementById("addProductBtn");
const closeBtn = document.getElementById("closeModalBtn");
const saveBtn = document.getElementById("saveProductBtn");

const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const categoryInput = document.getElementById("productCategory");

const imageInput = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");

const container = document.getElementById("products-container");

// =======================
// OPEN MODAL
// =======================
openBtn?.addEventListener("click", () => {
  resetForm();
  modal.classList.remove("hidden");
});

// =======================
// CLOSE MODAL
// =======================
closeBtn?.addEventListener("click", () => {
  modal.classList.add("hidden");
});

// =======================
// IMAGE PREVIEW
// =======================
imageInput?.addEventListener("change", () => {

  const file = imageInput.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (e) => {
    imagePreview.src = e.target.result;
    imagePreview.style.display = "block";
  };

  reader.readAsDataURL(file);
});

// =======================
// UPLOAD IMAGE TO SUPABASE STORAGE
// =======================
async function uploadImage(file) {

  const fileName = `${Date.now()}-${file.name}`;

  const { error } = await supabase
    .storage
    .from("products")
    .upload(fileName, file);

  if (error) {
    console.log("Upload error:", error);
    return null;
  }

  const { data } = supabase
    .storage
    .from("products")
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// =======================
// FETCH PRODUCTS
// =======================
async function fetchProducts() {

  const { data, error } = await supabase
    .from("products")
    .select("*");

  if (error) {
    console.log("Fetch error:", error);
    return;
  }

  products = data;
  renderProducts();
}

// =======================
// SAVE PRODUCT (ADD / UPDATE)
// =======================
saveBtn?.addEventListener("click", async () => {

  if (!nameInput.value || !priceInput.value || !categoryInput.value) return;

  let imageUrl = "";

  const file = imageInput.files[0];

  if (file) {
    imageUrl = await uploadImage(file);
  }

  const productData = {
    name: nameInput.value,
    price: priceInput.value,
    category: categoryInput.value,
    image: imageUrl || imagePreview.src || ""
  };

  if (editMode) {

    const { error } = await supabase
      .from("products")
      .update(productData)
      .eq("id", editId);

    if (error) console.log(error);

    editMode = false;
    editId = null;

  } else {

    const { error } = await supabase
      .from("products")
      .insert([productData]);

    if (error) console.log(error);
  }

  modal.classList.add("hidden");
  resetForm();
  fetchProducts();
});

// =======================
// DELETE PRODUCT
// =======================
async function deleteProduct(id) {

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    console.log("Delete error:", error);
    return;
  }

  fetchProducts();
}

// =======================
// EDIT PRODUCT
// =======================
function editProduct(id) {

  const product = products.find(p => p.id === id);
  if (!product) return;

  nameInput.value = product.name;
  priceInput.value = product.price;
  categoryInput.value = product.category;

  if (product.image) {
    imagePreview.src = product.image;
    imagePreview.style.display = "block";
  } else {
    imagePreview.src = "";
    imagePreview.style.display = "none";
  }

  editMode = true;
  editId = id;

  modal.classList.remove("hidden");
}

// =======================
// RENDER PRODUCTS
// =======================
function renderProducts() {

  container.innerHTML = "";

  if (!products.length) {
    container.innerHTML = "<p>No products yet</p>";
    return;
  }

  products.forEach(p => {

    container.innerHTML += `
      <div class="product-row">

        <img src="${p.image || ''}" style="width:60px;height:60px;border-radius:10px;object-fit:cover;" />

        <h4>${p.name}</h4>
        <p>${p.price}$</p>
        <p>${p.category}</p>

        <button onclick="editProduct(${p.id})">Edit</button>
        <button onclick="deleteProduct(${p.id})">Delete</button>

      </div>
    `;
  });
}

// =======================
// RESET FORM
// =======================
function resetForm() {

  nameInput.value = "";
  priceInput.value = "";
  categoryInput.value = "";
  imageInput.value = "";

  imagePreview.src = "";
  imagePreview.style.display = "none";
}

// =======================
// INIT
// =======================
fetchProducts();

// expose functions for HTML buttons
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;