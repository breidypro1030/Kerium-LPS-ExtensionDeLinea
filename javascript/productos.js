/* productos.js
   Inicializa la pagina productos.html usando data/productos.json. */
document.addEventListener("DOMContentLoaded", async () => {
  "use strict";

  const collection = document.getElementById("products");
  const filterRow = document.getElementById("filterRow");
  const catalog = window.KeriumCatalog;

  if (!collection || !catalog) return;

  const params = new URLSearchParams(window.location.search);
  const state = {
    category: "all",
    query: (params.get("q") || "").trim()
  };

  const status = ensureStatusElement(collection);
  let products = [];
  let sections = [];
  let categoryLabels = {};

  catalog.bindCartButtons(collection);
  catalog.renderMessage(collection, "loading", "Cargando productos", "Estamos preparando el catálogo.");

  try {
    const loadedCatalog = await catalog.loadCatalog("data/productos.json");
    products = loadedCatalog.products;
    sections = loadedCatalog.sections;
    categoryLabels = loadedCatalog.categoryLabels;
  } catch (error) {
    console.error("Error cargando productos:", error);
    if (filterRow) filterRow.replaceChildren();

    const isLocalFile = window.location.protocol === "file:";

    catalog.renderMessage(
      collection,
      "error",
      "No se pudo cargar el catálogo",
      isLocalFile
        ? "Estás abriendo productos.html como archivo local. Para que fetch() pueda leer data/productos.json, abre el sitio desde un servidor local o desde Netlify."
        : "Revisa que data/productos.json exista, sea JSON válido y esté publicado junto al sitio."
    );
    return;
  }

  catalog.buildCategoryFilters(filterRow, products, categoryLabels, state.category, category => {
    state.category = category;
    renderCurrentView();
  });

  renderCurrentView();

  function renderCurrentView() {
    const visibleProducts = products.filter(matchesCategory).filter(matchesSearch);

    catalog.renderSections(collection, visibleProducts, sections, {
      emptyTitle: "No encontramos productos",
      emptyMessage: "Prueba con otro filtro o cambia el texto de búsqueda."
    });

    catalog.applyReveal(collection);
    updateStatus(visibleProducts.length);
    applyCurrentLanguage();
  }

  function matchesCategory(product) {
    return state.category === "all" || product.category === state.category;
  }

  function matchesSearch(product) {
    if (!state.query) return true;

    const term = state.query.toLowerCase();
    const searchableText = [
      product.name,
      product.family,
      product.description
    ].join(" ").toLowerCase();

    return searchableText.includes(term);
  }

  function updateStatus(visibleCount) {
    const label = categoryLabels[state.category] || catalog.titleFromSlug(state.category);
    const hasFilter = state.category !== "all";
    const hasSearch = Boolean(state.query);

    if (!hasFilter && !hasSearch) {
      status.hidden = true;
      status.textContent = "";
      return;
    }

    const activeParts = [];
    if (hasSearch) activeParts.push(`Búsqueda: "${state.query}"`);
    if (hasFilter) activeParts.push(`Filtro: ${label}`);

    status.hidden = false;
    status.textContent = `${activeParts.join(" · ")} · ${visibleCount} de ${products.length} productos`;
  }

  function ensureStatusElement(anchor) {
    let element = document.getElementById("productResultsNotice");
    if (element) return element;

    element = document.createElement("p");
    element.id = "productResultsNotice";
    element.className = "catalog-status";
    element.hidden = true;
    anchor.insertAdjacentElement("beforebegin", element);
    return element;
  }

  function applyCurrentLanguage() {
    if (typeof window.applyLanguage === "function") {
      window.applyLanguage(localStorage.getItem("krLang") || "es");
    }
  }
});
