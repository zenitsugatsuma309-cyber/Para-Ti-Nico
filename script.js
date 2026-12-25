/* =========================================================
   CONTENIDO — edita aquí los textos, fotos y la canción
   ========================================================= */
const CONTENIDO = {
  carta: {
    parrafos: [
        "No sé muy bien cómo empezar esto, así que voy a empezar por lo simple: gracias. Gracias por las conversaciones largas, por las risas que llegan sin avisar y por la calma que se siente cuando estás cerca.",

    "Este año tuvo días buenos y otros no tanto, pero muchos de mis momentos favoritos tienen algo tuyo. Una frase, un chiste, una canción que me mandaste o simplemente el rato que compartimos sin hacer nada en especial.",

    "Esta Navidad quiero desearte muchísima felicidad. Espero que encuentres motivos para sonreír incluso en los días difíciles, que nunca te falten personas que te quieran, momentos que te hagan ilusión y sueños que te den ganas de seguir adelante. Ojalá puedas reconocer lo valiosa que eres y todo lo bonito que tienes para ofrecerle al mundo.",

    "Y si alguna vez los días se vuelven demasiado fríos, recuerda que no tienes que estar siempre bien, ni tener todas las respuestas. También mereces descansar, recibir cariño y permitirte ser cuidada.",

    "Quisiera que esta pequeña sorpresa fuera como una cabañita iluminada en medio del invierno: un lugar al que puedas volver cuando quieras, donde siempre haya un poquito de calidez, música y motivos para sonreír. Y, por supuesto, un girasol que siga buscando la luz, incluso cuando el cielo esté nublado.",

    "Gracias por ser parte de mi historia este año, Nico. Espero que todavía nos queden muchísimas conversaciones, aventuras y recuerdos por compartir."
    ],
    firma: "Con muchísimo cariño. 🌻💛",
  },
  /* Si quieres tu propia canción, guarda el archivo en /fotos (o donde
     quieras) y pon la ruta en "archivo", por ejemplo "fotos/cancion.mp3".
     Si está vacío, suena una cajita musical con "Noche de paz". */
  cancion: {
    archivo: "audio/HER - Christmas Version.mp3",
    titulo: "her (Christmas Version) — JVKE & Forrest Frank",
    nota: "Una canción especial para esta Navidad. 🌸✨",
  },
};

/* ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVGNS = "http://www.w3.org/2000/svg";

/* ---------- Audio: cajita musical ---------- */
let actx = null;
function audio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === "suspended") actx.resume();
  return actx;
}
function chime(freq, when = 0, dur = 1.6, vol = 0.18, dest) {
  const ctx = audio();
  const t = ctx.currentTime + when;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  out.connect(dest || ctx.destination);
  [[1, 1], [2.01, 0.28], [3.98, 0.08]].forEach(([m, g]) => {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq * m;
    og.gain.value = g;
    o.connect(og).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
}
const note = (n) => {
  const map = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const st = map[n[0]] + (parseInt(n.slice(1), 10) + 1) * 12;
  return 440 * Math.pow(2, (st - 69) / 12);
};

/* ---------- Cielo: nieve / brasas ---------- */
const sky = (() => {
  const c = $("#sky");
  const ctx = c.getContext("2d");
  let w, h, dpr, flakes = [], mode = "snow", burst = [];
  const N = reduceMotion ? 50 : 160;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr;
    h = c.height = innerHeight * dpr;
  }
  function make(randomY = true) {
    const r = (Math.random() ** 2) * 2.6 + 0.6;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: r * dpr,
      vy: (0.18 + r * 0.16) * dpr,
      sway: Math.random() * Math.PI * 2,
      sw: 0.004 + Math.random() * 0.008,
      a: 0.35 + Math.random() * 0.55,
    };
  }
  function init() { flakes = Array.from({ length: N }, () => make(true)); }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    const warm = mode !== "snow";
    for (const f of flakes) {
      f.sway += f.sw;
      if (warm) {
        f.y -= f.vy * 0.35;
        f.x += Math.sin(f.sway) * 0.3 * dpr;
        if (f.y < -10) { Object.assign(f, make(false)); f.y = h + 10; }
      } else {
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.45 * dpr;
        if (f.y > h + 10) Object.assign(f, make(false));
      }
      if (f.x > w + 10) f.x = -10;
      if (f.x < -10) f.x = w + 10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, warm ? f.r * 0.7 : f.r, 0, Math.PI * 2);
      ctx.fillStyle = warm ? `rgba(255, 205, 120, ${f.a * 0.45})` : `rgba(240, 245, 252, ${f.a})`;
      ctx.fill();
    }
    for (let i = burst.length - 1; i >= 0; i--) {
      const b = burst[i];
      b.vy += 0.025 * dpr; b.x += b.vx; b.y += b.vy; b.rot += b.vr; b.life -= 0.004;
      if (b.life <= 0 || b.y > h + 20) { burst.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      ctx.globalAlpha = Math.min(1, b.life * 2);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  function celebrate() {
    if (reduceMotion) return;
    const colors = ["#f3b35b", "#ffe2a0", "#b8453d", "#eef2f7", "#4c7d58"];
    for (let i = 0; i < 140; i++) {
      burst.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.45,
        vx: (Math.random() - 0.5) * 9 * dpr, vy: (-Math.random() * 6 - 2) * dpr,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        s: (6 + Math.random() * 6) * dpr, life: 1 + Math.random() * 0.6,
        color: colors[i % colors.length],
      });
    }
  }
  addEventListener("resize", () => { resize(); init(); });
  resize(); init(); frame();
  return { set: (m) => { mode = m; init(); }, celebrate };
})();

/* ---------- Estrellas ---------- */
(() => {
  const box = $(".stars");
  const n = innerWidth < 700 ? 40 : 90;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.setProperty("--d", 2 + Math.random() * 5 + "s");
    s.style.setProperty("--delay", -Math.random() * 6 + "s");
    if (Math.random() > 0.85) { s.style.width = s.style.height = "3px"; }
    box.appendChild(s);
  }
})();

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Abrir la puerta ---------- */
const outside = $("#outside");
const inside = $("#inside");
const landscape = $("#landscape");
const flash = $(".flash");

$("#surpriseBtn").addEventListener("click", () => {
  audio();
  [note("G5"), note("C6"), note("E6")].forEach((f, i) => chime(f, i * 0.14, 2, 0.12));
  document.body.classList.add("opening");
  const wait = reduceMotion ? 200 : 650;
  setTimeout(() => {
    const r = $("#door").getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    landscape.style.transformOrigin = `${cx}px ${cy}px`;
    flash.style.setProperty("--fx", cx + "px");
    flash.style.setProperty("--fy", cy + "px");
    if (!reduceMotion) landscape.style.transform = "scale(9)";
  }, wait);
  setTimeout(() => flash.classList.add("on"), reduceMotion ? 300 : 1700);
  setTimeout(() => {
    outside.hidden = true;
    inside.hidden = false;
    document.body.classList.remove("is-outside", "opening");
    document.body.classList.add("is-inside");
    scrollTo(0, 0);
    sky.set("ember");
    flash.classList.remove("on");
  }, reduceMotion ? 900 : 2700);
});

$("#replay").addEventListener("click", () => {
  stopSong();
  inside.hidden = true;
  outside.hidden = false;
  landscape.style.transform = "";
  document.body.classList.remove("is-inside");
  document.body.classList.add("is-outside");
  sky.set("snow");
  scrollTo(0, 0);
});

/* ---------- Girasol ---------- */
(() => {
  const petals = $(".sunflower .petals");
  const seeds = $(".sunflower .seeds");
  const petal = (angle, cls, len) => {
    const p = document.createElementNS(SVGNS, "path");
    p.setAttribute("d", `M0 -28 C ${-14} ${-28 - len * 0.5} ${-8} ${-28 - len} 0 ${-30 - len} C 8 ${-28 - len} 14 ${-28 - len * 0.5} 0 -28Z`);
    p.setAttribute("transform", `rotate(${angle})`);
    p.setAttribute("class", "petal " + cls);
    petals.appendChild(p);
  };
  for (let i = 0; i < 18; i++) petal(i * 20 + 10, "back", 52);
  for (let i = 0; i < 18; i++) petal(i * 20, "", 58);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 90; i++) {
    const r = Math.sqrt(i / 90) * 25;
    const a = i * golden;
    const s = document.createElementNS(SVGNS, "circle");
    s.setAttribute("cx", (Math.cos(a) * r).toFixed(2));
    s.setAttribute("cy", (Math.sin(a) * r).toFixed(2));
    s.setAttribute("r", 1.3);
    seeds.appendChild(s);
  }
})();

/* ---------- Árbol interactivo ---------- */
const tree = $("#tree");
const ORNAMENTS = [
  [182, 150, "#e05a4f", "C5"], [226, 178, "#f3b35b", "D5"],
  [152, 252, "#7fb6d6", "E5"], [250, 238, "#e8b53a", "G5"], [204, 292, "#d0617a", "A5"],
  [166, 334, "#7fc49a", "C6"], [124, 392, "#f08a4b", "D6"], [288, 372, "#a98ee0", "E6"], [214, 418, "#ffd98a", "G6"],
];
const BULBS = [[150, 190], [176, 199], [204, 202], [232, 196], [255, 184], [112, 312], [146, 327], [180, 334], [214, 335], [248, 327], [282, 311], [76, 437], [118, 450], [160, 457], [200, 459], [240, 457], [282, 450], [324, 438]];
let lit = 0;
const bulbG = $(".bulbs", tree);
BULBS.forEach(([x, y], i) => {
  const c = document.createElementNS(SVGNS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 3.4);
  c.style.setProperty("--d", (i % 5) * 0.3 + "s");
  bulbG.appendChild(c);
});
const ornG = $(".ornaments", tree);
ORNAMENTS.forEach(([x, y, color, n], i) => {
  const g = document.createElementNS(SVGNS, "g");
  g.setAttribute("class", "ornament");
  g.setAttribute("tabindex", "0");
  g.setAttribute("role", "button");
  g.setAttribute("aria-pressed", "false");
  g.setAttribute("aria-label", `Esfera ${i + 1}`);
  g.style.setProperty("--c", color);
  g.innerHTML = `<line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 14}" stroke="#c9b38a" stroke-width="1"/>
    <rect class="cap" x="${x - 4}" y="${y - 16}" width="8" height="5" rx="1"/>
    <circle class="ball" cx="${x}" cy="${y}" r="13"/>
    <ellipse class="shine" cx="${x - 4.5}" cy="${y - 4.5}" rx="3.2" ry="2"/>`;
  const toggle = () => {
    const on = !g.classList.contains("on");
    g.classList.toggle("on", on);
    g.setAttribute("aria-pressed", on);
    g.classList.remove("pop"); void g.getBBox(); g.classList.add("pop");
    chime(note(n), 0, on ? 1.8 : 0.6, on ? 0.2 : 0.06);
    updateTree(true);
  };
  g.addEventListener("click", toggle);
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  ornG.appendChild(g);
});
function updateTree(fromUser) {
  const was = tree.classList.contains("lit");
  lit = $$(".ornament.on", tree).length;
  $("#litCount").textContent = lit;
  const all = lit === ORNAMENTS.length;
  tree.classList.toggle("lit", all);
  $("#treeHint").textContent = all
    ? "Listo, quedó precioso. Ahora mira lo que hay debajo."
    : lit === 0 ? "Toca cada esfera para que brille. Cada una suena distinta."
    : `Vas muy bien, faltan ${ORNAMENTS.length - lit}.`;
  if (all && !was && fromUser) {
    ["C6", "E6", "G6", "C7"].forEach((n, i) => chime(note(n), 0.25 + i * 0.12, 2.4, 0.12));
    toast("El árbol está encendido");
  }
}
function lightAll() {
  const all = lit === ORNAMENTS.length;
  $$(".ornament", tree).forEach((g, i) => {
    setTimeout(() => {
      g.classList.toggle("on", !all);
      g.setAttribute("aria-pressed", !all);
      if (!all) chime(note(ORNAMENTS[i][3]), 0, 1.2, 0.1);
      updateTree(true);
    }, i * 90);
  });
}
const star = $("#star");
star.addEventListener("click", lightAll);
star.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lightAll(); } });
$("#resetTree").addEventListener("click", () => {
  $$(".ornament", tree).forEach((g) => { g.classList.remove("on"); g.setAttribute("aria-pressed", "false"); });
  updateTree(false);
});

/* ---------- Regalos ---------- */
const opened = new Set();
$$(".gift").forEach((btn) => {
  btn.addEventListener("click", () => {
    const k = btn.dataset.gift;
    audio();
    chime(note("E6"), 0, 1, 0.1); chime(note("A6"), 0.08, 1.2, 0.08);
    btn.classList.add("opened");
    setTimeout(() => $("#dlg-" + k).showModal(), reduceMotion ? 0 : 380);
    if (!opened.has(k)) {
      opened.add(k);
      $(`[data-dot="${k}"]`).classList.add("done");
    }
  });
});
$$(".dlg").forEach((d) => {
  $(".dlg-close", d).addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    if (d.id === "dlg-song") stopSong();
    checkFinale();
  });
});
function checkFinale() {
  if (opened.size < 2 || !$("#finaleMsg").hidden) return;
  $("#finaleLocked").hidden = true;
  const msg = $("#finaleMsg");
  msg.hidden = false;
  msg.classList.add("show");
  setTimeout(() => {
    $("#finale").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    setTimeout(() => {
      sky.celebrate();
      ["C5", "E5", "G5", "C6", "E6", "G6"].forEach((n, i) => chime(note(n), i * 0.11, 2.6, 0.1));
    }, 600);
  }, 300);
}

/* Carta */
(() => {
  const body = $("#letterBody");
  CONTENIDO.carta.parrafos.forEach((t) => { const p = document.createElement("p"); p.textContent = t; body.appendChild(p); });
  $("#letterSign").textContent = CONTENIDO.carta.firma;
})();

/* Canción */
const SONG = (() => {
  // Noche de paz (F. X. Gruber, 1818) — duraciones en corcheas, compás 6/8
  const mel = "G4 3,A4 1,G4 2,E4 6,G4 3,A4 1,G4 2,E4 6,D5 4,D5 2,B4 6,C5 4,C5 2,G4 6,A4 4,A4 2,C5 3,B4 1,A4 2,G4 3,A4 1,G4 2,E4 6,A4 4,A4 2,C5 3,B4 1,A4 2,G4 3,A4 1,G4 2,E4 6,D5 4,D5 2,F5 3,D5 1,B4 2,C5 6,E5 6,C5 3,G4 1,E4 2,G4 3,F4 1,D4 2,C4 12"
    .split(",").map((s) => { const [n, d] = s.split(" "); return [n, +d]; });
  const chords = ["C", "C", "C", "C", "G", "G", "C", "C", "F", "F", "C", "C", "F", "F", "C", "C", "G", "G", "C", "C", "C", "G", "C", "C"];
  const CH = { C: ["C3", "G3", "E4"], G: ["G2", "F3", "B3"], F: ["F2", "C3", "A3"] };
  return { mel, chords, CH };
})();
const songState = { playing: false, start: 0, dur: 0, gain: null, raf: 0, el: null };
const songDlg = $("#dlg-song");
$("#songTitle").textContent = CONTENIDO.cancion.titulo;
$("#songNote").textContent = CONTENIDO.cancion.nota;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function playSong() {
  if (CONTENIDO.cancion.archivo) {
    if (!songState.el) {
      songState.el = new Audio(CONTENIDO.cancion.archivo);
      songState.el.addEventListener("ended", stopSong);
    }
    songState.el.play();
    songState.playing = true;
    songDlg.classList.add("playing");
    const tick = () => {
      const a = songState.el;
      if (a.duration) { $("#barFill").style.transform = `scaleX(${a.currentTime / a.duration})`; $("#songTime").textContent = fmt(a.currentTime); }
      if (songState.playing) songState.raf = requestAnimationFrame(tick);
    };
    tick();
    return;
  }
  const ctx = audio();
  const beat = 0.3;
  const g = ctx.createGain();
  g.gain.value = 1;
  g.connect(ctx.destination);
  songState.gain = g;
  let t = 0.15;
  SONG.mel.forEach(([n, d]) => { chime(note(n), t, Math.max(1.4, d * beat * 1.2), 0.2, g); t += d * beat; });
  SONG.chords.forEach((c, m) => {
    SONG.CH[c].forEach((n, k) => chime(note(n), 0.15 + m * 6 * beat + k * 0.05, 2.2, 0.06, g));
    chime(note(SONG.CH[c][2]), 0.15 + m * 6 * beat + 3 * beat, 1.6, 0.04, g);
  });
  songState.dur = t + 1;
  songState.start = ctx.currentTime;
  songState.playing = true;
  songDlg.classList.add("playing");
  const tick = () => {
    if (!songState.playing) return;
    const el = ctx.currentTime - songState.start;
    $("#barFill").style.transform = `scaleX(${Math.min(1, el / songState.dur)})`;
    $("#songTime").textContent = fmt(el);
    if (el >= songState.dur) { stopSong(); return; }
    songState.raf = requestAnimationFrame(tick);
  };
  tick();
}
function stopSong() {
  songState.playing = false;
  cancelAnimationFrame(songState.raf);
  songDlg.classList.remove("playing");
  if (songState.el) { songState.el.pause(); }
  if (songState.gain && actx) {
    const g = songState.gain;
    g.gain.setTargetAtTime(0.0001, actx.currentTime, 0.08);
    setTimeout(() => g.disconnect(), 400);
    songState.gain = null;
    $("#barFill").style.transform = "scaleX(0)";
    $("#songTime").textContent = "0:00";
  }
}
$("#playBtn").addEventListener("click", () => {
  if (songState.playing) {
    if (songState.el) { songState.el.pause(); songState.playing = false; songDlg.classList.remove("playing"); }
    else stopSong();
  } else playSong();
  $("#playBtn").setAttribute("aria-label", songState.playing ? "Pausar" : "Reproducir");
});
