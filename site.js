(function () {
  var S = window.SITE, CARROS = window.CARROS || [];
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var atual = CARROS.filter(function (c) { return c.destaque; })[0] || CARROS[0];

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icone(id) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), u = document.createElementNS(ns, "use");
    s.setAttribute("aria-hidden", "true");
    u.setAttribute("href", "#i-" + id);
    s.appendChild(u);
    return s;
  }
  function falta(texto) {
    var p = el("p", "falta");
    p.appendChild(el("b", null, "falta"));
    p.appendChild(document.createTextNode(texto));
    return p;
  }
  function num(n) { return n.toLocaleString("pt-BR"); }
  function whats(msg) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg); }
  function aba(a, href) { a.href = href; a.target = "_blank"; a.rel = "noopener"; }
  function nomeDe(c) { return c.modelo + " " + c.ano; }
  function kmDe(c) { return c.km == null ? "" : num(c.km) + " km"; }
  function precoDe(c) { return S.mostrarPreco && c.preco != null ? "R$ " + num(c.preco) : "Consulte o preço"; }
  function caminho(c, arq) { return "fotos/" + c.id + "/" + arq; }
  function legendaDe(c, arq) { return (c.legendas && c.legendas[arq]) || ""; }
  function frases(t) { return (t || "").split(/\.\s+/).map(function (x) { return x.replace(/\.$/, ""); }).filter(Boolean); }
  function limpar(e) { while (e.firstChild) e.removeChild(e.firstChild); }

  // ---------- ajustes: letra e modo escuro (o site sempre abre no claro) ----------
  var raiz = document.documentElement, botaoTema = $("tema"), botaoLetra = $("letra");
  function ajustes() {
    var escuro = raiz.dataset.tema === "escuro", letra = Number(raiz.dataset.letra) || 0;
    botaoTema.textContent = escuro ? "Modo claro" : "Modo escuro";
    botaoTema.setAttribute("aria-pressed", String(escuro));
    botaoLetra.textContent = letra === 2 ? "Letra normal" : "Aumentar letra";
    document.querySelector('meta[name="theme-color"]').content = escuro ? "#0A1222" : "#F3F6FA";
  }
  botaoTema.addEventListener("click", function () {
    raiz.dataset.tema = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
    ajustes();
  });
  botaoLetra.addEventListener("click", function () {
    raiz.dataset.letra = String(((Number(raiz.dataset.letra) || 0) + 1) % 3);
    try { localStorage.setItem("letra", raiz.dataset.letra); } catch (e) {}
    ajustes();
  });
  document.querySelector(".ajustes").hidden = false;
  ajustes();

  // ---------- dar a volta no carro ----------
  var palco = $("palco"), giro = $("giro"), enche = $("enche"), legendaEl = $("legenda"), controle = $("controle");
  var frames = [], imgs = [], N = 0, p = 0, alvo = 0, raf = 0, tocou = false, ativo = false, ultimo = -1, arrasto = null;
  var DESLOCA = 2.5; // quanto a foto desliza (em %) enquanto troca

  function suave(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function pintar() {
    var n = Math.floor(p), t = p - n;
    if (n >= N - 1) { n = N - 1; t = 0; }
    for (var i = 0; i < N; i++) {
      var o = 0, x = 0;
      if (i === n) { o = 1; x = -t * DESLOCA; }
      else if (i === n + 1) { o = suave(0.28, 0.72, t); x = (1 - t) * DESLOCA; }
      else x = i < n ? -DESLOCA : DESLOCA;
      imgs[i].style.opacity = o;
      // na troca de ângulo a foto desfoca um pouco, como quem vira a cabeça; isso esconde a sobreposição
      var desf = calmo || (i !== n && i !== n + 1) ? 0 : Math.sin(Math.PI * t) * 3.5;
      imgs[i].style.filter = desf < 0.4 ? "none" : "blur(" + desf.toFixed(1) + "px)";
      imgs[i].style.transform = calmo ? "none" : "translate3d(" + x + "%,0,0) scale(1.06)";
    }
    var idx = Math.round(p);
    if (idx !== ultimo) {
      ultimo = idx;
      imgs.forEach(function (im, i) { im.setAttribute("aria-hidden", i === idx ? "false" : "true"); });
      var l = legendaDe(atual, frames[idx]);
      legendaEl.textContent = N > 1 ? (idx + 1) + " de " + N + (l ? " · " + l : "") : l;
      giro.setAttribute("aria-valuetext", l || (idx + 1) + " de " + N);
    }
    if (!ativo) { giro.value = N > 1 ? (p / (N - 1)) * 500 : 0; document.querySelector(".giro").style.setProperty("--f", N > 1 ? p / (N - 1) : 0); }
  }
  var antes = 0;
  function passo(agora) {
    var d = alvo - p, dt = antes ? Math.min(agora - antes, 200) : 16;
    antes = agora;
    if (calmo || Math.abs(d) < 0.002) { p = alvo; pintar(); raf = 0; antes = 0; return; }
    p += d * (1 - Math.exp(-dt / 75)); // acompanha o tempo, não os quadros
    pintar();
    raf = requestAnimationFrame(passo);
  }
  function ir(v) {
    alvo = Math.max(0, Math.min(N - 1, v));
    if (calmo && !ativo) alvo = Math.round(alvo);
    if (!raf) raf = requestAnimationFrame(passo);
  }
  function tocar() { tocou = true; }

  giro.addEventListener("input", function () {
    tocar();
    var f = giro.value / 500;
    document.querySelector(".giro").style.setProperty("--f", f);
    ir(f * (N - 1));
  });
  giro.addEventListener("change", function () { ativo = false; ir(Math.round(alvo)); });
  ["pointerdown", "touchstart", "mousedown"].forEach(function (ev) { giro.addEventListener(ev, function () { ativo = true; tocar(); }, { passive: true }); });
  ["pointerup", "pointercancel", "touchend", "touchcancel", "blur"].forEach(function (ev) { giro.addEventListener(ev, function () { ativo = false; ir(Math.round(alvo)); }); });
  giro.addEventListener("keydown", function (e) {
    var m = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
    if (e.key in m) { e.preventDefault(); tocar(); ir(Math.round(alvo) + m[e.key]); }
    if (e.key === "Home") { e.preventDefault(); ir(0); }
    if (e.key === "End") { e.preventDefault(); ir(N - 1); }
  });

  // também dá para arrastar a própria foto; um toque ampliar
  palco.addEventListener("pointerdown", function (e) {
    if (e.button > 0 || N < 1) return;
    arrasto = { x: e.clientX, p: alvo, mov: false };
    try { palco.setPointerCapture(e.pointerId); } catch (x) {}
  });
  palco.addEventListener("pointermove", function (e) {
    if (!arrasto) return;
    var dx = e.clientX - arrasto.x;
    if (Math.abs(dx) > 6) arrasto.mov = true;
    if (arrasto.mov && N > 1) { tocar(); ir(arrasto.p - (dx / palco.clientWidth) * 3.2); }
  });
  function soltar(e) {
    if (!arrasto) return;
    var a = arrasto; arrasto = null;
    if (a.mov) ir(Math.round(alvo));
    else if (e.type === "pointerup") abrirGaleria(atual, indiceNaGaleria(Math.round(alvo)));
  }
  palco.addEventListener("pointerup", soltar);
  palco.addEventListener("pointercancel", soltar);

  function montarVolta(c) {
    limpar(palco); imgs = [];
    frames = (c.volta && c.volta.length ? c.volta : c.fotos) || [];
    N = frames.length; p = alvo = 0; ultimo = -1; tocou = false;
    cancelAnimationFrame(raf); raf = 0;
    if (!N) {
      var s = el("div", "sem-foto"); s.appendChild(falta("foto do carro"));
      palco.appendChild(s); controle.hidden = true; legendaEl.textContent = ""; return;
    }
    frames.forEach(function (arq, i) {
      var im = el("img");
      im.src = caminho(c, arq);
      im.alt = nomeDe(c) + (legendaDe(c, arq) ? ", " + legendaDe(c, arq) : "");
      im.width = 1280; im.height = 960;
      im.decoding = "async";
      if (i > 0) im.loading = "eager";
      im.draggable = false;
      palco.appendChild(im);
      imgs.push(im);
    });
    controle.hidden = N < 2;
    var paradas = $("paradas"); limpar(paradas);
    for (var i = 0; i < N; i++) { var b = el("b"); b.style.left = (N > 1 ? i / (N - 1) * 100 : 0) + "%"; paradas.appendChild(b); }
    giro.value = 0;
    pintar();
  }
  function indiceNaGaleria(i) { var k = atual.fotos.indexOf(frames[i]); return k < 0 ? 0 : k; }

  // um empurrãozinho no começo mostra o que o botão faz
  var empurrou = false;
  if (window.IntersectionObserver && !calmo) {
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting || empurrou || N < 2) return;
      empurrou = true; o.disconnect();
      setTimeout(function () { if (!tocou) ir(1); }, 600);
      setTimeout(function () { if (!tocou) ir(0); }, 1900);
    }, { threshold: 0.6 }).observe(palco);
  }

  // ---------- o carro na tela ----------
  var vigia;
  function mostrarCarro(c) {
    atual = c;
    $("nome-carro").textContent = c.modelo;
    $("versao").textContent = [c.marca, c.versao].filter(Boolean).join(" · ");
    $("resumo").textContent = [c.ano, kmDe(c), c.cor, c.combustivel].filter(Boolean).join(" · ");
    $("preco").textContent = precoDe(c);
    var dp = $("data-preco"); limpar(dp);
    if (S.mostrarPreco && c.preco != null) {
      if (S.dataPreco) dp.textContent = "Preço de " + S.dataPreco;
      else if (S.rascunho) dp.appendChild(falta("data do preço"));
    }
    dp.hidden = !dp.firstChild && !dp.textContent;
    var ul = $("condicoes"); limpar(ul);
    frases(c.chamada).forEach(function (t) { var li = el("li"); li.appendChild(icone("check")); li.appendChild(el("span", null, t)); ul.appendChild(li); });
    var msgCurta = "Oi, Victor! Vi o " + nomeDe(c) + " no seu site e quero saber mais.";
    aba($("chamar"), whats(msgCurta));
    $("carro-form").textContent = nomeDe(c);
    $("barra-nome").textContent = c.modelo;
    $("barra-preco").textContent = precoDe(c);
    aba($("barra-botao"), whats(msgCurta));
    document.title = "Victor Dias · " + c.modelo + " " + c.ano + " em Indaiatuba";
    montarVolta(c);
    montarDentro(c);
    montarFila();
    montarMensagem();
    ligarBarra();
  }

  function montarDentro(c) {
    var volta = c.volta || [];
    var resto = volta.length ? (c.fotos || []).filter(function (a) { return volta.indexOf(a) < 0; }) : [];
    var trilho = $("trilho"); limpar(trilho);
    resto.forEach(function (arq) {
      var fig = el("figure"), b = el("button"), im = el("img");
      b.type = "button";
      b.setAttribute("aria-label", "Ampliar: " + (legendaDe(c, arq) || "foto"));
      im.src = caminho(c, arq); im.alt = legendaDe(c, arq) || nomeDe(c); im.loading = "lazy"; im.width = 1280; im.height = 960;
      b.appendChild(im);
      b.addEventListener("click", function () { abrirGaleria(c, c.fotos.indexOf(arq)); });
      fig.appendChild(b);
      if (legendaDe(c, arq)) fig.appendChild(el("figcaption", null, legendaDe(c, arq)));
      trilho.appendChild(fig);
    });
    trilho.hidden = !resto.length;
    $("t-dentro").textContent = resto.length ? "Por dentro" : "O que vem no carro";
    $("t-itens").hidden = !resto.length;
    var itens = $("itens"); limpar(itens);
    (c.itens || []).forEach(function (t) { var li = el("li"); li.appendChild(icone("check")); li.appendChild(el("span", null, t)); itens.appendChild(li); });
    $("bloco-itens").hidden = !(c.itens && c.itens.length);
    var g = $("garantia"); limpar(g);
    if (S.garantia) { g.appendChild(el("h3", null, "A garantia")); g.appendChild(el("p", null, S.garantia)); }
    else if (S.rascunho) g.appendChild(falta("o que a garantia da loja cobre e por quanto tempo"));
    g.hidden = !g.firstChild;
    $("dentro").hidden = !resto.length && !(c.itens && c.itens.length) && g.hidden;
  }

  // lista de carros: aparece com mais de um carro
  function montarFila() {
    var sec = $("carros"), fila = $("fila"); limpar(fila);
    var varios = CARROS.length > 1;
    sec.hidden = !(varios || (S.rascunho && CARROS.length === 1));
    $("ver-outros").hidden = !varios;
    if (!varios) {
      var v = el("div", "cartao vazio"); v.appendChild(falta("os outros carros do Victor. Cada carro novo é um bloco em carros.js"));
      fila.appendChild(v); return;
    }
    CARROS.forEach(function (c) {
      var b = el("button", "cartao");
      b.type = "button";
      b.setAttribute("aria-label", c === atual ? c.modelo + ", está na tela" : "Ver o " + nomeDe(c));
      if (c === atual) b.setAttribute("aria-current", "true");
      var capa = c.capa || (c.fotos && c.fotos[0]);
      if (capa) { var im = el("img"); im.src = caminho(c, capa); im.alt = ""; im.loading = "lazy"; im.width = 640; im.height = 480; b.appendChild(im); }
      else { var s = el("div", "sem-foto"); s.appendChild(falta("foto")); b.appendChild(s); }
      var d = el("div", "dados");
      d.appendChild(el("h3", null, c.modelo));
      d.appendChild(el("small", null, [c.ano, kmDe(c)].filter(Boolean).join(" · ")));
      d.appendChild(el("span", "p", precoDe(c)));
      b.appendChild(d);
      b.addEventListener("click", function () {
        if (c === atual) { $("topo").scrollIntoView({ behavior: calmo ? "auto" : "smooth" }); return; }
        mostrarCarro(c);
        $("topo").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
      });
      fila.appendChild(b);
    });
  }

  // ---------- ferramenta: marca o que quer saber, a mensagem sai pronta ----------
  var form = $("form"), opcoes = Array.prototype.slice.call(form.querySelectorAll('input[name="quero"]')), usado = $("usado");
  function digitos(v) { return v.replace(/\D/g, ""); }
  function textoUsado() {
    var f = form.elements, m = f.modelo.value.trim(), a = digitos(f.ano.value), k = digitos(f.km.value);
    var partes = [];
    if (m) partes.push(m);
    if (a) partes.push(a);
    if (k) partes.push(num(Number(k)) + " km");
    return partes.join(", ");
  }
  function mensagem() {
    var nome = nomeDe(atual), marcados = opcoes.filter(function (o) { return o.checked; });
    if (!marcados.length) return "Oi, Victor! Vi o " + nome + " no seu site e quero saber mais.";
    var linhas = ["Oi, Victor! Vi o " + nome + " no seu site.", "Quero saber sobre:"];
    marcados.forEach(function (o) {
      var t = o.dataset.msg;
      if (o.value === "troca") { var u = textoUsado(); if (u) t += " (meu usado: " + u + ")"; }
      linhas.push("- " + t);
    });
    var n = form.elements.nome.value.trim();
    if (n) linhas.push("Meu nome é " + n + ".");
    return linhas.join("\n");
  }
  function montarMensagem() {
    usado.hidden = !form.querySelector('input[value="troca"]').checked;
    var m = mensagem();
    $("previa").textContent = m;
    aba($("enviar"), whats(m));
  }
  form.addEventListener("input", montarMensagem);
  form.addEventListener("change", montarMensagem);
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  // ---------- Victor, onde ele está ----------
  var fv = $("foto-victor");
  if (S.fotoVictor) { var iv = el("img"); iv.src = S.fotoVictor; iv.alt = "Victor Dias"; fv.appendChild(iv); }
  else if (S.rascunho) fv.appendChild(falta("foto do Victor"));
  fv.hidden = !fv.firstChild;

  var end = $("endereco"); limpar(end);
  (S.endereco || []).forEach(function (l, i) { if (i) end.appendChild(document.createElement("br")); end.appendChild(document.createTextNode(l)); });
  aba($("mapa"), S.mapa);
  var ig = $("instagram"); aba(ig, "https://www.instagram.com/" + S.instagram + "/"); ig.textContent = "@" + S.instagram + " no Instagram";
  var hr = $("horario"); limpar(hr);
  if (S.horario) hr.textContent = S.horario; else if (S.rascunho) hr.appendChild(falta("horário de atendimento"));
  hr.hidden = !hr.firstChild && !hr.textContent;
  var fl = $("ficha-loja");
  if (atual && atual.link) { var al = el("a", null, "Ver a ficha completa deste carro na loja"); aba(al, atual.link); fl.appendChild(al); }

  // ---------- barra fixa ----------
  var barra = $("barra");
  function ligarBarra() {
    if (vigia) vigia.disconnect();
    barra.classList.remove("visivel"); barra.inert = true;
    if (!window.IntersectionObserver) return;
    vigia = new IntersectionObserver(function (e) {
      var mostra = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
      barra.classList.toggle("visivel", mostra); barra.inert = !mostra;
    });
    vigia.observe($("chamar"));
  }

  // ---------- galeria ampliada ----------
  var gal = $("galeria"), grande = gal.querySelector("img"), leg = gal.querySelector(".gal-legenda"), gc, gp = 0;
  function mostrar(passo) {
    gp = (gp + passo + gc.fotos.length) % gc.fotos.length;
    var arq = gc.fotos[gp];
    grande.src = caminho(gc, arq);
    grande.alt = legendaDe(gc, arq) || nomeDe(gc);
    leg.textContent = (gp + 1) + " de " + gc.fotos.length + (legendaDe(gc, arq) ? " · " + legendaDe(gc, arq) : "");
  }
  function abrirGaleria(c, i) { gc = c; gp = i || 0; mostrar(0); gal.showModal(); }
  gal.querySelector(".fechar").addEventListener("click", function () { gal.close(); });
  Array.prototype.forEach.call(gal.querySelectorAll("[data-passo]"), function (b) { b.addEventListener("click", function () { mostrar(Number(b.dataset.passo)); }); });
  gal.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") mostrar(-1); if (e.key === "ArrowRight") mostrar(1); });
  var ix = null;
  grande.addEventListener("touchstart", function (e) { ix = e.touches[0].clientX; }, { passive: true });
  grande.addEventListener("touchend", function (e) {
    if (ix == null) return;
    var d = e.changedTouches[0].clientX - ix;
    if (Math.abs(d) > 40) mostrar(d > 0 ? -1 : 1);
    ix = null;
  });

  if (atual) mostrarCarro(atual);
  else { $("nome-carro").textContent = "Carros chegando"; $("palco").hidden = true; }
  window.volta = { ir: function (v) { tocar(); ir(v); }, posicao: function () { return p; } }; // para os testes
})();
