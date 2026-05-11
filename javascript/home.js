/* home.js — lógica exclusiva de Home.html */

document.addEventListener("DOMContentLoaded", () => {

  /* ── Newsletter ── */
  const form   = document.getElementById("newsletterForm");
  const status = document.getElementById("newsletterStatus");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const email = form.querySelector("input[type=email]").value.trim();
      if (!email) return;
      localStorage.setItem("krNewsletter", email);
      status.textContent = currentLang === "es"
        ? "✓ ¡Suscripción confirmada! Pronto recibirás novedades."
        : "✓ Subscription confirmed! You'll hear from us soon.";
      status.style.color = "var(--accent)";
      form.reset();
    });
  }

  /* ── Animación de entrada sencilla para secciones ── */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(
    ".product-card-home, .benefit-item, .testimonial-card, .ig-thumb"
  ).forEach(el => {
    el.classList.add("fade-in");
    observer.observe(el);
  });

  /* Estilos de fade-in inyectados una vez */
  if (!document.getElementById("kr-fadein-style")) {
    const s = document.createElement("style");
    s.id = "kr-fadein-style";
    s.textContent = `
      .fade-in { opacity:0; transform:translateY(18px); transition: opacity .5s ease, transform .5s ease; }
      .fade-in.visible { opacity:1; transform:translateY(0); }
    `;
    document.head.appendChild(s);
  }
});
