
const BACKEND_PORT = 3000;

const API =
    window.location.port === String(BACKEND_PORT)
        ? "/api/products"
        : `http://localhost:${BACKEND_PORT}/api/products`;

// ================= 2. HTML ELEMENTS =================
const form = document.getElementById("productForm");
const productList = document.getElementById("productList");

const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const categoryInput = document.getElementById("category");
const brandInput = document.getElementById("brand");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

const search = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const sort = document.getElementById("sort");

// ================= 3. VARIABLES =================
let editingId = null;     
let currentProducts = [];  

// ================= 4. HELPER =================
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ================= 5. LOAD PRODUCTS =================
async function loadProducts() {
    try {
        const params = new URLSearchParams({
            search: search.value.trim(),
            sort: sort.value
        });

        if (categoryFilter.value) {
            params.append("category", categoryFilter.value);
        }

        const response = await fetch(`${API}?${params}`);
        if (!response.ok) throw new Error("Unable to load products");

        const products = await response.json();
        currentProducts = products;

        if (products.length === 0) {
            productList.innerHTML =
                '<tr><td colspan="5">No products found</td></tr>';
            return;
        }

        productList.innerHTML = products.map(product => `
            <tr>
                <td>${escapeHTML(product.name)}</td>
                <td>₹${escapeHTML(product.price)}</td>
                <td>${escapeHTML(product.category)}</td>
                <td>${escapeHTML(product.brand)}</td>
                <td>
                    <button class="edit-btn" onclick="editProduct('${product._id}')">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct('${product._id}')">Delete</button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        productList.innerHTML =
            '<tr><td colspan="5">Error loading products</td></tr>';
        console.error(error);
    }
}

// ================= 6. FORM RESET (ADD MODE) =================
function resetForm() {
    form.reset();
    editingId = null;
    saveBtn.textContent = "Add Product";
    formTitle.textContent = "Add New Product";
    cancelBtn.hidden = true;
}

// ================= 7. ADD / UPDATE =================
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const product = {
        name: nameInput.value.trim(),
        price: Number(priceInput.value),
        category: categoryInput.value.trim(),
        brand: brandInput.value.trim()
    };

    try {
        const response = await fetch(
            editingId ? `${API}/${editingId}` : API,
            {
                method: editingId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(product)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Something went wrong");
            return;
        }

        alert(editingId
            ? "Product Updated Successfully!"
            : "Product Added Successfully!"
        );

        resetForm();
        await loadProducts();

    } catch (error) {
        console.error(error);
        alert("Server connection error");
    }
});

// ================= 8. EDIT =================
function editProduct(id) {
    const product = currentProducts.find(p => p._id === id);
    if (!product) return;

    nameInput.value = product.name;
    priceInput.value = product.price;
    categoryInput.value = product.category;
    brandInput.value = product.brand;

    editingId = id;
    saveBtn.textContent = "Update Product";
    formTitle.textContent = "Edit Product";
    cancelBtn.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

cancelBtn.addEventListener("click", resetForm);

// ================= 9. DELETE =================
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        const response = await fetch(`${API}/${id}`, { method: "DELETE" });
        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Delete failed");
            return;
        }

        if (editingId === id) resetForm();

        alert("Product Deleted Successfully!");
        await loadProducts();

    } catch (error) {
        console.error(error);
        alert("Unable to delete product");
    }
}

// ================= 10. SEARCH, FILTER, SORT =================
search.addEventListener("input", loadProducts);
categoryFilter.addEventListener("change", loadProducts);
sort.addEventListener("change", loadProducts);

// ================= 11. INITIAL LOAD =================
loadProducts();