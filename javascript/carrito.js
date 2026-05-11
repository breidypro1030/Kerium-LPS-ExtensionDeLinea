/* carrito.js — lógica exclusiva de carrito.html */

document.addEventListener("DOMContentLoaded", () => {

  /* ── Referencias ── */
  const itemsPage      = document.getElementById("cartItemsPage");
  const emptyState     = document.getElementById("cartEmptyState");
  const cartActions    = document.getElementById("cartActions");
  const upsellSection  = document.getElementById("upsellSection");
  const clearCartBtn   = document.getElementById("clearCartBtn");
  const goToCheckout   = document.getElementById("goToCheckout");
  const backToCart     = document.getElementById("backToCart");
  const placeOrder     = document.getElementById("placeOrder");
  const cartCountBig   = document.getElementById("cartItemCountBig");
  const summaryItems   = document.getElementById("summaryItems");
  const summaryTotal   = document.getElementById("summaryTotal");

  const step1 = document.getElementById("step1");
  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");

  const deliveryDate = document.getElementById("deliveryDate");
  const cardFields   = document.getElementById("cardFields");
  const confirmMsg   = document.getElementById("confirmationMsg");

  /* ── Fijar fecha mínima (hoy + 2 días laborables) ── */
  if (deliveryDate) {
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);
    /* Saltar fines de semana */
    while (minDate.getDay() === 0 || minDate.getDay() === 6) minDate.setDate(minDate.getDate() + 1);
    deliveryDate.min = minDate.toISOString().split("T")[0];
    deliveryDate.value = minDate.toISOString().split("T")[0];
  }

  /* ── Método de pago: mostrar/ocultar campos tarjeta ── */
  document.querySelectorAll("input[name='payment']").forEach(radio => {
    radio.addEventListener("change", () => {
      if (cardFields) cardFields.style.display = radio.value === "card" ? "" : "none";
    });
  });

  /* ── Renderizar items en la página ── */
  function renderPage() {
    const cart = getCart();
    const n    = cart.length;
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

    if (cartCountBig)   cartCountBig.textContent = n;
    if (summaryItems)   summaryItems.textContent  = n;
    if (summaryTotal)   summaryTotal.textContent  = formatCurrency(total) || "RD$ 0";
    if (goToCheckout)   goToCheckout.disabled = n === 0;

    /* Eliminar filas anteriores (conservar empty-state) */
    document.querySelectorAll(".cart-item-row").forEach(r => r.remove());

    if (n === 0) {
      emptyState  && (emptyState.style.display  = "");
      cartActions && (cartActions.style.display = "none");
      upsellSection && (upsellSection.style.display = "none");
      return;
    }

    emptyState  && (emptyState.style.display  = "none");
    cartActions && (cartActions.style.display = "block");
    upsellSection && (upsellSection.style.display = "block");

    /* Crear fila por cada item */
    cart.forEach((item, i) => {
      const row = document.createElement("div");
      row.className = "cart-item-row";

      const thumb = document.createElement("div");
      thumb.className = "cart-item-thumb";
      const img = document.createElement("img");
      img.src = productImagePath(item.name);
      img.alt = item.name;
      img.loading = "lazy";
      thumb.appendChild(img);

      const name = document.createElement("span");
      name.className = "cart-item-name";
      name.textContent = item.name;

      const price = document.createElement("strong");
      price.className = "cart-item-price";
      price.textContent = formatCurrency(item.price);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "cart-item-remove";
      remove.dataset.index = i;
      remove.textContent = currentLang === "es" ? "Eliminar" : "Remove";

      row.append(thumb, name, price, remove);

      /* Insertar antes del empty-state */
      itemsPage.insertBefore(row, emptyState);
    });

    /* Delegación de eventos "Eliminar" */
    itemsPage.querySelectorAll(".cart-item-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        removeFromCart(Number(btn.dataset.index));
        renderPage();
      });
    });
  }

  /* ── Vaciar carrito ── */
  clearCartBtn && clearCartBtn.addEventListener("click", () => {
    if (confirm(currentLang === "es" ? "¿Vaciar el carrito?" : "Clear cart?")) {
      saveCart([]);
      renderCartCount();
      renderCartItems();
      renderPage();
    }
  });

  /* ── Ir al checkout (paso 2) ── */
  goToCheckout && goToCheckout.addEventListener("click", () => {
    step1.style.display = "none";
    step2.style.display = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ── Volver al resumen ── */
  backToCart && backToCart.addEventListener("click", () => {
    step2.style.display = "none";
    step1.style.display = "";
  });

  /* ── Confirmar pedido (paso 3) ── */
  placeOrder && placeOrder.addEventListener("click", () => {
    /* Validaciones mínimas */
    const selectedPayment = document.querySelector("input[name='payment']:checked");
    if (!selectedPayment) {
      alert(currentLang === "es" ? "Selecciona un método de pago." : "Select a payment method.");
      return;
    }

    if (selectedPayment.value === "card") {
      const num  = document.getElementById("cardNum")?.value.replace(/\s/g, "");
      const name = document.getElementById("cardName")?.value.trim();
      if (!num || num.length < 13 || !name) {
        alert(currentLang === "es" ? "Completa los datos de la tarjeta." : "Fill in card details.");
        return;
      }
    }

    const date = deliveryDate?.value;
    const paymentLabel = {
      card:     currentLang === "es" ? "Tarjeta de crédito/débito" : "Credit/debit card",
      paypal:   "PayPal",
      transfer: currentLang === "es" ? "Transferencia bancaria" : "Bank transfer"
    }[selectedPayment.value] || selectedPayment.value;

    const dateFormatted = date
      ? new Date(date + "T12:00:00").toLocaleDateString(currentLang === "es" ? "es-ES" : "en-US", {
          weekday: "long", year: "numeric", month: "long", day: "numeric"
        })
      : "—";

    /* Limpiar carrito */
    saveCart([]);
    renderCartCount();

    /* Mostrar confirmación */
    step2.style.display = "none";
    step3.style.display = "";

    if (confirmMsg) {
      confirmMsg.innerHTML = currentLang === "es"
        ? `Tu pedido ha sido recibido.<br>
           Método de pago: <strong>${paymentLabel}</strong><br>
           Entrega estimada: <strong>${dateFormatted}</strong><br><br>
           Recibirás un correo de confirmación. Gracias por elegir Kerium.`
        : `Your order has been received.<br>
           Payment: <strong>${paymentLabel}</strong><br>
           Estimated delivery: <strong>${dateFormatted}</strong><br><br>
           A confirmation email will be sent. Thank you for choosing Kerium.`;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ── Añadir desde upsell ── */
  window.addToCartFromPage = function(btn) {
    addToCart(btn.dataset.product, btn.dataset.price);
    renderPage();
  };

  /* ── Renderizado inicial ── */
  renderPage();
});
