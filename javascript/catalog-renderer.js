/* catalog-renderer.js
   Utilidades reutilizables para pintar catalogos desde JSON.
   No inicializa nada por si solo: cada pagina decide que dataset cargar. */
(function () {
  "use strict";

  const DEFAULT_SECTION_ID = "catalogo";
  const DEFAULT_CATEGORY_LABELS = { all: "Todos", uncategorized: "Sin categoría" };
  const DEFAULT_COLORS = {
    from: "#eef8ff",
    to: "#d9eefb",
    cap: "#17a3e6"
  };

  function asText(value) {
    if (value === null || value === undefined) return "";
    return String(value).trim();
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function titleFromSlug(slug) {
    return asText(slug)
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  function normalizeClaim(claim) {
    if (typeof claim === "string") return asText(claim);
    if (claim && typeof claim === "object") {
      return asText(claim.text || claim.title || claim.label);
    }
    return "";
  }

  function normalizeProduct(product) {
    const source = product && typeof product === "object" ? product : {};
    const category = asText(source.category) || "uncategorized";
    const name = asText(source.name) || "Producto sin nombre";
    const colors = source.colors && typeof source.colors === "object" ? source.colors : {};

    return {
      ...source,
      name,
      category,
      family: asText(source.family) || titleFromSlug(category),
      description: asText(source.description),
      claims: asArray(source.claims).map(normalizeClaim).filter(Boolean),
      image: asText(source.image),
      alt: asText(source.alt) || name,
      badge: asText(source.badge),
      brand: asText(source.brand),
      brandFamily: asText(source.brandFamily) || asText(source.family),
      productType: asText(source.productType),
      price: Number(source.price) || 0,
      currency: asText(source.currency) || "RD$",
      priceLabel: asText(source.priceLabel),
      presentation: asText(source.presentation),
      content: asText(source.content),
      section: asText(source.section) || DEFAULT_SECTION_ID,
      colors: {
        from: asText(colors.from) || DEFAULT_COLORS.from,
        to: asText(colors.to) || DEFAULT_COLORS.to,
        cap: asText(colors.cap) || DEFAULT_COLORS.cap
      }
    };
  }

  function normalizeSection(section) {
    const source = section && typeof section === "object" ? section : {};
    const id = asText(source.id);
    if (!id) return null;

    return {
      id,
      title: asText(source.title) || titleFromSlug(id),
      description: asText(source.description)
    };
  }

  function normalizeCatalog(rawCatalog) {
    const isArrayCatalog = Array.isArray(rawCatalog);
    const source = rawCatalog && typeof rawCatalog === "object" ? rawCatalog : {};
    const rawProducts = isArrayCatalog ? rawCatalog : asArray(source.products);
    const products = rawProducts.map(normalizeProduct);

    const sections = asArray(source.sections).map(normalizeSection).filter(Boolean);
    const sectionIds = new Set(sections.map(section => section.id));

    products.forEach(product => {
      if (!sectionIds.has(product.section)) {
        sections.push({
          id: product.section,
          title: product.section === DEFAULT_SECTION_ID ? "Productos" : titleFromSlug(product.section),
          description: ""
        });
        sectionIds.add(product.section);
      }
    });

    if (!sections.length) {
      sections.push({ id: DEFAULT_SECTION_ID, title: "Productos", description: "" });
    }

    return {
      meta: source._meta || {},
      products,
      sections,
      categoryLabels: {
        ...DEFAULT_CATEGORY_LABELS,
        ...(source.categoryLabels || {})
      }
    };
  }

  async function loadCatalog(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      throw new Error(`No se pudo cargar ${url}: ${response.status} ${response.statusText}`);
    }

    return normalizeCatalog(await response.json());
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function createProductCard(product) {
    const card = createElement("article", "prod-card fade-in");
    card.dataset.category = product.category;
    card.dataset.section = product.section;
    card.dataset.name = product.name;
    card.dataset.family = product.family;

    const imageWrap = createElement("div", "prod-img-wrap");
    imageWrap.style.setProperty("--c1", product.colors.from);
    imageWrap.style.setProperty("--c2", product.colors.to);
    imageWrap.style.setProperty("--cap", product.colors.cap);

    if (product.image) {
      const image = createElement("img", "prod-img");
      image.src = product.image;
      image.alt = product.alt;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        image.remove();
        card.classList.add("image-missing");
      });
      imageWrap.appendChild(image);
    } else {
      card.classList.add("image-missing");
    }

    if (product.badge) {
      imageWrap.appendChild(createElement("span", "badge-pop", product.badge));
    }

    const body = createElement("div", "prod-body");
    body.appendChild(createElement("span", "prod-family", product.family));
    body.appendChild(createElement("h3", "", product.name));

    const metaItems = [product.productType, product.presentation, product.content].filter(Boolean);
    if (metaItems.length) {
      body.appendChild(createElement("p", "prod-meta", metaItems.join(" · ")));
    }

    if (product.description) {
      body.appendChild(createElement("p", "", product.description));
    }

    if (product.claims.length) {
      const claims = createElement("ul", "prod-claims");
      product.claims.forEach(claim => {
        claims.appendChild(createElement("li", "", claim));
      });
      body.appendChild(claims);
    }

    if (product.price) {
      const price = product.priceLabel || `${product.currency} ${product.price.toLocaleString("es-DO")}`;
      body.appendChild(createElement("div", "prod-price", price));
    }

    const button = createElement("button", "btn-primary add-cart-btn", "Añadir al carrito");
    button.type = "button";
    button.dataset.product = product.name;
    if (product.price) button.dataset.price = String(product.price);
    button.dataset.i18n = "add.cart";
    body.appendChild(button);

    card.appendChild(imageWrap);
    card.appendChild(body);

    return card;
  }

  function renderMessage(container, type, title, message) {
    if (!container) return;

    const box = createElement("div", `catalog-message catalog-message-${type || "info"}`);
    box.appendChild(createElement("h3", "", title || "Catálogo"));
    if (message) box.appendChild(createElement("p", "", message));

    container.replaceChildren(box);
  }

  function renderSections(container, products, sections, options) {
    if (!container) return;

    const config = {
      emptyTitle: "No hay productos para mostrar",
      emptyMessage: "Ajusta los filtros o revisa el archivo JSON del catálogo.",
      ...options
    };

    container.replaceChildren();

    if (!products.length) {
      renderMessage(container, "empty", config.emptyTitle, config.emptyMessage);
      return;
    }

    const fragment = document.createDocumentFragment();

    sections.forEach(section => {
      const sectionProducts = products.filter(product => product.section === section.id);
      if (!sectionProducts.length) return;

      const group = createElement("section", "product-section");
      group.id = section.id;
      group.dataset.section = section.id;

      const header = createElement("div", "product-section-header");
      header.appendChild(createElement("span", "section-tag", `${sectionProducts.length} productos`));
      header.appendChild(createElement("h2", "section-h2", section.title));

      if (section.description) {
        header.appendChild(createElement("p", "", section.description));
      }

      const grid = createElement("div", "product-grid");
      sectionProducts.forEach(product => {
        grid.appendChild(createProductCard(product));
      });

      group.appendChild(header);
      group.appendChild(grid);
      fragment.appendChild(group);
    });

    container.appendChild(fragment);
  }

  function orderedCategories(products, categoryLabels) {
    const seen = new Set(products.map(product => product.category).filter(Boolean));
    const labelOrder = Object.keys(categoryLabels || {}).filter(category => {
      return category !== "all" && seen.has(category);
    });

    const rest = [...seen]
      .filter(category => !labelOrder.includes(category))
      .sort((a, b) => titleFromSlug(a).localeCompare(titleFromSlug(b), "es"));

    return ["all", ...labelOrder, ...rest];
  }

  function buildCategoryFilters(filterRow, products, categoryLabels, activeCategory, onFilterChange) {
    if (!filterRow) return;

    const labels = { ...DEFAULT_CATEGORY_LABELS, ...(categoryLabels || {}) };
    const categories = orderedCategories(products, labels);
    const active = categories.includes(activeCategory) ? activeCategory : "all";

    filterRow.replaceChildren();

    categories.forEach(category => {
      const button = createElement("button", "filter-btn", labels[category] || titleFromSlug(category));
      button.type = "button";
      button.dataset.filter = category;
      button.dataset.category = category;
      if (category === active) button.classList.add("active");

      button.addEventListener("click", () => {
        filterRow.querySelectorAll(".filter-btn").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        onFilterChange && onFilterChange(category);
      });

      filterRow.appendChild(button);
    });
  }

  function bindCartButtons(container) {
    if (!container || container.dataset.cartDelegationBound === "true") return;

    container.dataset.cartDelegationBound = "true";
    container.addEventListener("click", event => {
      const button = event.target.closest(".add-cart-btn");
      if (!button || !container.contains(button)) return;

      const productName = asText(button.dataset.product);
      if (!productName) return;
      const productPrice = Number(button.dataset.price) || 0;

      if (typeof window.addToCart === "function") {
        window.addToCart(productName, productPrice);
      } else {
        console.warn("addToCart no está disponible en esta página.");
      }
    });
  }

  function applyReveal(container, selector) {
    if (!container) return;

    const elements = container.querySelectorAll(selector || ".fade-in");
    if (!("IntersectionObserver" in window)) {
      elements.forEach(element => element.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(element => observer.observe(element));
  }

  window.KeriumCatalog = {
    normalizeCatalog,
    loadCatalog,
    renderMessage,
    renderSections,
    buildCategoryFilters,
    bindCartButtons,
    applyReveal,
    titleFromSlug
  };
})();
