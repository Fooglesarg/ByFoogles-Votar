// Movimiento compartido: carrusel de portada, parallax, aparición al bajar, onda al tocar,
// reordenar con animación (FLIP), números que cuentan y confeti. Respeta "reducir movimiento".
document.documentElement.classList.add("js");
window.MOV = (() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Aparición al bajar: .rev → .vis cuando entra en pantalla. "paso" escalona un grupo.
  // Al terminar se sacan las clases para que la transición lenta no frene el hover ni el toque.
  const listo = el => {
    const d = parseFloat(el.style.getPropertyValue("--d")) || 0;
    setTimeout(() => { el.classList.remove("rev", "vis"); el.style.removeProperty("--d"); }, 950 + d * 1000);
  };
  const io = "IntersectionObserver" in window && !quieto
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); listo(e.target); } }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  function revelar(els, paso = 0.06) {
    [...els].forEach((el, i) => {
      el.classList.add("rev");
      if (paso) el.style.setProperty("--d", `${Math.min(i * paso, 0.6)}s`);
      if (io) io.observe(el); else el.classList.remove("rev");
    });
  }

  // Portada: fotos que se van fundiendo, la primera ya cargada y el resto después.
  function carrusel() {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const fotos = [...hero.querySelectorAll(".fotos img")], lugar = hero.querySelector(".lugar"), puntos = hero.querySelector(".puntos");
    if (puntos) puntos.innerHTML = fotos.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("");
    if (lugar && fotos[0]) lugar.textContent = fotos[0].dataset.lugar || "";
    if (quieto || fotos.length < 2) { if (puntos) puntos.hidden = true; return; }
    // La primera entra fundiéndose desde oscuro, con su zoom lento.
    fotos[0].classList.remove("on");
    void fotos[0].offsetWidth;
    fotos[0].classList.add("on");
    const cargar = img => { if (img.dataset.src && !img.src) img.src = img.dataset.src; };
    addEventListener("load", () => fotos.forEach(cargar));
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const sig = (i + 1) % fotos.length;
      cargar(fotos[sig]);
      if (!fotos[sig].complete) return;
      fotos[i].classList.remove("on");
      fotos[sig].classList.add("on");
      if (puntos) [...puntos.children].forEach((p, k) => p.classList.toggle("on", k === sig));
      if (lugar) { lugar.classList.add("cambia"); setTimeout(() => { lugar.textContent = fotos[sig].dataset.lugar || ""; lugar.classList.remove("cambia"); }, 600); }
      i = sig;
    }, 6500);

    // Parallax: la foto baja más lento que la página y el texto se desvanece.
    const capa = hero.querySelector(".fotos"), texto = hero.querySelector(".wrap");
    let pend = false;
    addEventListener("scroll", () => {
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => {
        pend = false;
        const y = scrollY, h = hero.offsetHeight;
        if (y > h) return;
        capa.style.transform = `translate3d(0,${y * 0.35}px,0)`;
        texto.style.transform = `translate3d(0,${y * 0.18}px,0)`;
        texto.style.opacity = String(Math.max(0, 1 - y / (h * 0.75)));
      });
    }, { passive: true });
  }

  // Onda que sale del dedo en botones, fotos y fichas.
  function onda(ev) {
    if (quieto) return;
    const el = ev.target.closest(".foto, .chk span, .opts label, button.main, a.btn, button.alt");
    if (!el) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const o = document.createElement("span");
    o.className = "onda";
    o.style.cssText = `width:${d}px;height:${d}px;left:${ev.clientX - r.left - d / 2}px;top:${ev.clientY - r.top - d / 2}px`;
    el.appendChild(o);
    o.addEventListener("animationend", () => o.remove());
  }
  addEventListener("pointerdown", onda, { passive: true });

  // FLIP: reordena los hijos (por data-id) y los desliza desde su lugar anterior.
  function reordenar(cont, ids) {
    const hijos = new Map([...cont.children].filter(e => e.dataset.id).map(e => [e.dataset.id, e]));
    const antes = new Map([...hijos].map(([id, e]) => [id, e.getBoundingClientRect().top]));
    ids.forEach(id => { const e = hijos.get(id); if (e) cont.appendChild(e); });
    if (quieto) return;
    hijos.forEach((e, id) => {
      const dy = antes.get(id) - e.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) e.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
    });
  }

  // Número que cuenta desde el valor anterior.
  function contar(el, hasta, sufijo = "") {
    const desde = Number(el.dataset.v ?? hasta);
    el.dataset.v = hasta;
    if (quieto || desde === hasta) { el.textContent = hasta + sufijo; return; }
    const t0 = performance.now(), dur = 600;
    const paso = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(desde + (hasta - desde) * e) + sufijo;
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  // Confeti desde un elemento.
  function confeti(desde) {
    if (quieto || !desde) return;
    const r = desde.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const colores = ["#ff6b3d", "#ff9a5c", "#3fb8af", "#5b9bc4", "#ffd166", "#1f8f86", "#ffffff"];
    for (let i = 0; i < 48; i++) {
      const c = document.createElement("i"), a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 220;
      c.className = "confeti";
      c.style.cssText = `left:${x}px;top:${y}px;background:${colores[i % colores.length]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v - 140 + Math.random() * 320}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.12}s`;
      document.body.appendChild(c);
      c.addEventListener("animationend", () => c.remove());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    carrusel();
    revelar(document.querySelectorAll("[data-rev]"), 0);
  });
  return { revelar, reordenar, contar, confeti, quieto };
})();
