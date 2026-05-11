/* ofertas.js */
document.addEventListener("DOMContentLoaded", () => {

  /* ── Cerrar banner promo ── */
  document.getElementById("closeBanner")?.addEventListener("click", e => {
    e.target.closest(".promo-banner").style.display = "none";
  });
  document.getElementById("closeStickyOffer")?.addEventListener("click", () => {
    document.getElementById("stickyOffer").style.transform = "translateY(110%)";
  });

  /* ── Countdown ── */
  const hoursEl = document.getElementById("cdHours");
  const minsEl  = document.getElementById("cdMins");
  const secsEl  = document.getElementById("cdSecs");

  let h = 23, m = 59, s = 59;
  function tick() {
    s--;
    if (s < 0) { s = 59; m--; }
    if (m < 0) { m = 59; h--; }
    if (h < 0) { h = 23; m = 59; s = 59; } /* reinicia en 24h */
    if (hoursEl) hoursEl.textContent = String(h).padStart(2,"0");
    if (minsEl)  minsEl.textContent  = String(m).padStart(2,"0");
    if (secsEl)  secsEl.textContent  = String(s).padStart(2,"0");
  }
  setInterval(tick, 1000);

  /* ── Animación reveal ── */
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target);} });
  }, {threshold:.1});

  if (!document.getElementById("kr-fadein-style")) {
    const st = document.createElement("style");
    st.id = "kr-fadein-style";
    st.textContent=`.fade-in{opacity:0;transform:translateY(18px);transition:opacity .5s ease,transform .5s ease}.fade-in.visible{opacity:1;transform:translateY(0)}`;
    document.head.appendChild(st);
  }
  document.querySelectorAll(".set-card").forEach(el=>{el.classList.add("fade-in");obs.observe(el);});
});
