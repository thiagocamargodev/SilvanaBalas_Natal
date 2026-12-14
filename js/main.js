/* ==========================================================================
   Silvana Balas · Especial de Natal
   js/main.js

   O que este arquivo faz:
   1. Guarda as configurações editáveis (WhatsApp, nomes dos kits, link do Google)
   2. Monta a mensagem do pedido e atualiza a prévia, o total e o aviso de status
   3. Valida o formulário e abre o WhatsApp com a mensagem pronta

   Ele depende dos ids e das classes que existem em index.html.
   ========================================================================== */
(function () {

  /* ------------------------------------------------------------------
     1. CONFIGURAÇÕES (edite aqui)
     ------------------------------------------------------------------ */

  // Número que recebe os pedidos: DDI + DDD + número, só dígitos.
  var WHATSAPP = "5535997285274";

  // Nome de cada kit, indexado pelo peso em gramas (valor dos botões de kit).
  var KITS = { "150": "Kit Lembrança", "300": "Kit Presente", "500": "Kit Família" };

  // Link de avaliação do Google. Se ficar vazio, o botão "Avaliar no Google" continua escondido.
  var GOOGLE_REVIEW_URL = "https://g.page/r/CYFI-eHhHPJiEBM/review";


  /* ------------------------------------------------------------------
     2. ESTADO E ATALHOS
     ------------------------------------------------------------------ */

  // Atalho para document.getElementById.
  var $ = function (id) { return document.getElementById(id); };

  // Quantidade de kits (o contador de + e −).
  var qty = 1;

  // Caixas de seleção dos sabores.
  var saborBoxes = document.querySelectorAll("input[name=sabor]");

  // Data de hoje no formato AAAA-MM-DD, ajustada ao fuso do usuário.
  // Usada como data mínima do campo "Para quando você precisa?".
  var hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  var hojeISO = hoje.toISOString().slice(0, 10);
  $("data").min = hojeISO;


  /* ------------------------------------------------------------------
     3. FUNÇÕES AUXILIARES
     ------------------------------------------------------------------ */

  // Peso do kit escolhido (150, 300 ou 500), como texto.
  function kitValue() { return document.querySelector("input[name=kit]:checked").value; }

  // Lista de sabores marcados. Usa o texto de data-msg quando existe
  // (ex.: "Maracujá" vira "Maracujá (Bala de Ouro)" na mensagem).
  function sabores() {
    return Array.prototype.filter.call(saborBoxes, function (b) { return b.checked; })
      .map(function (b) { return b.getAttribute("data-msg") || b.value; });
  }

  // Formata gramas: 300 vira "300g" e 1500 vira "1,5 kg".
  function peso(g) {
    if (g >= 1000) return (g / 1000).toString().replace(".", ",") + " kg";
    return g + "g";
  }

  // Converte AAAA-MM-DD em DD/MM/AAAA.
  function dataBR(v) { var p = v.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }

  // Escapa caracteres especiais antes de colocar texto digitado dentro de innerHTML.
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }


  /* ------------------------------------------------------------------
     4. MENSAGEM DO WHATSAPP
     ------------------------------------------------------------------ */

  // Monta o texto do pedido.
  // holes = true  -> modo prévia: o que ainda falta vira uma lacuna entre marcadores
  //                  (\u0001 e \u0002), que o render() transforma em destaque dourado.
  // holes = false -> modo envio: sem lacunas (o formulário já foi validado).
  function build(holes) {
    var nome = $("nome").value.trim(), k = kitValue(), s = sabores();
    var total = peso(parseInt(k, 10) * qty);
    var hole = function (t) { return holes ? "\u0001" + t + "\u0002" : ""; };
    var linhas = [
      "Olá, Silvana Balas!",
      "Meu nome é " + (nome || hole("seu nome")) + ".",
      "Quero encomendar um kit de Natal:",
      "",
      "• Kit: " + KITS[k] + " — " + k + "g",
      "• Sabores: " + (s.length ? s.join(", ") : hole("escolha ao menos um sabor")),
      "• Quantidade: " + qty + (qty === 1 ? " kit" : " kits") + " (" + total + " no total)"
    ];

    // Campos opcionais: só entram na mensagem se foram preenchidos.
    var d = $("data").value, c = $("cartao").value.trim(), o = $("obs").value.trim();
    if (d) linhas.push("• Para o dia: " + dataBR(d));
    if (c) linhas.push("• Mensagem do cartão: " + c);
    if (o) linhas.push("• Observação: " + o);

    linhas.push("", "Pode me confirmar o valor e o prazo? Obrigado(a)!");
    return linhas.join("\n");
  }


  /* ------------------------------------------------------------------
     5. ATUALIZAÇÃO DA TELA
     ------------------------------------------------------------------ */

  // Redesenha tudo o que depende do formulário: contador, total, aviso de status,
  // prévia da mensagem e o estado dos cards de kit. É chamada a cada alteração.
  function render() {
    var k = kitValue(), s = sabores();

    // Contador e caixa de total (peso + sabores escolhidos).
    $("qtd").textContent = qty;
    $("total").innerHTML = "<span><b>" + peso(parseInt(k, 10) * qty) + "</b> de balas artesanais</span><span>" +
      (s.length ? esc(s.join(", ")) : "Escolha os sabores acima") + "</span>";

    // Aviso acima do botão: diz o que falta ou que está tudo pronto.
    var falta = [];
    if (!$("nome").value.trim()) falta.push("seu nome");
    if (!s.length) falta.push("ao menos um sabor");
    var st = $("status"), txt = falta.length ? "Falta: " + falta.join(" e ") + "." : "Tudo pronto. É só enviar.";
    if (st.textContent !== txt) st.textContent = txt; // só troca o texto se mudou (evita leitura repetida por leitor de tela)
    st.className = "status " + (falta.length ? "todo" : "ok");

    // Prévia da mensagem: as lacunas (\u0001 ... \u0002) viram <span class="ph-t">[...]</span>.
    $("msg").innerHTML = esc(build(true)).replace(/\u0001/g, '<span class="ph-t">[').replace(/\u0002/g, "]</span>");

    // Cards de kit: marca o escolhido e troca o texto do botão.
    Array.prototype.forEach.call(document.querySelectorAll(".kit"), function (el) {
      var on = el.getAttribute("data-kit") === k;
      el.setAttribute("data-on", on);
      var b = el.querySelector(".pick");
      b.textContent = on ? "Kit escolhido" : "Escolher este kit";
      b.setAttribute("aria-pressed", on);
    });
  }


  /* ------------------------------------------------------------------
     6. EVENTOS
     ------------------------------------------------------------------ */

  // Botão "Escolher este kit" dos cards: marca o kit no formulário e leva até o pedido.
  Array.prototype.forEach.call(document.querySelectorAll(".pick"), function (b) {
    b.addEventListener("click", function () {
      document.querySelector("input[name=kit][value='" + b.getAttribute("data-pick") + "']").checked = true;
      render();
      $("pedido").scrollIntoView();
    });
  });

  // Qualquer alteração no formulário: limpa o erro do campo que mudou e redesenha.
  $("form").addEventListener("input", function (e) {
    if (e.target.name === "sabor") $("e-sab").textContent = "";
    if (e.target.id === "nome") { $("e-nome").textContent = ""; e.target.removeAttribute("aria-invalid"); }
    if (e.target.id === "data") { $("e-data").textContent = ""; e.target.removeAttribute("aria-invalid"); }
    render();
  });

  // Contador de kits (mínimo 1, máximo 50).
  $("inc").addEventListener("click", function () { qty = Math.min(50, qty + 1); render(); });
  $("dec").addEventListener("click", function () { qty = Math.max(1, qty - 1); render(); });


  /* ------------------------------------------------------------------
     7. ENVIO PARA O WHATSAPP
     ------------------------------------------------------------------ */

  // Ao enviar: valida, e se estiver tudo certo abre o WhatsApp com a mensagem pronta.
  $("form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var primeiro = null; // primeiro campo com erro, para receber o foco

    // Nome é obrigatório.
    if (!$("nome").value.trim()) {
      $("e-nome").textContent = "Diga seu nome para a gente saber com quem falar.";
      $("nome").setAttribute("aria-invalid", "true"); primeiro = $("nome");
    }

    // Pelo menos um sabor.
    if (!sabores().length) {
      $("e-sab").textContent = "Escolha pelo menos um sabor.";
      primeiro = primeiro || document.querySelector("input[name=sabor]");
    }

    // Data (opcional), mas não pode ser anterior a hoje.
    if ($("data").value && $("data").value < hojeISO) {
      $("e-data").textContent = "Escolha uma data a partir de hoje.";
      $("data").setAttribute("aria-invalid", "true"); primeiro = primeiro || $("data");
    }

    if (primeiro) { primeiro.focus(); return; }

    // Tudo certo: abre o WhatsApp. O link de reserva aparece caso o navegador bloqueie a nova aba.
    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(build(false));
    $("fallback").href = url;
    $("sent").hidden = false;
    window.open(url, "_blank", "noopener");
  });


  /* ------------------------------------------------------------------
     8. MÓDULO DE AVALIAÇÃO DO GOOGLE
     ------------------------------------------------------------------ */

  // Mostra o botão "Avaliar no Google" só se houver link configurado.
  if (GOOGLE_REVIEW_URL) {
    var rb = $("review-btn");
    rb.href = GOOGLE_REVIEW_URL;
    rb.hidden = false;
  }


  /* ------------------------------------------------------------------
     9. INÍCIO
     ------------------------------------------------------------------ */

  // Primeiro desenho da tela (prévia, total e status iniciais).
  render();

})();
