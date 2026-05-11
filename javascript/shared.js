/* =============================================
   KERIUM · La Roche-Posay Hair Care
   shared.js — lógica compartida por todas las
   páginas: carrito, paneles, idioma, header
   ============================================= */

/* ─────────────────────────────────────────────
   TRADUCCIONES (ES / EN)
   Añade aquí todas las cadenas de texto del sitio
   ───────────────────────────────────────────── */
const TRANSLATIONS = {
  /* HEADER */
  "nav.home":           { es: "Inicio",              en: "Home" },
  "nav.products":       { es: "Nuestros Productos",  en: "Our Products" },
  "nav.story":          { es: "Nuestra Historia",    en: "Our Story" },
  "nav.offers":         { es: "Ofertas",             en: "Offers" },
  "nav.locator":        { es: "Farmacias",           en: "Store Locator" },
  "nav.advice":         { es: "Expert Advice",       en: "Expert Advice" },
  "nav.account":        { es: "Mi Cuenta",           en: "My Account" },
  "nav.contact":        { es: "Contacto",            en: "Contact" },
  "nav.search":         { es: "Buscar",              en: "Search" },
  "nav.cart":           { es: "Mi Carrito",          en: "My Cart" },
  "topbar.storelocator":{ es: "Farmacias",           en: "Store Locator" },
  "topbar.service":     { es: "Atención al cliente", en: "Customer Service" },
  "topbar.professionals":{ es: "Profesionales",      en: "For Professionals" },
  "topbar.email":       { es: "Suscripción email",   en: "Email Sign Up" },
  "announcement":       {
    es: "Nueva línea capilar Kerium · Ciencia dermatológica para tu cabello",
    en: "New Kerium Hair Care line · Dermatological science for your hair"
  },
  "announcement.cta":   { es: "Descubrir la línea", en: "Discover the line" },

  /* PANELES LATERALES */
  "panel.account.title":{ es: "Mi Cuenta",          en: "My Account" },
  "panel.account.desc": {
    es: "Accede a tu historial de pedidos y detalles personales.",
    en: "Access your order history and personal details."
  },
  "panel.account.email":    { es: "Correo electrónico", en: "Email" },
  "panel.account.password": { es: "Contraseña",         en: "Password" },
  "panel.account.signin":   { es: "Iniciar sesión",     en: "Sign in" },
  "panel.account.orders":   { es: "Historial de pedidos", en: "Order history" },
  "panel.account.addresses":{ es: "Mis direcciones",   en: "Saved addresses" },
  "panel.account.wishlist": { es: "Mi lista de deseos", en: "Wishlist" },
  "panel.cart.title":       { es: "Mi Carrito",        en: "My Cart" },
  "panel.cart.empty":       { es: "Tu carrito está vacío.", en: "Your cart is empty." },
  "panel.cart.view":        { es: "Ver carrito completo", en: "View full cart" },
  "panel.cart.checkout":    { es: "Pagar ahora",        en: "Checkout" },
  "remove":                 { es: "Eliminar",            en: "Remove" },

  /* BOTONES COMUNES */
  "add.cart":     { es: "Añadir al carrito", en: "Add to cart" },
  "buy.now":      { es: "Comprar ahora",     en: "Buy now" },
  "discover":     { es: "Descubrir",         en: "Discover" },
  "learn.more":   { es: "Saber más",         en: "Learn more" },
  "send.message": { es: "Enviar mensaje",    en: "Send message" },
  "subscribe":    { es: "Suscribirse",       en: "Subscribe" },

  /* FOOTER */
  "footer.rights":{ es: "© 2026 La Roche-Posay Kerium · Proyecto conceptual", en: "© 2026 La Roche-Posay Kerium · Hair care ecosystem" },
};

/* ─────────────────────────────────────────────
   SISTEMA DE IDIOMA
   ───────────────────────────────────────────── */
let currentLang = localStorage.getItem("krLang") || "es";

const PRODUCT_PRICE_MAP = {
  "Kerium Suavidad Extrema": 1095,
  "Kerium B5 Baume": 1178,
  "Kerium Lipid-Repair": 2499,
  "Kerium Niacin-Barrier": 3258
};

function formatCurrency(value) {
  const number = Number(value) || 0;
  return number ? `RD$ ${number.toLocaleString("es-DO")}` : "";
}

function productImagePath(name) {
  return `img/${String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/%/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")}.png`;
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("krLang", lang);

  /* Actualiza todos los elementos con data-i18n */
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (TRANSLATIONS[key] && TRANSLATIONS[key][lang]) {
      el.textContent = TRANSLATIONS[key][lang];
    }
  });

  /* Actualiza placeholders */
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const key = el.dataset.i18nPh;
    if (TRANSLATIONS[key] && TRANSLATIONS[key][lang]) {
      el.placeholder = TRANSLATIONS[key][lang];
    }
  });

  /* Actualiza botón de idioma */
  const toggles = document.querySelectorAll(".lang-toggle");
  toggles.forEach(t => { t.textContent = lang === "es" ? "🌐 EN" : "🌐 ES"; });
}

function toggleLanguage() {
  applyLanguage(currentLang === "es" ? "en" : "es");
}

/* ─────────────────────────────────────────────
   CARRITO
   Los productos se guardan en localStorage como:
   [{ name: "...", price: 0 }, ...]
   ───────────────────────────────────────────── */
function getCart() {
  try { return JSON.parse(localStorage.getItem("krCart")) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem("krCart", JSON.stringify(cart));
}

function addToCart(name, price) {
  const productName = String(name || "").trim();
  if (!productName) return;

  const cart = getCart();
  const resolvedPrice = Number(price) || PRODUCT_PRICE_MAP[productName] || 0;
  cart.push({ name: productName, price: resolvedPrice });
  saveCart(cart);
  renderCartCount();
  renderCartItems();
  showToast(currentLang === "es" ? `"${productName}" añadido al carrito` : `"${productName}" added to cart`);
  openPanel(cartPanel);
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCartCount();
  renderCartItems();
}

function renderCartCount() {
  const n = getCart().length;
  document.querySelectorAll(".cart-count").forEach(el => { el.textContent = n; });
}

function renderCartItems() {
  const cart = getCart();
  document.querySelectorAll(".cart-items-panel").forEach(container => {
    if (cart.length === 0) {
      container.innerHTML = `<p class="cart-empty" data-i18n="panel.cart.empty">${TRANSLATIONS["panel.cart.empty"][currentLang]}</p>`;
      return;
    }
    container.innerHTML = cart.map((item, i) => `
      <div class="cart-item">
        <span>
          ${escapeHTML(item.name)}
          ${item.price ? `<small>${formatCurrency(item.price)}</small>` : ""}
        </span>
        <button type="button" class="remove-item" onclick="removeFromCart(${i})">
          ${TRANSLATIONS["remove"][currentLang]}
        </button>
      </div>
    `).join("");
  });
}

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

/* ─────────────────────────────────────────────
   TOAST NOTIFICATION
   ───────────────────────────────────────────── */
function showToast(msg) {
  const existing = document.querySelector(".kr-toast");
  if (existing) existing.remove();
  const t = document.createElement("div");
  t.className = "kr-toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3000);
}

/* Estilos del toast (inyectados una sola vez) */
(function injectToastStyles() {
  if (document.getElementById("kr-toast-style")) return;
  const s = document.createElement("style");
  s.id = "kr-toast-style";
  s.textContent = `
    .kr-toast {
      position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%) translateY(20px);
      background: #111; color: #fff; padding: 14px 24px; border-radius: 14px;
      font-size: .92rem; font-weight: 600; z-index: 9999;
      opacity: 0; transition: opacity .25s ease, transform .25s ease;
      white-space: nowrap; max-width: 90vw; text-align: center;
      box-shadow: 0 8px 30px rgba(0,0,0,.25);
    }
    .kr-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  `;
  document.head.appendChild(s);
})();

/* ─────────────────────────────────────────────
   PANELES LATERALES
   ───────────────────────────────────────────── */
let accountPanel, cartPanel, overlay;

function openPanel(panel) {
  if (!panel) return;
  closePanels();
  overlay && overlay.classList.add("show");
  panel.classList.add("open");
  document.body.classList.add("no-scroll");
}

function closePanels() {
  overlay && overlay.classList.remove("show");
  document.querySelectorAll(".side-panel").forEach(p => p.classList.remove("open"));
  document.body.classList.remove("no-scroll");
}

/* ─────────────────────────────────────────────
   MENÚ HAMBURGUESA
   ───────────────────────────────────────────── */
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav    = document.getElementById("mainNav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    toggle.textContent = nav.classList.contains("open") ? "✕" : "☰";
  });
  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      if (window.innerWidth <= 1100) {
        nav.classList.remove("open");
        toggle.textContent = "☰";
      }
    });
  });
}

/* ─────────────────────────────────────────────
   FORMULARIO DE CUENTA (panel lateral)
   ───────────────────────────────────────────── */
function initAccountForm() {
  const form   = document.getElementById("accountForm");
  const status = document.getElementById("accountStatus");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const email = form.querySelector("[type=email]").value.trim();
    if (!email) return;
    // Guardar sesión simulada
    localStorage.setItem("krUser", email);
    if (status) {
      status.textContent = currentLang === "es"
        ? `Bienvenid@, ${email}` : `Welcome, ${email}`;
    }
  });
}

/* ─────────────────────────────────────────────
   BÚSQUEDA (modal simple)
   ───────────────────────────────────────────── */
function initSearch() {
  const btn = document.getElementById("searchBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const q = prompt(currentLang === "es" ? "¿Qué estás buscando?" : "What are you looking for?");
    if (q) window.location.href = `productos.html?q=${encodeURIComponent(q)}`;
  });
}

/* ─────────────────────────────────────────────
   INICIALIZACIÓN GLOBAL (ejecutar en DOMContentLoaded)
   ───────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {

  /* Refs paneles */
  overlay      = document.getElementById("overlay");
  accountPanel = document.getElementById("accountPanel");
  cartPanel    = document.getElementById("cartPanel");

  /* Botones de header */
  const accountBtn     = document.getElementById("accountBtn");
  const cartBtn        = document.getElementById("cartBtn");
  const closeAccountBtn= document.getElementById("closeAccountBtn");
  const closeCartBtn   = document.getElementById("closeCartBtn");

  if (accountBtn)      accountBtn.addEventListener("click", () => openPanel(accountPanel));
  if (cartBtn)         cartBtn.addEventListener("click",    () => openPanel(cartPanel));
  if (closeAccountBtn) closeAccountBtn.addEventListener("click", closePanels);
  if (closeCartBtn)    closeCartBtn.addEventListener("click",    closePanels);
  if (overlay)         overlay.addEventListener("click", closePanels);

  document.addEventListener("keydown", e => { if (e.key === "Escape") closePanels(); });

  /* Botones "Añadir al carrito" */
  document.querySelectorAll(".add-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.product, btn.dataset.price));
  });

  /* Botón idioma */
  document.querySelectorAll(".lang-toggle").forEach(btn => {
    btn.addEventListener("click", toggleLanguage);
  });

  /* Enlace al carrito completo dentro del panel */
  document.querySelectorAll(".go-cart-link").forEach(a => {
    a.addEventListener("click", () => closePanels());
  });

  /* Inicializaciones */
  initMobileMenu();
  initAccountForm();
  initSearch();
  renderCartCount();
  renderCartItems();
  applyLanguage(currentLang);   /* aplica idioma guardado */
});
