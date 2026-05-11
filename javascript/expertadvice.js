/* expertadvice.js */

/* ── Contenido de artículos (expandir con texto real) ── */
const ARTICLE_DATA = {
  rutina: {
    tag:"Rutinas", byline:"Por Dr. García · Dermatólogo",
    title:"Cómo crear tu rutina capilar perfecta en 3 pasos",
    body:`
      <p>El orden en que aplicas los productos capilares importa tanto como los productos en sí. Una rutina correcta maximiza la eficacia de cada fórmula Kerium.</p>
      <h4>Paso 1: Champú</h4>
      <p>Aplica el champú sobre el cuero cabelludo húmedo. Masajea durante 1-2 minutos para activar la microcirculación y eliminar residuos de forma efectiva. Enjuaga con agua tibia.</p>
      <h4>Paso 2: Acondicionador</h4>
      <p>Distribuye el acondicionador en las puntas y medios, evitando el cuero cabelludo. Deja actuar 2-3 minutos y enjuaga bien.</p>
      <h4>Paso 3: Mascarilla (1-2 veces por semana)</h4>
      <p>Sustituye el acondicionador por la mascarilla en las noches de mayor cuidado. Deja actuar 5-10 minutos para una nutrición profunda.</p>
    `
  },
  sensible: {
    tag:"Cuero cabelludo", byline:"Por Dra. Martínez · Tricóloga",
    title:"Guía para el cuero cabelludo sensible",
    body:`
      <p>El cuero cabelludo sensible se manifiesta con picor, enrojecimiento o sensación de tirantez. Puede estar relacionado con factores ambientales, productos inadecuados o predisposición genética.</p>
      <h4>Señales de alerta</h4>
      <p>Picor persistente, descamación, enrojecimiento tras el lavado y sensación de ardor son síntomas que indican que debes revisar tu rutina.</p>
      <h4>Soluciones Kerium</h4>
      <p>Kerium Suavidad Extrema limpia con suavidad y ayuda a respetar el cuero cabelludo sensible. Kerium Niacin-Barrier suma niacinamida al 5%, Madecassoside, prebióticos y Neurosensina para calmar la microinflamación y reforzar la barrera.</p>
    `
  },
  termal: {
    tag:"Ingredientes", byline:"Por Dr. Leclerc · Dermatólogo",
    title:"Por qué el Agua Termal de La Roche-Posay transforma el cabello",
    body:`
      <p>El Agua Termal de La Roche-Posay es única en el mundo: brota a 12°C de una fuente en el pueblo de La Roche-Posay, Francia, y posee una composición mineral que la hace especialmente calmante.</p>
      <h4>Propiedades</h4>
      <p>Rica en selenio, silicio y calcio, el agua termal actúa como antioxidante, calma la irritación y refuerza la barrera natural del cuero cabelludo.</p>
      <h4>En la línea Kerium</h4>
      <p>Cada producto Kerium incluye Agua Termal de La Roche-Posay como ingrediente activo central, complementado con otros activos dermatológicamente probados.</p>
    `
  },
  oncologico: {
    tag:"Cuidado especial", byline:"Por Dra. Sánchez · Oncodermatóloga",
    title:"Cuidado del cabello durante el tratamiento oncológico",
    body:`
      <p>La quimioterapia y otros tratamientos oncológicos pueden afectar significativamente el cabello y el cuero cabelludo, causando fragilidad, caída y mayor sensibilidad.</p>
      <h4>Recomendaciones generales</h4>
      <p>Usa siempre agua tibia (no caliente), evita el cepillado agresivo y elige productos sin sulfatos ni parabenos como los de la línea Kerium.</p>
      <h4>Productos recomendados</h4>
      <p>Kerium Suavidad Extrema y Kerium B5 Baume son las opciones más suaves de la línea, diseñadas para acompañar pieles y cabellos en momentos de mayor sensibilidad.</p>
    `
  },
  dano: {
    tag:"Reparación", byline:"Por equipo Kerium",
    title:"Cómo recuperar el cabello dañado",
    body:`
      <p>El calor de las planchas, los tintes y los tratamientos químicos debilitan la queratina del cabello, haciéndolo más propenso a romperse y perder brillo.</p>
      <h4>Protocolo de reparación Kerium</h4>
      <p>1. Lava con Kerium Suavidad Extrema para limpiar sin agredir. 2. Aplica Kerium B5 Baume en medios y puntas para desenredar y suavizar. 3. Una vez por semana, usa Kerium Lipid-Repair durante 10 minutos para recuperar elasticidad y brillo.</p>
      <h4>Resultado esperado</h4>
      <p>En 4 semanas de uso constante, el cabello muestra mayor resistencia, suavidad y luminosidad.</p>
    `
  },
  eco: {
    tag:"Sostenibilidad", byline:"Por equipo de sostenibilidad",
    title:"Cuidado capilar responsable: nuestra hoja de ruta hacia 2030",
    body:`
      <p>En La Roche-Posay Kerium creemos que el cuidado del cabello y el cuidado del planeta van de la mano.</p>
      <h4>Envases sostenibles</h4>
      <p>Avanzamos hacia el 100% de plástico reciclado en nuestros envases para 2030. Todos los frascos actuales son reciclables y se irán sustituyendo progresivamente por materiales recargables.</p>
      <h4>Ingredientes responsables</h4>
      <p>Avanzamos hacia envases reciclables y materiales de menor impacto: sérum en vidrio, bálsamo en LDPE y mascarilla en tarro rPET, manteniendo una experiencia dermatológica limpia.</p>
    `
  }
};

document.addEventListener("DOMContentLoaded",()=>{

  /* ── Modal de artículos ── */
  const modal    = document.getElementById("articleModal");
  const backdrop = document.getElementById("modalBackdrop");
  const closeBtn = document.getElementById("modalClose");

  function openModal(key){
    const data=ARTICLE_DATA[key]; if(!data||!modal) return;
    document.getElementById("modalTag").textContent   = data.tag;
    document.getElementById("modalTitle").textContent  = data.title;
    document.getElementById("modalByline").textContent = data.byline;
    document.getElementById("modalBody").innerHTML     = data.body;
    /*
      IMAGEN DINÁMICA EN MODAL:
      Si tienes la imagen correspondiente al artículo, inyéctala aquí:
      const ph = document.getElementById("modalImgPh");
      ph.innerHTML = `<img src="img/article-${key}.jpg" alt="${data.title}" style="width:100%;height:240px;object-fit:cover;" />`;
    */
    modal.classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeModal(){
    modal.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  document.querySelectorAll(".read-more-btn").forEach(btn=>{
    btn.addEventListener("click",()=>openModal(btn.dataset.article));
  });
  closeBtn?.addEventListener("click",closeModal);
  backdrop?.addEventListener("click",closeModal);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});

  /* ── Reveal ── */
  const obs=new IntersectionObserver(e=>{
    e.forEach(en=>{if(en.isIntersecting){en.target.classList.add("visible");obs.unobserve(en.target);}});
  },{threshold:.1});
  document.querySelectorAll(".reveal").forEach(el=>obs.observe(el));
});
