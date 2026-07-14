/* =====================================================================
   APP · Protótipo Consulta de Acessos DETRAN-SP
   Painel executivo: um bloco full-width por sistema, com tabela interna,
   altura fixa e scroll próprio. Filtros por Diretoria, Sistema e Usuário.
   Início: Visão Corporativa (Presidente) — toda a Autarquia.
   (Sem backend / sem persistência — apenas manipulação em memória.)
   ===================================================================== */

(function () {
  const { sistemas, diretorias, ultimaAtualizacao } = window.APP_DATA;

  const el = {
    kpiRow: document.getElementById("kpiRow"),
    results: document.getElementById("results"),
    emptyState: document.getElementById("emptyState"),
    filtroDiretoria: document.getElementById("filtroDiretoria"),
    filtroUsuario: document.getElementById("filtroUsuario"),
    btnPesquisar: document.getElementById("btnPesquisar"),
    btnLimpar: document.getElementById("btnLimpar"),
    btnExpandir: document.getElementById("btnExpandir"),
    btnRecolher: document.getElementById("btnRecolher"),
    viewScope: document.getElementById("viewScope"),
    // Multiselect de Sistema
    ms: document.getElementById("msSistema"),
    msTrigger: document.getElementById("msTrigger"),
    msPanel: document.getElementById("msPanel"),
    msLabel: document.getElementById("msLabel"),
    msAll: document.getElementById("msAll"),
    msOptions: document.getElementById("msOptions"),
  };

  // Estado dos filtros — sistema como conjunto de IDs selecionados
  let filtro = {
    diretoria: "todas",
    sistemas: new Set(sistemas.map((s) => s.id)), // inicia com todos
    usuario: "",
  };

  // Estado de expansão dos accordions (por sistema). Default: aberto.
  const estadoAberto = {};
  sistemas.forEach((s) => { estadoAberto[s.id] = true; });

  // Registro de listas para o modal "Visualizar" (reconstruído a cada render)
  let vizSeq = 0;
  let vizStore = {};

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ------------------------------------------------------------------
     Popular o filtro de Diretoria
  ------------------------------------------------------------------ */
  function popularDiretorias() {
    diretorias.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d;
      el.filtroDiretoria.appendChild(opt);
    });
  }

  /* ------------------------------------------------------------------
     Filtragem
  ------------------------------------------------------------------ */
  function usuariosDoSistema(sis) {
    const termo = filtro.usuario.trim().toLowerCase();
    return sis.usuarios.filter((u) => {
      const okDiretoria = filtro.diretoria === "todas" || u.diretoria === filtro.diretoria;
      const okNome = !termo || u.nome.toLowerCase().includes(termo);
      return okDiretoria && okNome;
    });
  }

  function sistemasVisiveis() {
    return sistemas.filter((s) => filtro.sistemas.has(s.id));
  }

  /* ------------------------------------------------------------------
     Multiselect de Sistema (checkboxes)
  ------------------------------------------------------------------ */
  function construirOpcoesSistema() {
    el.msOptions.innerHTML = sistemas.map((s) => `
      <label class="ms-option">
        <input type="checkbox" class="ms-opt" value="${s.id}" checked />
        <span class="ms-check"></span>
        <span class="ms-opt-dot" style="background:${s.cor}"></span>
        <span class="ms-option__txt">${esc(s.nome)}</span>
      </label>
    `).join("");
  }

  function atualizarLabelSistema() {
    const total = sistemas.length;
    const sel = filtro.sistemas.size;
    if (sel === total) el.msLabel.textContent = "Todos os sistemas";
    else if (sel === 0) el.msLabel.textContent = "Nenhum sistema";
    else if (sel === 1) {
      const id = [...filtro.sistemas][0];
      el.msLabel.textContent = sistemas.find((s) => s.id === id).nome;
    } else el.msLabel.textContent = sel + " sistemas selecionados";

    // Estado do checkbox mestre
    el.msAll.checked = sel === total;
    el.msAll.indeterminate = sel > 0 && sel < total;
  }

  function abrirPainelSistema(abrir) {
    const aberto = abrir ?? el.msPanel.hidden;
    el.msPanel.hidden = !aberto;
    el.ms.classList.toggle("is-open", aberto);
    el.msTrigger.setAttribute("aria-expanded", String(aberto));
  }

  function ligarMultiselect() {
    construirOpcoesSistema();
    atualizarLabelSistema();

    el.msTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      abrirPainelSistema();
    });

    // Marcar/desmarcar todos
    el.msAll.addEventListener("change", () => {
      const marcar = el.msAll.checked;
      filtro.sistemas = new Set(marcar ? sistemas.map((s) => s.id) : []);
      el.msOptions.querySelectorAll(".ms-opt").forEach((c) => { c.checked = marcar; });
      atualizarLabelSistema();
      render();
    });

    // Opções individuais
    el.msOptions.querySelectorAll(".ms-opt").forEach((c) => {
      c.addEventListener("change", () => {
        if (c.checked) filtro.sistemas.add(c.value);
        else filtro.sistemas.delete(c.value);
        atualizarLabelSistema();
        render();
      });
    });

    // Fechar ao clicar fora
    document.addEventListener("click", (e) => {
      if (!el.ms.contains(e.target)) abrirPainelSistema(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") abrirPainelSistema(false);
    });
  }

  /* ------------------------------------------------------------------
     Indicadores executivos (dinâmicos conforme os filtros)
  ------------------------------------------------------------------ */
  function renderKpis() {
    // Considera todos os sistemas (o filtro de Sistema não altera os totais globais)
    const nomesUnicos = new Set();
    const perfisUnicos = new Set();
    let totalAcessos = 0;

    sistemas.forEach((sis) => {
      sis.usuarios.forEach((u) => {
        if (filtro.diretoria !== "todas" && u.diretoria !== filtro.diretoria) return;
        nomesUnicos.add(u.nome);
        const perfilList = Array.isArray(u.perfil) ? u.perfil : (u.perfil ? [u.perfil] : []);
        perfilList.forEach((p) => perfisUnicos.add(sis.id + "::" + p));
        totalAcessos++;
      });
    });

    void nomesUnicos;
    void perfisUnicos;

    const kpis = [
      { label: "Colaboradores", valor: totalAcessos.toLocaleString("pt-BR"), icone: "groups" },
      { label: "Sistemas", valor: String(sistemas.length), icone: "dns" },
      { label: "Última atualização", valor: ultimaAtualizacao, tipo: "texto", icone: "update" },
    ];

    el.kpiRow.innerHTML = kpis.map((k) => `
      <article class="kpi-card">
        <span class="material-symbols-rounded kpi-card__icon">${k.icone}</span>
        <div class="kpi-card__value ${k.tipo === "texto" ? "kpi-card__value--text" : ""}">${esc(k.valor)}</div>
        <div class="kpi-card__label">${esc(k.label)}</div>
      </article>
    `).join("");
  }

  /* ------------------------------------------------------------------
     Renderização de uma célula conforme o campo
  ------------------------------------------------------------------ */
  function tituloModal(campo, nome) {
    if (campo === "localidade") return "Localidades de acesso – " + nome;
    if (campo === "perfil") return "Perfis de acesso – " + nome;
    if (campo === "orgao") return "Órgãos vinculados – " + nome;
    if (campo === "grupoSeguranca") return "Grupos de Segurança – " + nome;
    if (campo === "codigoLocal") return "Códigos e localidades de acesso – " + nome;
    return "Detalhes – " + nome;
  }

  // Campos que devem sempre abrir o modal "Visualizar" (mesmo com 1 item)
  const sempreVisualizar = new Set([
    "ecnh:localidade", "ecrv:localidade",
    "evistoria:perfil",
    "sim:orgao", "sim:perfil",
    "sev:perfil",
    "ibm_sispl:grupoSeguranca", "ibm_sispl:perfil",
    "ibm_sisdev:grupoSeguranca", "ibm_sisdev:perfil",
    "mainframe:codigoLocal",
  ]);

  function textoLink(campo) {
    if (campo === "localidade") return "Ver localidades";
    if (campo === "perfil") return "Ver perfis";
    if (campo === "orgao") return "Ver órgãos";
    if (campo === "grupoSeguranca") return "Ver grupos";
    if (campo === "codigoLocal") return "Ver códigos e localidades";
    return "Visualizar";
  }

  function vizLinkHTML(id, campo) {
    return `
      <a class="viz-link" role="button" tabindex="0" data-viz="${id}" aria-haspopup="dialog">
        <span class="material-symbols-rounded">visibility</span>${esc(textoLink(campo))}
      </a>`;
  }

  function celulaHTML(u, campo, sisId) {
    if (campo === "nome") {
      return `
        <td class="cell-nome">
          <span class="row-avatar">${esc(u.iniciais)}</span>
          <span class="row-nome-txt">${esc(u.nome)}</span>
        </td>`;
    }

    const raw = u[campo];

    // Localidade "N/A" (E-CNH / E-CRV) é exibida diretamente, sem link
    if (raw === "N/A") {
      return `<td><span class="cell-na">N/A</span></td>`;
    }

    const list = Array.isArray(raw) ? raw : (raw === undefined || raw === null ? [] : [raw]);
    const sempre = sempreVisualizar.has(sisId + ":" + campo);

    // Sempre-Visualizar, ou múltiplos valores → link "Visualizar" que abre o modal
    if ((sempre && list.length > 0) || list.length > 1) {
      const id = "viz" + (++vizSeq);
      vizStore[id] = { title: tituloModal(campo, u.nome), items: list.slice() };
      return `<td>${vizLinkHTML(id, campo)}</td>`;
    }

    // Valor único
    const single = list.length ? list[0] : "—";
    if (campo === "perfil") return `<td><span class="badge-perfil">${esc(single)}</span></td>`;
    return `<td>${esc(single)}</td>`;
  }

  // Rótulos/ícones das dimensões exibidas no cabeçalho do bloco
  const dimensoes = {
    localidade:     { icone: "place",   sing: "localidade",         plur: "localidades" },
    orgao:          { icone: "domain",  sing: "órgão",              plur: "órgãos" },
    grupoSeguranca: { icone: "shield",  sing: "grupo de segurança", plur: "grupos de segurança" },
    finalidade:     { icone: "task_alt",sing: "finalidade",         plur: "finalidades" },
    codigoLocal:    { icone: "pin",     sing: "código local",       plur: "códigos locais" },
  };

  function contarDistintos(usuarios, campo) {
    return new Set(usuarios.map((u) => u[campo])).size;
  }

  function metaHTML(sis, usuarios) {
    // Apenas a quantidade de colaboradores (contadores de localidades/perfis removidos)
    return `
      <span class="sys-meta">
        <span class="material-symbols-rounded">group</span>
        <strong>${usuarios.length}</strong>&nbsp;colaborador${usuarios.length === 1 ? "" : "es"}
      </span>`;
  }

  /* ------------------------------------------------------------------
     Bloco full-width por sistema (accordion + tabela com scroll interno)
  ------------------------------------------------------------------ */
  function blocoHTML(sis, usuarios) {
    const aberto = estadoAberto[sis.id] !== false; // default: aberto

    const thead = `
      <tr>
        ${sis.colunas.map((c) => `<th>${esc(c.label)}</th>`).join("")}
      </tr>`;

    const tbody = usuarios.length
      ? usuarios.map((u) => `
          <tr>
            ${sis.colunas.map((c) => celulaHTML(u, c.campo, sis.id)).join("")}
          </tr>`).join("")
      : `<tr class="row-empty">
           <td colspan="${sis.colunas.length}">
             <span class="material-symbols-rounded">person_off</span>
             Nenhum colaborador encontrado para os filtros atuais.
           </td>
         </tr>`;

    return `
      <article class="sys-block" data-open="${aberto}" data-sys="${sis.id}">
        <button type="button" class="sys-block__header" aria-expanded="${aberto}">
          <div class="sys-block__icon">
            <span class="material-symbols-rounded">${sis.icone}</span>
          </div>
          <div class="sys-block__titles">
            <div class="sys-block__name">${esc(sis.nome)}</div>
            <div class="sys-block__desc">${esc(sis.descricao)}</div>
            <div class="sys-block__meta">${metaHTML(sis, usuarios)}</div>
          </div>
          <span class="material-symbols-rounded sys-block__chevron">expand_more</span>
        </button>
        <div class="sys-block__body">
          <div class="sys-block__scroll">
            <table class="sys-table">
              <thead>${thead}</thead>
              <tbody>${tbody}</tbody>
            </table>
          </div>
        </div>
      </article>`;
  }

  /* ------------------------------------------------------------------
     Renderização geral
  ------------------------------------------------------------------ */
  function render() {
    renderKpis();

    // Reinicia o registro do modal a cada render
    vizSeq = 0;
    vizStore = {};

    const visiveis = sistemasVisiveis();
    const blocos = visiveis.map((s) => ({ sis: s, users: usuariosDoSistema(s) }));

    // Com busca por usuário, oculta blocos sem correspondência
    const termo = filtro.usuario.trim();
    const blocosRender = termo ? blocos.filter((b) => b.users.length > 0) : blocos;

    if (blocosRender.length === 0) {
      el.results.innerHTML = "";
      el.emptyState.hidden = false;
    } else {
      el.emptyState.hidden = true;
      el.results.innerHTML = blocosRender.map((b) => blocoHTML(b.sis, b.users)).join("");
      ligarAccordions();
      ligarVizLinks();
    }

    // Atualiza o escopo exibido no topo
    el.viewScope.textContent = filtro.diretoria === "todas"
      ? "Visão Corporativa · Autarquia"
      : filtro.diretoria;
  }

  /* ------------------------------------------------------------------
     Accordion
  ------------------------------------------------------------------ */
  function ligarAccordions() {
    el.results.querySelectorAll(".sys-block__header").forEach((head) => {
      head.addEventListener("click", () => {
        const bloco = head.closest(".sys-block");
        const id = bloco.getAttribute("data-sys");
        const novo = !(estadoAberto[id] !== false); // inverte
        estadoAberto[id] = novo;
        bloco.setAttribute("data-open", String(novo));
        head.setAttribute("aria-expanded", String(novo));
      });
    });
  }

  function definirTodos(aberto) {
    sistemas.forEach((s) => { estadoAberto[s.id] = aberto; });
    el.results.querySelectorAll(".sys-block").forEach((bloco) => {
      bloco.setAttribute("data-open", String(aberto));
      const head = bloco.querySelector(".sys-block__header");
      if (head) head.setAttribute("aria-expanded", String(aberto));
    });
  }

  /* ------------------------------------------------------------------
     Modal "Visualizar"
  ------------------------------------------------------------------ */
  const modal = {
    overlay: document.getElementById("modalOverlay"),
    title: document.getElementById("modalTitle"),
    body: document.getElementById("modalBody"),
    close: document.getElementById("modalClose"),
    footerClose: document.getElementById("modalFooterClose"),
  };
  let ultimoFoco = null;

  function abrirModal(dados) {
    if (!dados) return;
    ultimoFoco = document.activeElement;
    modal.title.textContent = dados.title;
    modal.body.innerHTML = `
      <ul class="modal-list">
        ${dados.items.map((it) => `<li>${esc(it)}</li>`).join("")}
      </ul>`;
    modal.overlay.hidden = false;
    document.body.classList.add("modal-open");
    modal.close.focus();
  }

  function fecharModal() {
    modal.overlay.hidden = true;
    document.body.classList.remove("modal-open");
    if (ultimoFoco && typeof ultimoFoco.focus === "function") ultimoFoco.focus();
  }

  function ligarVizLinks() {
    el.results.querySelectorAll(".viz-link").forEach((link) => {
      const abrir = () => abrirModal(vizStore[link.getAttribute("data-viz")]);
      link.addEventListener("click", abrir);
      link.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); }
      });
    });
  }

  modal.close.addEventListener("click", fecharModal);
  modal.footerClose.addEventListener("click", fecharModal);
  modal.overlay.addEventListener("click", (e) => { if (e.target === modal.overlay) fecharModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.overlay.hidden) fecharModal();
  });

  /* ------------------------------------------------------------------
     Filtros
  ------------------------------------------------------------------ */
  function sincronizar() {
    filtro.diretoria = el.filtroDiretoria.value;
    filtro.usuario = el.filtroUsuario.value;
    render();
  }

  function limparFiltros() {
    el.filtroDiretoria.value = "todas";
    el.filtroUsuario.value = "";
    filtro.diretoria = "todas";
    filtro.usuario = "";
    filtro.sistemas = new Set(sistemas.map((s) => s.id));
    el.msAll.checked = true;
    el.msOptions.querySelectorAll(".ms-opt").forEach((c) => { c.checked = true; });
    atualizarLabelSistema();
    render();
  }

  el.btnPesquisar.addEventListener("click", sincronizar);
  el.btnLimpar.addEventListener("click", limparFiltros);
  el.btnExpandir.addEventListener("click", () => definirTodos(true));
  el.btnRecolher.addEventListener("click", () => definirTodos(false));
  el.filtroDiretoria.addEventListener("change", sincronizar);
  el.filtroUsuario.addEventListener("input", sincronizar);
  el.filtroUsuario.addEventListener("keydown", (e) => { if (e.key === "Enter") sincronizar(); });

  /* ------------------------------------------------------------------
     Inicialização — inicia sempre na Visão Corporativa (Todas)
  ------------------------------------------------------------------ */
  popularDiretorias();
  ligarMultiselect();
  render();
})();
