/* contacto.js */

document.addEventListener("DOMContentLoaded", () => {

  /* ═══════════════════════════════════════
     FORMULARIO DE CONTACTO
     ═══════════════════════════════════════ */
  const form       = document.getElementById("contactForm");
  const statusBox  = document.getElementById("contactStatusBox");
  const submitBtn  = document.getElementById("contactSubmitBtn");

  /* Campos */
  const fName     = document.getElementById("contactName");
  const fEmail    = document.getElementById("contactEmail");
  const fSubject  = document.getElementById("contactSubject");
  const fMsg      = document.getElementById("contactMsg");
  const fPrivacy  = document.getElementById("contactPrivacy");

  /* Errores */
  const errName    = document.getElementById("nameError");
  const errEmail   = document.getElementById("emailError");
  const errSubject = document.getElementById("subjectError");
  const errMsg     = document.getElementById("msgError");
  const errPrivacy = document.getElementById("privacyError");

  const lang = () => currentLang || "es";

  const T = {
    required: { es:"Este campo es obligatorio.", en:"This field is required." },
    emailInvalid: { es:"Introduce un email válido.", en:"Enter a valid email." },
    msgShort: { es:"El mensaje debe tener al menos 20 caracteres.", en:"Message must be at least 20 characters." },
    privacyReq: { es:"Debes aceptar la política de privacidad.", en:"You must accept the privacy policy." },
    success: {
      es:"✓ Mensaje enviado correctamente. Te responderemos en menos de 24 horas.",
      en:"✓ Message sent successfully. We'll reply within 24 hours."
    },
    sending: { es:"Enviando…", en:"Sending…" },
    send: { es:"Enviar mensaje", en:"Send message" }
  };

  function clearError(el, errEl) {
    el.classList.remove("error");
    if (errEl) errEl.textContent = "";
  }

  function setError(el, errEl, msg) {
    el.classList.add("error");
    if (errEl) errEl.textContent = msg;
    return false;
  }

  function validateEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  /* Limpiar errores al escribir */
  [fName, fEmail, fSubject, fMsg].forEach(el => {
    if (!el) return;
    el.addEventListener("input", () => {
      el.classList.remove("error");
      const id = el.id.replace("contact","") + "Error";
      const errEl = document.getElementById(id.charAt(0).toLowerCase() + id.slice(1));
      if (errEl) errEl.textContent = "";
    });
  });

  if (form) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      let valid = true;

      clearError(fName, errName);
      clearError(fEmail, errEmail);
      clearError(fSubject, errSubject);
      clearError(fMsg, errMsg);
      if (errPrivacy) errPrivacy.textContent = "";

      if (!fName.value.trim())   valid = setError(fName, errName, T.required[lang()]);
      if (!fEmail.value.trim() || !validateEmail(fEmail.value))
        valid = setError(fEmail, errEmail, T.emailInvalid[lang()]);
      if (!fSubject.value)       valid = setError(fSubject, errSubject, T.required[lang()]);
      if (fMsg.value.trim().length < 20)
        valid = setError(fMsg, errMsg, T.msgShort[lang()]);
      if (!fPrivacy.checked) {
        if (errPrivacy) errPrivacy.textContent = T.privacyReq[lang()];
        valid = false;
      }

      if (!valid) return;

      /* Simular envío */
      submitBtn.disabled = true;
      submitBtn.querySelector("[data-i18n]").textContent = T.sending[lang()];

      await new Promise(r => setTimeout(r, 1200)); /* simula latencia */

      /* Guardar suscripción al newsletter si marcado */
      const newsletter = document.getElementById("contactNewsletter");
      if (newsletter?.checked) {
        localStorage.setItem("krNewsletter", fEmail.value.trim());
      }

      /* Mostrar éxito */
      if (statusBox) {
        statusBox.textContent = T.success[lang()];
        statusBox.className = "form-status-box success";
        statusBox.style.display = "block";
      }

      form.reset();
      submitBtn.disabled = false;
      submitBtn.querySelector("[data-i18n]").textContent = T.send[lang()];

      /* Scroll al status */
      statusBox?.scrollIntoView({ behavior:"smooth", block:"center" });
    });
  }

  /* ═══════════════════════════════════════
     FAQ ACCORDION
     ═══════════════════════════════════════ */
  document.querySelectorAll(".faq-q").forEach(btn => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const answer   = btn.nextElementSibling;

      /* Cerrar todos */
      document.querySelectorAll(".faq-q").forEach(b => {
        b.setAttribute("aria-expanded","false");
        const a = b.nextElementSibling;
        if (a) a.classList.remove("open");
      });

      /* Abrir el actual si estaba cerrado */
      if (!expanded && answer) {
        btn.setAttribute("aria-expanded","true");
        answer.classList.add("open");
      }
    });
  });

  /* ═══════════════════════════════════════
     NEWSLETTER (sección inferior)
     ═══════════════════════════════════════ */
  const nlForm   = document.getElementById("nlForm");
  const nlStatus = document.getElementById("nlStatus");

  if (nlForm) {
    nlForm.addEventListener("submit", async e => {
      e.preventDefault();
      const name  = document.getElementById("nlName")?.value.trim();
      const email = document.getElementById("nlEmail")?.value.trim();

      if (!name || !email || !validateEmail(email)) {
        if (nlStatus) {
          nlStatus.textContent = lang() === "es"
            ? "Por favor introduce nombre y email válidos."
            : "Please enter a valid name and email.";
        }
        return;
      }

      localStorage.setItem("krNewsletter", email);
      localStorage.setItem("krNewsletterName", name);

      nlForm.reset();
      if (nlStatus) {
        nlStatus.textContent = lang() === "es"
          ? `✓ ¡Hola ${name}! Suscripción confirmada.`
          : `✓ Hello ${name}! Subscription confirmed.`;
      }
    });
  }

  /* ═══════════════════════════════════════
     ANCLA #newsletter desde URL
     ═══════════════════════════════════════ */
  if (window.location.hash === "#newsletter") {
    setTimeout(() => {
      const target = document.getElementById("newsletter");
      target?.scrollIntoView({ behavior:"smooth" });
    }, 400);
  }
});
