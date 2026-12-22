(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Modo demonstração: mostra a mensagem em vez de abrir o WhatsApp
  const demo = $(".demo"), pedir = (t) => { $("[data-msg]").textContent = "Olá! Vim pelo site da Overdrive.\n" + t; demo.showModal(); };
  $$("[data-pedir]").forEach((b) => (b.onclick = () => pedir(b.dataset.pedir)));
  $("[data-fechar]").onclick = () => demo.close(); demo.onclick = (e) => { if (e.target === demo) demo.close(); };
  const nav = $(".nav"), rola = () => { nav.classList.toggle("on", scrollY > 160); volta(); };
  // Medidor de batimentos
  const hero = $(".hero"), pt = $("[data-ponteiro]"), bpm = $("[data-bpm]"), zona = $("[data-zona]"), ac = $("[data-acelera]"), mini = $$(".marca--g .pt")[0];
  let v = 40, seg = false, ultimo = 0, visto = true, ini = performance.now();
  const Z = [[184, "Overdrive!"], [155, "Força total"], [125, "Queimando"], [95, "Aquecendo"], [0, "Repouso"]];
  const pinta = (x) => { const g = ((x - 40) / 160) * 180 - 90; pt.setAttribute("transform", `rotate(${g.toFixed(2)})`); mini.style.transform = `rotate(${(g * 0.35 - 6).toFixed(1)}deg)`; bpm.textContent = Math.round(x); zona.textContent = Z.find(([m]) => x >= m)[1]; hero.classList.toggle("max", x >= 184); hero.classList.toggle("treme", x >= 170 && !parado); };
  function gira(t) {
    const dt = Math.min(50, t - ultimo) / 1000; ultimo = t;
    const abre = t - ini < 1500, bate = ((t / 830) % 1) < 0.14 ? 5 : 0; // na abertura, uma acelerada curta
    const alvo = seg ? 197 : abre ? 165 : 72 + bate;
    v += (alvo - v) * (1 - Math.exp(-dt * (seg ? 1.9 : abre ? 3 : 2.6)));
    pinta(Math.min(198, v + (v > 170 ? Math.sin(t / 18) * 1.4 : 0)));
    if (visto) requestAnimationFrame(gira);
  }
  if (parado) pinta(72); else { ultimo = performance.now(); requestAnimationFrame(gira); new IntersectionObserver(([e]) => { const a = visto; visto = e.isIntersecting; if (visto && !a) { ultimo = performance.now(); requestAnimationFrame(gira); } }).observe(hero); }
  const pisa = (o) => { seg = o; ac.textContent = o ? "Não solta!" : "Segure para acelerar"; if (parado) pinta(o ? 190 : 72); };
  ac.addEventListener("pointerdown", (e) => { ac.setPointerCapture(e.pointerId); pisa(true); }); ["pointerup", "pointercancel", "blur"].forEach((n) => ac.addEventListener(n, () => pisa(false)));
  ac.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!seg) pisa(true); } }); ac.addEventListener("keyup", () => pisa(false)); ac.addEventListener("contextmenu", (e) => e.preventDefault());
  // Câmbio: a bola só anda pelos trilhos
  const G = JSON.parse($("#g").textContent), gr = $(".grelha"), bola = $("[data-bola]"), COL = [120, 300, 480], MEIO = 260, FORCA = [2, 4, 6, 8, 10, 1];
  let bx = 120, by = 430, atual = -1, anim = 0;
  const poe = (x, y) => { bx = x; by = y; bola.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
  $$(".leds i").forEach((l, i) => l.style.setProperty("--i", i));
  function mostra(i) {
    if (i === atual) return; atual = i; const [m, n, d, int, h] = G[i];
    $("[data-bt]").textContent = m; $("[data-nome]").textContent = n; $("[data-desc]").textContent = d; $("[data-int]").textContent = int;
    $("[data-hor]").innerHTML = h.map((x) => `<li>${x}</li>`).join(""); const b = $("[data-exp]"); b.textContent = "Experimentar " + (n === "HIIT" ? n : n.toLowerCase()); b.onclick = () => pedir(`Quero experimentar ${n === "HIIT" ? "o HIIT" : "uma aula de " + n.toLowerCase()}.`);
    $$(".leds i").forEach((l, k) => (l.className = k < FORCA[i] ? (k > 6 ? "x v" : "x") : "")); $$(".mar").forEach((e, k) => e.setAttribute("aria-pressed", k === i));
  }
  function engata(i) {
    const x = G[i][5], y = G[i][6], P = [[bx, by]]; if (Math.abs(x - bx) > 1) P.push([bx, MEIO], [x, MEIO]); P.push([x, y]); mostra(i);
    if (parado) return poe(x, y);
    const S = P.slice(1).map((p, k) => Math.hypot(p[0] - P[k][0], p[1] - P[k][1])), T = S.reduce((a, b) => a + b, 0) || 1, t0 = performance.now(), D = 160 + T * 0.55, id = ++anim;
    (function f(t) { if (id !== anim) return; const p = Math.min(1, Math.max(0, (t - t0) / D)); let d = (1 - (1 - p) ** 3) * T, k = 0; while (k < S.length - 1 && d > S[k]) d -= S[k++]; const r = S[k] ? Math.min(1, d / S[k]) : 1; poe(P[k][0] + (P[k + 1][0] - P[k][0]) * r, P[k][1] + (P[k + 1][1] - P[k][1]) * r); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  $$(".mar").forEach((e, i) => { e.onclick = () => engata(i); e.onkeydown = (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); engata(i); } }; });
  let pega = false; const perto = (x) => COL.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  bola.addEventListener("pointerdown", (e) => { pega = true; anim++; bola.setPointerCapture(e.pointerId); });
  bola.addEventListener("pointermove", (e) => { if (!pega) return; const m = gr.getScreenCTM(), x = Math.max(120, Math.min(480, (e.clientX - m.e) / m.a)), y = Math.max(90, Math.min(430, (e.clientY - m.f) / m.d)); const c = perto(bx); if (Math.abs(by - MEIO) < 26) { if (Math.abs(y - MEIO) < 45) poe(x, MEIO); else poe(perto(x), y); } else poe(c, y); });
  const solta = () => { if (!pega) return; pega = false; const c = perto(bx); engata(G.findIndex((g) => g[5] === c && g[6] === (by < MEIO ? 90 : 430))); };
  bola.addEventListener("pointerup", solta); bola.addEventListener("pointercancel", solta); poe(120, 430); mostra(1);
  // Primeira volta: o ponto corre a pista com a rolagem
  const pi = $(".pi__c"), LEN = pi.getTotalLength(), carro = $("[data-carro]"), et = $$(".volta li"), sv = $(".pista");
  function volta() { const r = sv.getBoundingClientRect(), p = parado ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.8 - r.top) / (innerHeight * 0.62))), q = pi.getPointAtLength(p * LEN); carro.setAttribute("transform", `translate(${q.x} ${q.y})`); pi.style.strokeDasharray = `${p * 100} 200`; et.forEach((e, i) => e.classList.toggle("x", p > i * 0.25 + 0.02)); }
  addEventListener("scroll", rola, { passive: true }); addEventListener("resize", volta); rola();
  // Relógio ao vivo
  const rodas = $$(".odo i"), hora = () => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(new Date()).replace(/\D/g, "").split("").forEach((n, i) => (rodas[i].style.transform = `translateY(${-1.16 * n}em)`));
  hora(); setInterval(hora, 1000);
})();
