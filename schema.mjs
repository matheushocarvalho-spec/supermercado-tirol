export const scores = [
  "Experiência geral",
  "Atendimento dos funcionários",
  "Atendimento nos caixas",
  "Preços dos produtos",
  "Organização da loja",
  "Limpeza",
  "Variedade de produtos",
  "Qualidade do hortifrúti",
  "Qualidade da padaria",
  "Qualidade do açougue",
];
export const reasons = [
  "Elogio",
  "Reclamação",
  "Sugestão",
  "Dúvida",
  "Problema com atendimento",
  "Problema com produto",
  "Outros assuntos",
];
export const forms = {
  avaliar: [
    "Queremos ouvir você! Avalie sua experiência.",
    "Obrigado por avaliar o Supermercado Tirol! Sua opinião é muito importante para continuarmos melhorando.",
    Object.fromEntries([
      ...scores.map((s, i) => [s, i ? "stars?" : "stars"]),
      ["O que mais gostou na loja?", "area?"],
      ["O que podemos melhorar?", "area?"],
      ["Nome", "text?"],
      ["WhatsApp", "tel?"],
      ["Autoriza contato da equipe?", ["Não", "Sim"]],
    ]),
  ],
  sugerir: [
    "Sentiu falta de algum produto? Conte para nós!",
    "Obrigado pela sugestão! Vamos encaminhar sua ideia para nossa equipe responsável.",
    {
      Produto: "text",
      Marca: "text?",
      Categoria: [
        "Mercearia",
        "Bebidas",
        "Hortifrúti",
        "Açougue",
        "Padaria",
        "Limpeza",
        "Higiene pessoal",
        "Congelados",
        "Pet",
        "Outros",
      ],
      "Comentário adicional": "area?",
      Nome: "text?",
    },
  ],
  contato: [
    "Fale com o Supermercado Tirol",
    "Recebemos sua mensagem. Obrigado pelo contato!",
    {
      Motivo: reasons,
      Nome: "text",
      WhatsApp: "tel",
      "E-mail": "email?",
      Assunto: "text",
      Descrição: "area",
      Imagem: "file?",
    },
  ],
  vagas: [
    "Trabalhe conosco",
    "Currículo recebido. Obrigado pelo interesse!",
    {
      Nome: "text",
      WhatsApp: "tel",
      Cargo: "text",
      "Currículo em PDF": "file",
    },
  ],
};
export const statuses = (k) =>
  k === "sugerir"
    ? [
        "Recebida",
        "Em análise",
        "Produto aprovado",
        "Produto disponível",
        "Não será trabalhado",
      ]
    : ["Pendente", "Em atendimento", "Resolvida"];
export const settings = [
  "WhatsApp geral",
  "Instagram",
  "Facebook",
  "Campanha",
  "Vagas abertas",
  ...[1, 2].flatMap((i) =>
    ["Nome", "Endereço", "Horário", "Telefone", "WhatsApp", "Foto"].map(
      (s) => s + " " + i,
    ),
  ),
];
