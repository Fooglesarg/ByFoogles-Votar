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

  // Fondo vivo: burbujas de luz que suben, mar de olas abajo y manchas que se corren al bajar (--sy).
  function fondo() {
    const f = document.querySelector(".fluido");
    if (!f || quieto) return;
    const n = innerWidth < 600 ? 11 : 20, colores = ["63 184 175", "255 154 92", "91 155 196", "255 255 255", "31 143 134"];
    let h = "";
    for (let i = 0; i < n; i++) {
      const bokeh = Math.random() < 0.3, s = bokeh ? 40 + Math.random() * 60 : 8 + Math.random() * 18, t = 16 + Math.random() * 20;
      h += `<b class="burbuja${bokeh ? " bokeh" : ""}" style="--x:${(Math.random() * 100).toFixed(1)}%;--s:${s.toFixed(0)}px;--t:${t.toFixed(1)}s;--d:${(-Math.random() * t).toFixed(1)}s;--dx:${((Math.random() - 0.5) * 18).toFixed(1)}vw;--o:${(bokeh ? 0.25 + Math.random() * 0.2 : 0.45 + Math.random() * 0.4).toFixed(2)};--c:${colores[i % colores.length]}"></b>`;
    }
    const ola = (y, a) => `<svg viewBox="0 0 2400 100" preserveAspectRatio="none"><path d="M0 ${y} Q150 ${y - a} 300 ${y} T600 ${y} T900 ${y} T1200 ${y} T1500 ${y} T1800 ${y} T2100 ${y} T2400 ${y} V100 H0Z"/></svg>`;
    f.insertAdjacentHTML("beforeend", h + `<div class="mar">${ola(30, 22)}${ola(40, 18)}${ola(45, 14)}</div>`);
    let pend = false;
    addEventListener("scroll", () => {
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => { pend = false; f.style.setProperty("--sy", Math.round(scrollY)); });
    }, { passive: true });
  }

  // Fotos que van pasando en cada tarjeta. Cada tarjeta tiene solo dos capas (la que se ve y la que viene),
  // y solo cambian las que están en pantalla, así no se llena la memoria. Con el mouse encima pasan más rápido.
  function rotar(tarjetas, lista) {
    if (quieto) return;
    const vis = new Set(), estado = new Map();
    const obs = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }), { rootMargin: "80px" }) : null;
    [...tarjetas].forEach((c, k) => {
      if (lista(c).length < 2) return;
      estado.set(c, { i: 0, prox: performance.now() + 3000 + ((k * 1300) % 5000) + Math.random() * 1500, ocupado: false });
      if (obs) obs.observe(c); else vis.add(c);
      c.addEventListener("pointerenter", () => { const s = estado.get(c); s.prox = Math.min(s.prox, performance.now() + 2300); });
    });
    setInterval(() => {
      if (document.hidden) return;
      const ahora = performance.now();
      estado.forEach((s, c) => {
        if (!vis.has(c) || s.ocupado || ahora < s.prox) return;
        const l = lista(c), sig = (s.i + 1) % l.length;
        const on = c.querySelector("img.capa.on"), off = [...c.querySelectorAll("img.capa")].find(x => x !== on);
        if (!on || !off) return;
        s.ocupado = true;
        off.src = l[sig][0];
        (off.decode ? off.decode() : Promise.resolve()).catch(() => {}).then(() => {
          on.classList.remove("on");
          off.classList.add("on");
          s.i = sig;
          s.ocupado = false;
          s.prox = performance.now() + (c.matches(":hover") ? 2400 : 4500 + Math.random() * 3000);
          c.querySelectorAll(".pts i").forEach((p, k) => p.classList.toggle("on", k === sig));
          const d = c.querySelector(".donde");
          if (d) { d.classList.add("cambia"); setTimeout(() => { d.textContent = l[sig][1]; d.classList.remove("cambia"); }, 350); }
        });
      });
    }, 400);
  }

  // Zoom con el mouse: crece hacia adentro de la grilla para no salirse por los costados.
  addEventListener("pointerover", ev => {
    const c = ev.target.closest?.(".galeria .foto");
    if (!c || ev.pointerType !== "mouse") return;
    const g = c.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect();
    const x = r.left - g.left < 8 ? "left" : g.right - r.right < 8 ? "right" : "center";
    const y = r.top - g.top < 8 ? "top" : g.bottom - r.bottom < 8 ? "bottom" : "center";
    c.style.transformOrigin = `${x} ${y}`;
  }, { passive: true });

  document.addEventListener("DOMContentLoaded", () => {
    fondo();
    carrusel();
    revelar(document.querySelectorAll("[data-rev]"), 0);
  });
  return { revelar, reordenar, contar, confeti, rotar, quieto };
})();
