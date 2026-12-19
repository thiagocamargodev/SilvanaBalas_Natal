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

  var listaKits = $("kits-pedido");
  var modeloKit = listaKits.firstElementChild.cloneNode(true);
  var MAX_KITS = 50;
  var kitInicialPreenchido = false;

  // Dias corridos pela data da loja, inclusive quando o cliente está em outro fuso.
  function atualizarPrazo() {
    var partes = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(new Date());
    var local = {};
    partes.forEach(function (p) { local[p.type] = Number(p.value); });
    var inicio = new Date(Date.UTC(local.year, local.month - 1, local.day + 2));
    $("data").min = inicio.toISOString().slice(0, 10);
    $("data-ajuda").textContent = "Primeira data disponível: " + dataBR($("data").min) +
      ". Reserve com pelo menos dois dias de antecedência. A Silvana confirma pelo WhatsApp.";
  }
  atualizarPrazo();
  $("data").addEventListener("focus", atualizarPrazo);
  window.addEventListener("pageshow", atualizarPrazo);


  /* ------------------------------------------------------------------
     3. FUNÇÕES AUXILIARES
     ------------------------------------------------------------------ */

  function kitsDoPedido() {
    return Array.from(listaKits.children, function (item) {
      return {
        tamanho: item.querySelector('[name="kit"]').value,
        sabor: item.querySelector('[name="sabor"]')
      };
    });
  }

  function pesoTotal(kits) {
    return kits.reduce(function (soma, kit) { return soma + Number(kit.tamanho); }, 0);
  }

  function adicionarKit(tamanho) {
    var item = listaKits.firstElementChild;
    // O primeiro card do catálogo preenche a linha inicial se ela ainda estiver vazia.
    if (!tamanho || kitInicialPreenchido || listaKits.children.length !== 1 || item.querySelector('[name="sabor"]').value) {
      if (listaKits.children.length >= MAX_KITS) return;
      item = modeloKit.cloneNode(true);
      listaKits.appendChild(item);
    }
    var seletor = item.querySelector('[name="kit"]');
    if (tamanho) seletor.value = tamanho;
    kitInicialPreenchido = true;
    render();
    seletor.focus();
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
    var nome = $("nome").value.trim();
    var kits = kitsDoPedido();
    var hole = function (t) { return holes ? "\u0001" + t + "\u0002" : ""; };
    var linhas = [
      "Olá, Silvana Balas!",
      "Meu nome é " + (nome || hole("seu nome")) + ".",
      "Quero encomendar para o Natal:",
      "",
      ...kits.map(function (kit, index) {
        return "• " + (index + 1) + ". " + KITS[kit.tamanho] + " (" + peso(Number(kit.tamanho)) +
          ") — " + (kit.sabor.value || hole("escolha o sabor"));
      }),
      "• Total: " + kits.length + (kits.length === 1 ? " kit" : " kits") + " · " + peso(pesoTotal(kits))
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
    var kits = kitsDoPedido();
    var quantidade = kits.length + (kits.length === 1 ? " kit" : " kits");
    var total = quantidade + " · " + peso(pesoTotal(kits));
    if ($("total").textContent !== total) $("total").textContent = total;
    $("add-kit").disabled = kits.length >= MAX_KITS;

    Array.from(listaKits.children).forEach(function (item, index) {
      item.querySelector("legend").textContent = "Kit " + (index + 1);
      var remover = item.querySelector(".kit-remove");
      remover.hidden = kits.length === 1;
      remover.setAttribute("aria-label", "Remover kit " + (index + 1));
    });

    var falta = [];
    if (!$("nome").value.trim()) falta.push("seu nome");
    if (kits.some(function (kit) { return !kit.sabor.value; })) falta.push("o sabor de cada kit");
    var st = $("status"), txt = falta.length ? "Falta: " + falta.join(" e ") + "." : "Tudo pronto. É só enviar.";
    if (st.textContent !== txt) st.textContent = txt;
    st.className = "status " + (falta.length ? "todo" : "ok");

    // Prévia da mensagem: as lacunas (\u0001 ... \u0002) viram <span class="ph-t">[...]</span>.
    $("msg").innerHTML = esc(build(true)).replace(/\u0001/g, '<span class="ph-t">[').replace(/\u0002/g, "]</span>");

    document.querySelectorAll(".kit").forEach(function (card) {
      var tamanho = card.getAttribute("data-kit");
      var escolhido = kits.some(function (kit) { return kit.tamanho === tamanho && kit.sabor.value; });
      card.setAttribute("data-on", escolhido);
      card.querySelector(".pick").disabled = kits.length >= MAX_KITS;
    });
  }

  /* ------------------------------------------------------------------
     6. EVENTOS
     ------------------------------------------------------------------ */

  document.querySelectorAll(".pick").forEach(function (botao) {
    botao.addEventListener("click", function () {
      adicionarKit(botao.getAttribute("data-pick"));
    });
  });

  $("add-kit").addEventListener("click", function () { adicionarKit(); });

  listaKits.addEventListener("click", function (evento) {
    var botao = evento.target.closest(".kit-remove");
    if (!botao || listaKits.children.length === 1) return;
    var item = botao.closest(".kit-order-item");
    var vizinho = item.nextElementSibling || item.previousElementSibling;
    item.remove();
    if (!listaKits.querySelector('[aria-invalid="true"]')) $("e-sab").textContent = "";
    render();
    vizinho.querySelector('[name="kit"]').focus();
  });

  // Qualquer alteração no formulário: limpa o erro do campo que mudou e redesenha.
  $("form").addEventListener("input", function (e) {
    if (e.target.name === "kit") kitInicialPreenchido = true;
    if (e.target.name === "sabor") {
      if (e.target.value) e.target.removeAttribute("aria-invalid");
      if (!listaKits.querySelector('[aria-invalid="true"]')) $("e-sab").textContent = "";
    }
    if (e.target.id === "nome") { $("e-nome").textContent = ""; e.target.removeAttribute("aria-invalid"); }
    if (e.target.id === "data") { $("e-data").textContent = ""; e.target.removeAttribute("aria-invalid"); }
    render();
  });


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

    var semSabor = kitsDoPedido().filter(function (kit) { return !kit.sabor.value; });
    if (semSabor.length) {
      $("e-sab").textContent = "Selecione um sabor para cada kit.";
      semSabor.forEach(function (kit) { kit.sabor.setAttribute("aria-invalid", "true"); });
      primeiro = primeiro || semSabor[0].sabor;
    }

    atualizarPrazo();
    var data = $("data");
    if (data.validity.badInput || data.validity.rangeUnderflow) {
      $("e-data").textContent = data.validity.badInput
        ? "Informe uma data completa ou deixe o campo vazio."
        : "Escolha uma data a partir de " + dataBR(data.min) + ".";
      data.setAttribute("aria-invalid", "true");
      primeiro = primeiro || data;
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
