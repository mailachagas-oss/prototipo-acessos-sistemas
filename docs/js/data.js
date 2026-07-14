/* =====================================================================
   DADOS FICTÍCIOS · Protótipo Consulta de Acessos DETRAN-SP
   ---------------------------------------------------------------------
   ATENÇÃO: Todos os dados abaixo são fictícios e gerados apenas para
   demonstração de UX. Nenhuma integração, persistência ou regra de
   negócio real é aplicada.
   ===================================================================== */

(function () {
  // -------- Pools de valores para geração --------
  const nomes = [
    "João da Silva", "Maria Oliveira", "Carlos Eduardo Souza", "Ana Paula Ferreira",
    "Roberto Almeida", "Fernanda Lima", "Paulo Henrique Costa", "Juliana Rodrigues",
    "Marcos Antônio Pereira", "Camila Santos", "Ricardo Gonçalves", "Patrícia Nunes",
    "Eduardo Martins", "Beatriz Carvalho", "Rafael Barbosa", "Larissa Ribeiro",
    "Gustavo Azevedo", "Tatiane Moreira", "André Luiz Ramos", "Vanessa Cardoso",
    "Fábio Teixeira", "Simone Araújo", "Leonardo Pinto", "Aline Correia",
    "Bruno Fernandes", "Cristina Batista", "Diego Monteiro", "Elaine Duarte",
    "Felipe Nogueira", "Gabriela Rocha", "Henrique Cavalcanti", "Isabela Freitas",
    "José Roberto Dias", "Karina Mendes", "Luciano Farias", "Michele Tavares",
    "Nelson Vieira", "Priscila Campos", "Rodrigo Machado", "Sabrina Lopes",
    "Thiago Barros", "Úrsula Andrade", "Vitor Hugo Melo", "Wesley Fonseca",
    "Yara Cunha", "Alexandre Prado", "Bianca Siqueira", "Caio Menezes",
  ];

  const diretorias = [
    "Administração, Logística, Finanças e RH (DAL)",
    "Assessorias",
    "Atendimento ao Cidadão (DAC)",
    "Controle e Integridade (DCI)",
    "Fiscalização de Trânsito (DFT)",
    "Gestão Regulatória (DGR)",
    "Habilitação e Condutores (DHC)",
    "Segurança Viária (DSV)",
    "Veículos Automotores (DVA)",
  ];

  const localidades = [
    "São Paulo", "Campinas", "Santos", "Ribeirão Preto", "Sorocaba",
    "São José dos Campos", "Bauru", "Presidente Prudente", "Marília",
    "Araçatuba", "São José do Rio Preto", "Piracicaba", "Jundiaí", "Osasco",
    "Guarulhos", "Registro", "Franca", "Araraquara",
  ];

  const orgaos = [
    "DETRAN-SP", "CIRETRAN Campinas", "CIRETRAN Santos", "Poupatempo Sé",
    "Poupatempo Itaquera", "Delegacia Regional", "Secretaria de Trânsito",
    "Unidade Central", "CIRETRAN Bauru", "Posto Avançado Osasco",
  ];

  const gruposSeguranca = [
    "GRP_CONSULTA", "GRP_OPERACAO", "GRP_ADMIN", "GRP_AUDITORIA",
    "GRP_SUPERVISAO", "GRP_CADASTRO", "GRP_RELATORIOS", "GRP_SUPORTE",
  ];

  const finalidades = [
    "Consulta de processos", "Emissão de documentos", "Análise de infrações",
    "Cadastro de veículos", "Auditoria de registros", "Suporte operacional",
    "Gestão de multas", "Emissão de guias", "Manutenção de tabelas",
  ];

  const codigosLocal = [
    "LOC-001 · Central de Processamento",
    "LOC-014 · Atendimento Regional",
    "LOC-027 · Módulo de Habilitação",
    "LOC-033 · Módulo de Veículos",
    "LOC-045 · Fiscalização",
    "LOC-052 · Retaguarda Administrativa",
    "LOC-068 · Terminal de Consulta",
  ];

  // -------- Perfis por sistema --------
  const perfisPorSistema = {
    ecnh:      ["Consulta", "Operador", "Supervisor", "Administrador", "Analista"],
    ecrv:      ["Consulta", "Operador", "Despachante", "Supervisor", "Administrador"],
    evistoria: ["Vistoriador", "Consulta", "Supervisor", "Coordenador"],
    sim:       ["Consulta", "Operador", "Gestor", "Administrador"],
    sev:       ["Consulta", "Operador", "Supervisor"],
    ibm:       ["Desenvolvedor", "Operador", "Analista de Sistemas", "Administrador"],
    mainframe: ["Consulta", "Operação", "Batch", "Administração"],
  };

  // -------- Definição de colunas por sistema (rótulo + campo) --------
  // O campo "nome" é renderizado com avatar; "perfil" é renderizado como badge.
  const sistemas = [
    {
      id: "ecnh", nome: "E-CNH", descricao: "Carteira Nacional de Habilitação",
      icone: "badge", cor: "#0B4DA2",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Perfil de Acesso", campo: "perfil" },
        { label: "Localidade", campo: "localidade" },
      ],
    },
    {
      id: "ecrv", nome: "E-CRV", descricao: "Certificado de Registro de Veículo",
      icone: "receipt_long", cor: "#1565C0",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Perfil de Acesso", campo: "perfil" },
        { label: "Localidade", campo: "localidade" },
      ],
    },
    {
      id: "evistoria", nome: "E-Vistoria", descricao: "Vistoria eletrônica de veículos",
      icone: "fact_check", cor: "#00658E",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Perfil de Acesso", campo: "perfil" },
      ],
    },
    {
      id: "sim", nome: "SIM", descricao: "Sistema Integrado de Multas",
      icone: "desktop_windows", cor: "#5B4B8A",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Órgão", campo: "orgao" },
        { label: "Perfil", campo: "perfil" },
      ],
    },
    {
      id: "sev", nome: "SEV", descricao: "Sistema Eletrônico de Veículos",
      icone: "verified", cor: "#2E7D32",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Perfil", campo: "perfil" },
      ],
    },
    {
      id: "ibm_sispl", nome: "IBM SISPL", descricao: "Plataforma corporativa IBM · SISPL",
      icone: "dns", cor: "#37474F",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Grupo de Segurança", campo: "grupoSeguranca" },
        { label: "Perfil", campo: "perfil" },
      ],
    },
    {
      id: "ibm_sisdev", nome: "IBM SISDEV", descricao: "Plataforma corporativa IBM · SISDEV",
      icone: "dns", cor: "#455A64",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Grupo de Segurança", campo: "grupoSeguranca" },
        { label: "Perfil", campo: "perfil" },
      ],
    },
    {
      id: "mainframe", nome: "Mainframe", descricao: "Ambiente legado corporativo",
      icone: "storage", cor: "#5D4037",
      colunas: [
        { label: "Funcionário", campo: "nome" },
        { label: "Localidade", campo: "codigoLocal" },
      ],
    },
  ];

  // -------- Pools específicos (cenários único x múltiplo) --------
  const localidadesMulti = [
    "CIRETRAN Guarulhos", "Poupatempo Guarulhos", "CIRETRAN Osasco", "Poupatempo Osasco",
    "CIRETRAN Campinas", "Poupatempo Sé", "CIRETRAN Santos", "Poupatempo Itaquera",
  ];
  const perfisEcnh = ["DS", "Funcionário DETRAN", "Supervisor", "Operador", "Consulta"];
  const perfisEvistoria = ["DS", "Administrador Total", "Conferente", "Vistoriador"];
  const orgaosSim = ["18 – DETRAN", "22 – CIRETRAN Campinas", "35 – Poupatempo Sé", "41 – Delegacia Regional", "07 – Secretaria de Trânsito"];
  const perfisSim = ["Sistema", "Consulta", "Gestor", "Operador", "Administrador"];
  // Mainframe: código + localidade combinados (ex.: "P012 - PoupaTempo Santo André")
  const codLocalMainframe = [
    "P012 - PoupaTempo Santo André", "P045 - PoupaTempo Sé", "P078 - PoupaTempo Itaquera",
    "C103 - CIRETRAN Campinas", "C210 - CIRETRAN Santos", "C332 - CIRETRAN Osasco",
    "D330 - Delegacia Regional", "M001 - Central DETRAN",
  ];

  // -------- Utilitários de geração --------
  function pick(arr, i) { return arr[i % arr.length]; }
  function iniciais(nome) {
    const p = nome.trim().split(/\s+/);
    return (p[0][0] + (p[p.length - 1][0] || "")).toUpperCase();
  }
  // Coleta "qtd" itens distintos de um pool a partir de um deslocamento
  function coletar(pool, offset, qtd) {
    const out = [];
    for (let k = 0; k < qtd; k++) out.push(pool[(offset + k) % pool.length]);
    return [...new Set(out)];
  }

  // -------- Geração de ~20 colaboradores por sistema --------
  const QTD_POR_SISTEMA = 20;

  sistemas.forEach((sis, sisIndex) => {
    const usuarios = [];
    for (let i = 0; i < QTD_POR_SISTEMA; i++) {
      const offset = sisIndex * 7 + i * 3;
      const nome = pick(nomes, offset);
      const base = { nome, iniciais: iniciais(nome), diretoria: pick(diretorias, offset + sisIndex) };

      if (sis.id === "ecnh" || sis.id === "ecrv") {
        // Localidade: 0 = N/A · 1 = uma localidade (via Visualizar) · 2 = várias (via Visualizar)
        const cenario = i % 3;
        let localidade;
        if (cenario === 0) localidade = "N/A";
        else if (cenario === 1) localidade = coletar(localidadesMulti, offset, 1); // 1 localidade
        else localidade = coletar(localidadesMulti, offset, 3 + (i % 2));           // 3 ou 4
        usuarios.push({ ...base, perfil: pick(perfisEcnh, offset), localidade });

      } else if (sis.id === "evistoria") {
        // Perfil sempre em lista (Visualizar): ora 1, ora vários
        const perfil = (i % 2 === 0)
          ? coletar(perfisEvistoria, offset, 1)
          : coletar(perfisEvistoria, offset, 2 + (i % 2)); // 2 ou 3
        usuarios.push({ ...base, perfil });

      } else if (sis.id === "sim") {
        // Órgão e Perfil sempre em lista (Visualizar): variando a quantidade
        const cenario = i % 4;
        const qOrgao = (cenario === 1 || cenario === 3) ? 2 + (i % 2) : 1;
        const qPerfil = (cenario === 2 || cenario === 3) ? 2 + (i % 2) : 1;
        const orgao = coletar(orgaosSim, offset + 1, qOrgao);
        const perfil = coletar(perfisSim, offset, qPerfil);
        usuarios.push({ ...base, orgao, perfil });

      } else if (sis.id === "sev") {
        // Perfil sempre em lista (Visualizar): ora 1, ora vários
        const perfil = (i % 2 === 0)
          ? coletar(perfisPorSistema.sev, offset, 1)
          : coletar(perfisPorSistema.sev, offset, 2 + (i % 2));
        usuarios.push({ ...base, perfil });

      } else if (sis.id === "ibm_sispl" || sis.id === "ibm_sisdev") {
        // Grupo de Segurança e Perfil sempre em lista (Visualizar)
        const grupoSeguranca = coletar(gruposSeguranca, offset + 4, 1 + (i % 3));
        const perfil = coletar(perfisPorSistema.ibm, offset, 1 + (i % 2));
        usuarios.push({ ...base, grupoSeguranca, perfil });

      } else if (sis.id === "mainframe") {
        // Localidade (código + localidade) sempre em lista (Visualizar): 1 a 3 itens
        const codigoLocal = coletar(codLocalMainframe, offset + 3, 1 + (i % 3));
        usuarios.push({ ...base, codigoLocal });
      }
    }
    sis.usuarios = usuarios;
  });

  // Exposição global (sem módulos, para abrir direto no navegador)
  window.APP_DATA = {
    sistemas,
    diretorias,
    ultimaAtualizacao: "Hoje às 09:30",
  };
})();
