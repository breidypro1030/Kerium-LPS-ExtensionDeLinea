/* localizador.js */

(function initStoreLocator() {
  const page = document.querySelector("[data-locator-page]");
  if (!page) return;

  const map = document.getElementById("locatorMap");
  const form = document.getElementById("locatorForm");
  const input = document.getElementById("locationInput");
  const status = document.getElementById("locatorStatus");
  const geoBtn = document.getElementById("geoBtn");
  const openMapsLink = document.getElementById("openMapsLink");
  const filterButtons = Array.from(document.querySelectorAll(".locator-filter"));
  const quickButtons = Array.from(document.querySelectorAll(".quick-search"));
  const storeCards = Array.from(document.querySelectorAll("[data-store-card]"));

  const channels = {
    all: {
      query: "Farmacias Los Hidalgos Farma Xtra Medicar Instituto Dermatológico Dominicano The Beauty Lab Aliss Dominicana Medlaser",
      label: "puntos de venta autorizados"
    },
    farmacias: {
      query: "Farmacias Los Hidalgos Farma Xtra Medicar",
      label: "farmacias autorizadas"
    },
    clinicas: {
      query: "Instituto Dermatológico Dominicano clínicas dermatológicas piel cabello",
      label: "clínicas dermatológicas"
    },
    tiendas: {
      query: "The Beauty Lab Aliss Dominicana Medlaser",
      label: "tiendas especializadas"
    }
  };

  const state = {
    chain: "all",
    locationText: "República Dominicana",
    coords: null
  };

  function buildQuery() {
    const channel = channels[state.chain] || channels.all;
    if (state.coords) {
      return `${channel.query} cerca de ${state.coords.lat},${state.coords.lng}`;
    }

    const typed = String(state.locationText || "").trim() || "República Dominicana";
    const suffix = /rep[uú]blica dominicana/i.test(typed) ? "" : " República Dominicana";
    return `${channel.query} ${typed}${suffix}`.trim();
  }

  function updateCardVisibility() {
    storeCards.forEach(card => {
      const store = card.dataset.storeCard;
      card.classList.toggle("is-hidden", state.chain !== "all" && state.chain !== store);
    });
  }

  function updateFilterButtons() {
    filterButtons.forEach(button => {
      const active = button.dataset.chain === state.chain;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updateMap() {
    const query = buildQuery();
    const encoded = encodeURIComponent(query);

    if (map) {
      map.src = `https://www.google.com/maps?q=${encoded}&output=embed`;
    }

    if (openMapsLink) {
      openMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
    }

    if (status) {
      const place = state.coords ? "tu ubicación actual" : state.locationText;
      const channel = channels[state.chain] || channels.all;
      status.textContent = `Mostrando ${channel.label} cerca de ${place}.`;
    }

    updateCardVisibility();
    updateFilterButtons();
  }

  function setChain(chain) {
    state.chain = channels[chain] ? chain : "all";
    updateMap();
  }

  form?.addEventListener("submit", event => {
    event.preventDefault();
    state.coords = null;
    state.locationText = input?.value.trim() || "República Dominicana";
    updateMap();
  });

  geoBtn?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      if (status) status.textContent = "Tu navegador no permite usar geolocalización.";
      return;
    }

    geoBtn.classList.add("is-loading");
    geoBtn.textContent = "Ubicando...";

    navigator.geolocation.getCurrentPosition(
      position => {
        state.coords = {
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        };
        state.locationText = "tu ubicación actual";
        if (input) input.value = "";
        geoBtn.classList.remove("is-loading");
        geoBtn.textContent = "Usar mi ubicación";
        updateMap();
      },
      () => {
        geoBtn.classList.remove("is-loading");
        geoBtn.textContent = "Usar mi ubicación";
        if (status) {
          status.textContent = "No se pudo obtener tu ubicación. Escribe una ciudad o sector para buscar.";
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  });

  filterButtons.forEach(button => {
    button.addEventListener("click", () => setChain(button.dataset.chain));
  });

  quickButtons.forEach(button => {
    button.addEventListener("click", () => {
      setChain(button.dataset.chain);
      state.coords = null;
      const card = button.closest("[data-store-query]");
      state.locationText = card?.dataset.storeQuery || state.locationText;
      if (input) input.value = "";
      updateMap();
    });
  });

  updateMap();
})();
