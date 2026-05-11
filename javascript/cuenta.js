/* cuenta.js — lógica completa de Mi Cuenta */

/* ─── Helpers de persistencia ──────────────
   Todos los datos se guardan en localStorage
   con el prefijo "krAcc_"
   ─────────────────────────────────────────── */
const DB = {
  get:  k => { try { return JSON.parse(localStorage.getItem("krAcc_" + k)); } catch { return null; } },
  set:  (k, v) => localStorage.setItem("krAcc_" + k, JSON.stringify(v)),
  del:  k => localStorage.removeItem("krAcc_" + k),
  /* Usuarios registrados (array) */
  getUsers:   () => DB.get("users")   || [],
  saveUsers:  u  => DB.set("users", u),
  /* Sesión activa */
  getSession: () => DB.get("session") || null,
  saveSession: s => DB.set("session", s),
  clearSession: () => DB.del("session"),
  /* Datos del usuario activo */
  getUserData: email => {
    const u = DB.getUsers().find(x => x.email === email);
    return u || null;
  },
  updateUser: updated => {
    const users = DB.getUsers().map(u => u.email === updated.email ? updated : u);
    DB.saveUsers(users);
  }
};

const PRODUCTS_CATALOG = [
  "Kerium Suavidad Extrema",
  "Kerium B5 Baume",
  "Kerium Lipid-Repair",
  "Kerium Niacin-Barrier"
];

document.addEventListener("DOMContentLoaded", () => {

  /* ─── REFS ────────────────────────────── */
  const authSection      = document.getElementById("authSection");
  const dashboardSection = document.getElementById("dashboardSection");

  /* Auth forms */
  const signInForm  = document.getElementById("signInForm");
  const signUpForm  = document.getElementById("signUpForm");
  const forgotForm  = document.getElementById("forgotForm");
  const tabSignIn   = document.getElementById("tabSignIn");
  const tabSignUp   = document.getElementById("tabSignUp");
  const toSignUp    = document.getElementById("toSignUp");
  const toSignIn    = document.getElementById("toSignIn");
  const forgotBtn   = document.getElementById("forgotBtn");
  const backToLogin = document.getElementById("backToLogin");

  /* Dashboard */
  const logoutBtn   = document.getElementById("logoutBtn");
  const sidebarBtns = document.querySelectorAll(".sidebar-btn");

  /* ─── MOSTRAR AUTH / DASHBOARD ─────────── */
  function showDashboard(userData) {
    authSection.style.display      = "none";
    dashboardSection.style.display = "grid";

    /* Nombre e iniciales */
    const first  = userData.firstName || "";
    const email  = userData.email || "";
    const initial= first ? first[0].toUpperCase() : (email[0]||"U").toUpperCase();

    document.getElementById("userInitial").textContent      = initial;
    document.getElementById("userName").textContent         = first || email.split("@")[0];
    document.getElementById("userEmailDisplay").textContent = email;
    document.getElementById("welcomeMsg").textContent       = `Bienvenid@, ${first || email.split("@")[0]}`;

    /* Rellenar ajustes */
    const stFirst = document.getElementById("stFirst");
    const stLast  = document.getElementById("stLast");
    const stEmail = document.getElementById("stEmail");
    if (stFirst) stFirst.value = userData.firstName  || "";
    if (stLast)  stLast.value  = userData.lastName   || "";
    if (stEmail) stEmail.value = userData.email       || "";

    /* Contadores resumen */
    updateCounters(userData);
    renderOrders(userData);
    renderAddresses(userData);
    renderWishlist(userData);
    renderWishlistAdd(userData);
  }

  function showAuth() {
    dashboardSection.style.display = "none";
    authSection.style.display      = "grid";
  }

  /* ─── ARRANQUE ──────────────────────────── */
  const session = DB.getSession();
  if (session) {
    const userData = DB.getUserData(session.email);
    if (userData) { showDashboard(userData); }
    else          { showAuth(); }
  } else {
    showAuth();
    /* Anclar a #addresses o #wishlist */
    if (window.location.hash === "#addresses") activateTab("addresses");
    if (window.location.hash === "#wishlist")  activateTab("wishlist");
  }

  /* ─── TABS AUTH ─────────────────────────── */
  function switchAuthTab(show, hide1, hide2, tabActive, tabInactive) {
    show.style.display   = "";
    hide1.style.display  = "none";
    if (hide2) hide2.style.display = "none";
    tabActive.classList.add("active");
    tabInactive.classList.remove("active");
  }

  tabSignIn?.addEventListener("click", () =>
    switchAuthTab(signInForm, signUpForm, forgotForm, tabSignIn, tabSignUp));
  tabSignUp?.addEventListener("click", () =>
    switchAuthTab(signUpForm, signInForm, forgotForm, tabSignUp, tabSignIn));
  toSignUp?.addEventListener("click", () =>
    switchAuthTab(signUpForm, signInForm, forgotForm, tabSignUp, tabSignIn));
  toSignIn?.addEventListener("click", () =>
    switchAuthTab(signInForm, signUpForm, forgotForm, tabSignIn, tabSignUp));
  forgotBtn?.addEventListener("click", () => {
    signInForm.style.display = "none";
    forgotForm.style.display = "";
    tabSignIn.classList.remove("active");
  });
  backToLogin?.addEventListener("click", () => {
    forgotForm.style.display = "none";
    signInForm.style.display = "";
    tabSignIn.classList.add("active");
  });

  /* ─── TOGGLE CONTRASEÑA ──────────────── */
  document.querySelectorAll(".toggle-pass").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === "password" ? "text" : "password";
      btn.textContent = target.type === "password" ? "👁" : "🙈";
    });
  });

  /* ─── FORTALEZA CONTRASEÑA ─────────────── */
  const suPass   = document.getElementById("suPass");
  const passBar  = document.querySelector(".pass-bar");
  const passLabel= document.getElementById("passLabel");
  suPass?.addEventListener("input", () => {
    const v = suPass.value;
    let strength = 0;
    if (v.length >= 8)  strength++;
    if (/[A-Z]/.test(v)) strength++;
    if (/[0-9]/.test(v)) strength++;
    if (/[^A-Za-z0-9]/.test(v)) strength++;
    const labels  = ["","Débil","Regular","Buena","Fuerte"];
    const colors  = ["","#d11a2a","#e6a020","#2d9e4a","#0b73af"];
    const widths  = ["0%","25%","50%","75%","100%"];
    if (passBar)  { passBar.style.width = widths[strength]; passBar.style.background = colors[strength]; }
    if (passLabel) passLabel.textContent = labels[strength] || "";
  });

  /* ─── SIGN IN ───────────────────────────── */
  signInForm?.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("siEmail").value.trim().toLowerCase();
    const pass  = document.getElementById("siPass").value;
    const status= document.getElementById("siStatus");

    const users = DB.getUsers();
    const user  = users.find(u => u.email === email && u.password === pass);

    if (!user) {
      if (status) status.textContent = "Email o contraseña incorrectos.";
      return;
    }
    DB.saveSession({ email });
    showDashboard(user);
  });

  /* ─── SIGN UP ───────────────────────────── */
  signUpForm?.addEventListener("submit", e => {
    e.preventDefault();
    const first  = document.getElementById("suFirst").value.trim();
    const last   = document.getElementById("suLast").value.trim();
    const email  = document.getElementById("suEmail").value.trim().toLowerCase();
    const pass   = document.getElementById("suPass").value;
    const pass2  = document.getElementById("suPass2").value;
    const privacy= document.getElementById("suPrivacy").checked;
    const nl     = document.getElementById("suNewsletter").checked;
    const status = document.getElementById("suStatus");

    if (!privacy) { if(status) status.textContent="Acepta la política de privacidad."; return; }
    if (pass !== pass2) { if(status) status.textContent="Las contraseñas no coinciden."; return; }
    if (pass.length < 8) { if(status) status.textContent="La contraseña debe tener mín. 8 caracteres."; return; }

    const users = DB.getUsers();
    if (users.some(u => u.email === email)) {
      if(status) status.textContent="Ya existe una cuenta con ese email."; return;
    }

    const newUser = {
      email, firstName:first, lastName:last, password:pass,
      newsletter:nl, orders:[], addresses:[], wishlist:[]
    };
    users.push(newUser);
    DB.saveUsers(users);
    DB.saveSession({ email });
    if (nl) localStorage.setItem("krNewsletter", email);
    showDashboard(newUser);
  });

  /* ─── RECUPERAR CONTRASEÑA ─────────────── */
  document.getElementById("forgotForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const email  = document.getElementById("forgotEmail").value.trim();
    const status = document.getElementById("forgotStatus");
    if (status) {
      status.textContent = `✓ Si el email "${email}" existe, recibirás el enlace en breve.`;
      status.style.color = "var(--accent)";
    }
    document.getElementById("forgotForm").reset();
  });

  /* ─── LOGOUT ────────────────────────────── */
  logoutBtn?.addEventListener("click", () => {
    DB.clearSession();
    localStorage.removeItem("krUser");
    showAuth();
  });

  /* ─── TABS DASHBOARD ────────────────────── */
  function activateTab(tabId) {
    document.querySelectorAll(".dash-tab").forEach(t => t.style.display = "none");
    sidebarBtns.forEach(b => b.classList.remove("active"));
    const target = document.getElementById("tab-" + tabId);
    if (target) target.style.display = "";
    const activeBtn = document.querySelector(`.sidebar-btn[data-tab="${tabId}"]`);
    if (activeBtn) activeBtn.classList.add("active");
  }

  sidebarBtns.forEach(btn => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  /* Anclas de URL */
  document.getElementById("addressesNavBtn")?.addEventListener("click", () => activateTab("addresses"));
  document.getElementById("wishlistNavBtn")?.addEventListener("click",  () => activateTab("wishlist"));

  /* ─── RENDER CONTADORES ─────────────────── */
  function updateCounters(userData) {
    const orders    = userData.orders    || [];
    const wishlist  = userData.wishlist  || [];
    const addresses = userData.addresses || [];
    const oEl = document.querySelector("#overviewOrders .overview-num");
    const wEl = document.querySelector("#overviewWishlist .overview-num");
    const aEl = document.querySelector("#overviewAddresses .overview-num");
    if (oEl) oEl.textContent = orders.length;
    if (wEl) wEl.textContent = wishlist.length;
    if (aEl) aEl.textContent = addresses.length;
  }

  /* ─── RENDER PEDIDOS ────────────────────── */
  function renderOrders(userData) {
    const list   = document.getElementById("ordersList");
    const orders = userData.orders || [];
    if (!list) return;
    if (orders.length === 0) {
      list.innerHTML = `<p class="order-empty">Aún no has realizado ningún pedido.
        <a href="productos.html" style="color:var(--accent);font-weight:700">Explorar productos →</a></p>`;
      return;
    }
    list.innerHTML = orders.map(o => `
      <div class="order-item">
        <div class="order-meta">
          <strong>Pedido #${o.id}</strong>
          <span>${o.date} · ${o.items.join(", ")}</span>
        </div>
        <span class="order-status">${o.status}</span>
      </div>
    `).join("");
  }

  /* ─── RENDER DIRECCIONES ────────────────── */
  function renderAddresses(userData) {
    const grid  = document.getElementById("addressesGrid");
    const addrs = userData.addresses || [];
    if (!grid) return;
    if (addrs.length === 0) {
      grid.innerHTML = `<p class="addr-empty">No tienes direcciones guardadas.</p>`;
      return;
    }
    grid.innerHTML = addrs.map((a, i) => `
      <div class="address-card">
        <strong>${a.name}</strong>
        ${a.street}<br>${a.zip} ${a.city}<br>${a.country}
        ${a.phone ? `<br><small>${a.phone}</small>` : ""}
        <button class="address-del" data-index="${i}">Eliminar</button>
      </div>
    `).join("");

    grid.querySelectorAll(".address-del").forEach(btn => {
      btn.addEventListener("click", () => {
        const email = DB.getSession()?.email;
        if (!email) return;
        const u = DB.getUserData(email);
        u.addresses.splice(Number(btn.dataset.index), 1);
        DB.updateUser(u);
        renderAddresses(u);
        updateCounters(u);
      });
    });
  }

  /* ─── FORM DIRECCIÓN ────────────────────── */
  document.getElementById("addAddressBtn")?.addEventListener("click", () => {
    document.getElementById("addressForm").style.display = "";
  });
  document.getElementById("cancelAddr")?.addEventListener("click", () => {
    document.getElementById("addressForm").style.display = "none";
    document.getElementById("addressForm").reset();
  });
  document.getElementById("addressForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const email = DB.getSession()?.email; if (!email) return;
    const u = DB.getUserData(email);
    u.addresses = u.addresses || [];
    u.addresses.push({
      name:    document.getElementById("addrName").value.trim(),
      phone:   document.getElementById("addrPhone").value.trim(),
      street:  document.getElementById("addrStreet").value.trim(),
      city:    document.getElementById("addrCity").value.trim(),
      zip:     document.getElementById("addrZip").value.trim(),
      country: document.getElementById("addrCountry").value
    });
    DB.updateUser(u);
    document.getElementById("addressForm").reset();
    document.getElementById("addressForm").style.display = "none";
    renderAddresses(u);
    updateCounters(u);
    showToast("Dirección guardada correctamente.");
  });

  /* ─── RENDER WISHLIST ───────────────────── */
  function renderWishlist(userData) {
    const grid = document.getElementById("wishlistGrid");
    const wl   = userData.wishlist || [];
    if (!grid) return;
    if (wl.length === 0) {
      grid.innerHTML = `<p class="wl-empty">Tu lista de deseos está vacía.</p>`;
      return;
    }
    grid.innerHTML = wl.map((name, i) => `
      <div class="wishlist-item">
        <div class="wishlist-thumb">
          <img src="${productImagePath(name)}"
               alt="${name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8px;z-index:2" />
        </div>
        <div class="wishlist-body">
          <p>${name}</p>
          <button class="btn-primary add-cart-btn" type="button"
                  data-product="${name}" style="font-size:.78rem;min-height:32px">
            Añadir al carrito
          </button>
          <br>
          <button class="wl-del" data-wl-index="${i}">Quitar de la lista</button>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll(".wl-del").forEach(btn => {
      btn.addEventListener("click", () => {
        const email = DB.getSession()?.email; if (!email) return;
        const u = DB.getUserData(email);
        u.wishlist.splice(Number(btn.dataset.wlIndex), 1);
        DB.updateUser(u);
        renderWishlist(u);
        renderWishlistAdd(u);
        updateCounters(u);
      });
    });

    /* Activar botones añadir al carrito */
    grid.querySelectorAll(".add-cart-btn").forEach(b => {
      b.addEventListener("click", () => addToCart(b.dataset.product));
    });
  }

  function renderWishlistAdd(userData) {
    const grid = document.getElementById("wishlistAddGrid");
    const wl   = userData.wishlist || [];
    if (!grid) return;
    const available = PRODUCTS_CATALOG.filter(p => !wl.includes(p));
    if (available.length === 0) {
      grid.innerHTML = `<p style="color:var(--muted);font-size:.88rem">Ya tienes todos los productos en tu lista.</p>`;
      return;
    }
    grid.innerHTML = available.map(p => `
      <button class="wl-add-chip" data-product="${p}">${p}</button>
    `).join("");

    grid.querySelectorAll(".wl-add-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        const email = DB.getSession()?.email; if (!email) return;
        const u = DB.getUserData(email);
        u.wishlist = u.wishlist || [];
        if (!u.wishlist.includes(btn.dataset.product)) {
          u.wishlist.push(btn.dataset.product);
          DB.updateUser(u);
          renderWishlist(u);
          renderWishlistAdd(u);
          updateCounters(u);
          showToast(`"${btn.dataset.product}" añadido a la lista de deseos.`);
        }
      });
    });
  }

  /* ─── CONFIGURACIÓN ─────────────────────── */
  document.getElementById("settingsForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const email = DB.getSession()?.email; if (!email) return;
    const u = DB.getUserData(email);
    u.firstName  = document.getElementById("stFirst")?.value.trim() || u.firstName;
    u.lastName   = document.getElementById("stLast")?.value.trim()  || u.lastName;
    const newPass = document.getElementById("stNewPass")?.value;
    if (newPass && newPass.length >= 8) u.password = newPass;
    u.newsletter = document.getElementById("stNewsletter")?.checked;
    DB.updateUser(u);
    const status = document.getElementById("settingsStatus");
    if (status) { status.textContent = "✓ Cambios guardados."; status.style.color="var(--accent)"; }
    /* Actualizar UI */
    document.getElementById("userName").textContent = u.firstName || email.split("@")[0];
    document.getElementById("userInitial").textContent = (u.firstName||email)[0].toUpperCase();
    showToast("Configuración guardada.");
  });

  /* ─── ELIMINAR CUENTA ───────────────────── */
  document.getElementById("deleteAccountBtn")?.addEventListener("click", () => {
    if (!confirm("¿Estás seguro de que deseas eliminar tu cuenta? Esta acción no se puede deshacer.")) return;
    const session = DB.getSession();
    if (!session) return;
    const users = DB.getUsers().filter(u => u.email !== session.email);
    DB.saveUsers(users);
    DB.clearSession();
    showAuth();
    showToast("Cuenta eliminada correctamente.");
  });

  /* ─── RELLENAR PEDIDOS DE PRUEBA (si el carrito tiene datos) ─ */
  (function seedOrders() {
    const session = DB.getSession();
    if (!session) return;
    const u = DB.getUserData(session.email);
    if (!u || u.orders.length > 0) return;
    /* Añadir pedido de muestra si el usuario confirmó algo en carrito */
    const lastOrder = localStorage.getItem("krLastOrder");
    if (lastOrder) {
      const o = JSON.parse(lastOrder);
      u.orders.push({ id:"KR-0001", date:new Date().toLocaleDateString("es-ES"), items:[o], status:"Enviado" });
      DB.updateUser(u);
      renderOrders(u);
      updateCounters(u);
    }
  })();
});
