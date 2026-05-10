// ===== STATE =====
let currentUser = null;   // logged-in user object
let cart = [];            // array of { product, qty }

const users = [];         // registered users (in-memory)

// ===== PRODUCTS =====
const products = [
  { id: 1, name: "Running Shoes",  category: "Footwear",    price: 59.99, emoji: "👟" },
  { id: 2, name: "Denim Jacket",   category: "Clothing",    price: 49.99, emoji: "🧥" },
  { id: 3, name: "Sunglasses",     category: "Accessories", price: 24.99, emoji: "🕶️" },
  { id: 4, name: "Backpack",       category: "Bags",        price: 39.99, emoji: "🎒" },
];

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  showPage("login");
  renderProducts(products);
});

// ===== PAGE NAVIGATION =====
function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(name + "Page").classList.add("active");

  if (name === "cart") renderCart();
  closeMenu();
}

// ===== HAMBURGER MENU =====
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}

function closeMenu() {
  document.getElementById("navLinks").classList.remove("open");
}

// ===== AUTH =====
function handleRegister(e) {
  e.preventDefault();
  const name     = document.getElementById("regName").value.trim();
  const email    = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;

  if (users.find(u => u.email === email)) {
    showToast("Email already registered!");
    return;
  }

  users.push({ name, email, password });
  showToast("Registered successfully! Please login.");
  showPage("login");
  e.target.reset();
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    showToast("Invalid email or password.");
    return;
  }

  currentUser = user;
  updateNavForUser();
  showToast("Welcome back, " + user.name + "!");
  showPage("catalog");
  e.target.reset();
}

function logout() {
  currentUser = null;
  cart = [];
  updateCartCount();
  updateNavForUser();
  showToast("Logged out.");
  showPage("login");
}

function updateNavForUser() {
  const authLink = document.getElementById("authLink");
  if (currentUser) {
    authLink.textContent = "Logout";
    authLink.setAttribute("onclick", "logout()");
  } else {
    authLink.textContent = "Login";
    authLink.setAttribute("onclick", "showPage('login')");
  }
}

// ===== CATALOG =====
function renderProducts(list) {
  const grid = document.getElementById("productGrid");
  if (list.length === 0) {
    grid.innerHTML = `<div class="no-results">No products found.</div>`;
    return;
  }
  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-img">${p.emoji}</div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-category">${p.category}</div>
        <div class="product-price">$${p.price.toFixed(2)}</div>
      </div>
      <button class="add-to-cart" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `).join("");
}


// ===== CART =====
function addToCart(productId) {
  if (!currentUser) {
    showToast("Please login to add items.");
    return;
  }
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.product.id === productId);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ product, qty: 1 });
  }

  updateCartCount();
  showToast(product.name + " added to cart!");
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = total;
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.product.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.product.id !== productId);
  }
  updateCartCount();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.product.id !== productId);
  updateCartCount();
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartItems");

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <span>🛒</span>
        Your cart is empty.
      </div>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.product.emoji}</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.product.name}</div>
        <div class="cart-item-price">$${item.product.price.toFixed(2)} each</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty(${item.product.id}, -1)">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.product.id}, +1)">+</button>
      </div>
      <div class="cart-item-total">$${(item.product.price * item.qty).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart(${item.product.id})">✕</button>
    </div>
  `).join("");

}

function checkout() {
  cart = [];
  updateCartCount();
  renderCart();
  showToast("Order placed successfully! 🎉");
}

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}