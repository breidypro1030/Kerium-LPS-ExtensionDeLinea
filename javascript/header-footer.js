/* =============================================
   KERIUM · header-footer.js
   Inyecta el header y footer compartidos en
   cada página para no repetir código.
   Se llama desde el <body> de cada página.
   ============================================= */

(function injectHeader() {
  const currentPage = window.location.pathname.split("/").pop().toLowerCase();

  const navLinks = [
    { key: "nav.home",        href: "Home.html",          id: "Home.html" },
    { key: "nav.products",    href: "productos.html",     id: "productos.html" },
    { key: "nav.story",       href: "historia.html",      id: "historia.html" },
    { key: "nav.locator",     href: "localizador.html",    id: "localizador.html" },
    { key: "nav.advice",      href: "expertadvice.html",  id: "expertadvice.html" },
    { key: "nav.contact",     href: "contacto.html",      id: "contacto.html" },
  ];

  const navHTML = navLinks.map(l => `
    <a href="${l.href}"
       data-i18n="${l.key}"
       class="${currentPage === l.id || currentPage === l.href ? 'active' : ''}">
      ${l.key}
    </a>
  `).join("");

  const header = `
  <!-- ════════════════════════════════════════
       HEADER COMPARTIDO
       ════════════════════════════════════════ -->
  <header class="site-header" id="siteHeader">

    <!-- BARRA SUPERIOR -->
    <div class="topbar">
      <div class="topbar-left">
        <!-- Selector de idioma -->
        <button class="lang-toggle" aria-label="Cambiar idioma" title="Switch language">🌐 EN</button>
        <a href="localizador.html" class="top-link" data-i18n="topbar.storelocator">Farmacias</a>
        <a href="contacto.html" class="top-link" data-i18n="topbar.service">Atención al cliente</a>
        <a href="expertadvice.html" class="top-link" data-i18n="topbar.professionals">Profesionales</a>
      </div>

      <!--
        ════════════════════════════════════════
        LOGO PRINCIPAL
        ════════════════════════════════════════
        IMAGEN: img/logo.png
        → Logo oficial de La Roche-Posay / Kerium
        → El logo enlaza a la página de inicio (Home.html)
        ════════════════════════════════════════
      -->
      <a href="Home.html" class="brand-logo" aria-label="La Roche-Posay Kerium – Ir a inicio">
        <img src="img/logo.png" alt="La Roche-Posay Kerium" />
      </a>

      <div class="topbar-right">
        <!-- Instagram de la extensión Kerium -->
        <a href="https://www.instagram.com/kerium_do?igsh=bGgyM2JpbWx3YXpn&utm_source=qr" target="_blank" rel="noopener"
           class="ig-link top-link" aria-label="Instagram de Kerium República Dominicana">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
            <circle cx="12" cy="12" r="4"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
          </svg>
          @kerium_do
        </a>
        <a href="contacto.html" class="top-link" data-i18n="topbar.email">Suscripción email</a>
        <button type="button" class="top-link action-link" id="accountBtn" data-i18n="nav.account">Mi Cuenta</button>
        <button type="button" class="top-link action-link" id="cartBtn">
          <span data-i18n="nav.cart">Mi Carrito</span>
          (<span class="cart-count">0</span>)
          <svg style="width:16px;height:16px;vertical-align:middle;margin-left:4px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        </button>
      </div>

      <button class="menu-toggle" id="menuToggle" aria-label="Abrir menú">☰</button>
    </div>

    <!-- NAVEGACIÓN PRINCIPAL -->
    <nav class="main-nav" id="mainNav">
      ${navHTML}
      <button type="button" class="search-pill" id="searchBtn">
        <svg style="width:15px;height:15px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <span data-i18n="nav.search">Buscar</span>
      </button>
    </nav>

    <!-- BARRA DE ANUNCIO -->
    <div class="announcement">
      <p data-i18n="announcement">Nueva línea capilar Kerium · Ciencia dermatológica para tu cabello</p>
      <a href="productos.html" data-i18n="announcement.cta">Descubrir la línea</a>
    </div>
  </header>

  <!-- ════════════════════════════════════════
       PANEL LATERAL: MI CUENTA
       ════════════════════════════════════════ -->
  <div class="overlay" id="overlay"></div>

  <aside class="side-panel account-panel" id="accountPanel" aria-hidden="true">
    <div class="panel-header">
      <h2 data-i18n="panel.account.title">Mi Cuenta</h2>
      <button type="button" class="panel-close" id="closeAccountBtn" aria-label="Cerrar">✕</button>
    </div>
    <p class="panel-text" data-i18n="panel.account.desc">
      Accede a tu historial de pedidos y detalles personales.
    </p>

    <!-- Tabs Login / Registro -->
    <div class="tab-row">
      <button class="tab-btn active" id="tabLogin">
        <span data-i18n="panel.account.signin">Iniciar sesión</span>
      </button>
      <button class="tab-btn" id="tabRegister">Registrarse</button>
    </div>

    <!-- Login -->
    <form class="panel-form" id="accountForm">
      <input type="email" id="accountEmail"
             data-i18n-ph="panel.account.email"
             placeholder="Correo electrónico" required />
      <input type="password" id="accountPassword"
             data-i18n-ph="panel.account.password"
             placeholder="Contraseña" required />
      <button type="submit" class="btn-primary btn-full" data-i18n="panel.account.signin">
        Iniciar sesión
      </button>
      <p class="form-status" id="accountStatus"></p>
    </form>

    <!-- Registro (oculto por defecto) -->
    <form class="panel-form" id="registerForm" style="display:none">
      <input type="text"  placeholder="Nombre completo" required />
      <input type="email" placeholder="Correo electrónico" required />
      <input type="password" placeholder="Contraseña" required />
      <input type="password" placeholder="Repetir contraseña" required />
      <button type="submit" class="btn-primary btn-full">Crear cuenta</button>
      <p class="form-status" id="registerStatus"></p>
    </form>

    <div class="account-links">
      <a href="cuenta.html" data-i18n="panel.account.orders">Historial de pedidos</a>
      <a href="cuenta.html#addresses" data-i18n="panel.account.addresses">Mis direcciones</a>
      <a href="cuenta.html#wishlist" data-i18n="panel.account.wishlist">Mi lista de deseos</a>
    </div>
  </aside>

  <!-- ════════════════════════════════════════
       PANEL LATERAL: CARRITO
       ════════════════════════════════════════ -->
  <aside class="side-panel cart-panel" id="cartPanel" aria-hidden="true">
    <div class="panel-header">
      <h2 data-i18n="panel.cart.title">Mi Carrito</h2>
      <button type="button" class="panel-close" id="closeCartBtn" aria-label="Cerrar">✕</button>
    </div>

    <div class="cart-items-panel" id="cartItemsPanel">
      <p class="cart-empty" data-i18n="panel.cart.empty">Tu carrito está vacío.</p>
    </div>

    <div class="panel-footer">
      <a href="carrito.html" class="btn-primary btn-full go-cart-link" data-i18n="panel.cart.view">
        Ver carrito completo
      </a>
    </div>
  </aside>`;

  const footer = `
  <!-- ════════════════════════════════════════
       FOOTER COMPARTIDO
       ════════════════════════════════════════ -->
  <footer class="footer">
    <div class="footer-grid">
      <div class="footer-logo">
        <!--
          IMAGEN: img/logo.png
          → Logo oficial de La Roche-Posay / Kerium para el footer
        -->
        <a href="Home.html"><img src="img/logo.png" alt="La Roche-Posay Kerium" /></a>
        <p>Cuidado capilar con respaldo dermatológico.</p>
      </div>
      <div class="footer-col">
        <h4>Productos</h4>
        <ul>
          <li><a href="productos.html">Champú</a></li>
          <li><a href="productos.html">Acondicionador</a></li>
          <li><a href="productos.html">Mascarilla</a></li>
          <li><a href="productos.html">Sérum</a></li>
          <li><a href="localizador.html">Dónde comprar</a></li>
          <li><a href="ofertas.html">Ofertas</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>La Marca</h4>
        <ul>
          <li><a href="historia.html">Nuestra Historia</a></li>
          <li><a href="expertadvice.html">Expert Advice</a></li>
          <li><a href="contacto.html">Contacto</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Mi Cuenta</h4>
        <ul>
          <li><a href="cuenta.html">Iniciar sesión</a></li>
          <li><a href="cuenta.html">Registrarse</a></li>
          <li><a href="carrito.html">Mi Carrito</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Síguenos</h4>
        <ul>
          <li>
            <a href="https://www.instagram.com/kerium_do?igsh=bGgyM2JpbWx3YXpn&utm_source=qr" target="_blank" rel="noopener" class="ig-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <circle cx="12" cy="12" r="4"/>
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
              </svg>
              @kerium_do
            </a>
          </li>
          <li><a href="localizador.html">Puntos de venta</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span data-i18n="footer.rights">© 2026 La Roche-Posay Kerium · Proyecto conceptual</span>
      <div class="footer-social">
        <!-- Instagram -->
        <a href="https://www.instagram.com/kerium_do?igsh=bGgyM2JpbWx3YXpn&utm_source=qr" target="_blank" rel="noopener" aria-label="Instagram Kerium República Dominicana">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
            <circle cx="12" cy="12" r="4"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
          </svg>
        </a>
      </div>
    </div>
  </footer>`;

  /* Inyección */
  const body = document.body;
  body.insertAdjacentHTML("afterbegin", header);
  body.insertAdjacentHTML("beforeend", footer);

  /* Tab Login / Registro */
  const tabLogin    = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const formLogin   = document.getElementById("accountForm");
  const formReg     = document.getElementById("registerForm");
  const regStatus   = document.getElementById("registerStatus");

  if (tabLogin && tabRegister) {
    tabLogin.addEventListener("click", () => {
      tabLogin.classList.add("active"); tabRegister.classList.remove("active");
      formLogin.style.display = ""; formReg.style.display = "none";
    });
    tabRegister.addEventListener("click", () => {
      tabRegister.classList.add("active"); tabLogin.classList.remove("active");
      formLogin.style.display = "none"; formReg.style.display = "";
    });
  }

  if (formReg && regStatus) {
    formReg.addEventListener("submit", e => {
      e.preventDefault();
      regStatus.textContent = currentLang === "es"
        ? "✓ Cuenta creada correctamente. Ya puedes iniciar sesión."
        : "✓ Account created. You can now sign in.";
    });
  }
})();
