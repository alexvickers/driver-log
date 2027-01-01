import type { Dict } from "./en";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const pt: Dict = {
  nav: { dashboard: "Resumo", shifts: "Turnos", expenses: "Despesas", settings: "Ajustes", main: "Principal" },

  weekdays: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
  months: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],

  categories: {
    fuel: "Combustível",
    food: "Refeições",
    caffeine: "Café e energéticos",
    maintenance: "Manutenção",
    wash: "Lavagem",
    tolls: "Pedágios",
    other: "Outros",
  },

  common: {
    zeroMoney: "0,00",
    date: "Data",
    delete: "Excluir",
    cancel: "Cancelar",
    history: "Histórico",
    saving: "Salvando…",
  },

  banner: {
    shiftInProgress: (time) => `Turno em andamento · ${time}`,
    endShift: "Encerrar turno →",
    backUp: "Fazer backup →",
    neverBackedUp: (n) =>
      `${plural(n, "Seu registro não tem", `Nenhum dos seus ${n} registros tem`)} backup. ${plural(n, "Ele só existe", "Eles só existem")} neste celular.`,
    notInLastBackup: "Você tem registros que não estão no último backup.",
  },

  dashboard: {
    title: "Driver Log",
    periods: { week: "Esta semana", month: "Este mês", all: "Tudo" },
    netProfit: "Lucro líquido",
    gross: "Bruto",
    expenses: "Despesas",
    distance: "Distância",
    timeDriving: "Tempo dirigindo",
    grossPerKm: "Bruto por km",
    netPerHour: "Líquido por hora",
    costPerKm: "Custo por km",
    shifts: "Turnos",
    caffeine: "Café e energéticos",
    caffeinePerShift: "Café por turno",
    meals: "Refeições",
    mealsPerShift: "Refeições por turno",
    fuel: "Combustível",
    fuelEconomy: "Consumo",
    fuelCostOfWork: "Custo estimado de combustível no trabalho",
    workShare: "Parte dos km no trabalho",
    personalKm: "Km pessoais",
    fuelBasis: (n, allTime) =>
      `Com base em ${n} ${plural(n, "intervalo", "intervalos")} de tanque cheio${
        allTime ? " (de todo o período, já que nenhum fechou neste)" : ""
      }. Km pessoais são o que você rodou fora dos turnos registrados.`,
    fuelEmpty:
      "Registre abastecimentos com a leitura do hodômetro e marque “Tanque cheio” em pelo menos dois deles para ver o consumo e a divisão entre km de trabalho e pessoais.",
    chartTitle: (byMonth) => `Bruto e despesas por ${byMonth ? "mês" : "dia"}`,
  },

  chart: {
    empty: "Ainda não há dados neste período. Adicione um turno ou uma despesa.",
    gross: "Bruto",
    expenses: "Despesas",
    net: "Líquido",
  },

  shifts: {
    title: "Turnos",
    odometerNow: "Hodômetro agora (km)",
    lastEndedAt: (odo) => `O último turno terminou em ${odo}`,
    odoExample: "ex.: 45230",
    startShift: "Iniciar turno",
    inProgress: "Turno em andamento",
    startedAt: (time, odo) => `Iniciado às ${time} · hodômetro ${odo} km`,
    gross: "Ganho bruto (R$)",
    tips: "Gorjetas deste turno (R$)",
    addTip: "Adicionar gorjeta",
    editTip: "Editar gorjeta",
    saveTip: "Salvar gorjeta",
    endShift: "Encerrar turno",
    discardShift: "Descartar turno",
    addManually: "Adicionar um turno anterior manualmente",
    startTime: "Hora de início",
    endTime: "Hora de término",
    odoStart: "Hodômetro no início (km)",
    odoEnd: "Hodômetro no fim (km)",
    saveShift: "Salvar turno",
    empty: "Nenhum turno ainda. Inicie o primeiro acima.",
    inclTips: (amount) => `inclui ${amount} de gorjetas`,
    enterOdoToStart: "Informe a leitura atual do hodômetro para começar.",
    enterOdo: "Informe a leitura atual do hodômetro.",
    enterGross: "Informe o ganho bruto (0 se não houve).",
    endBelowStartWithOdo: (odo) =>
      `O hodômetro final precisa ser igual ou maior que o inicial (${odo} km).`,
    endBelowStart: "O hodômetro final precisa ser igual ou maior que o inicial.",
    tooLong: "Este turno está aberto há mais de 24 horas. Descarte-o e adicione manualmente.",
    saved: "Turno salvo.",
    saveFailed: (reason) => `Não foi possível salvar o turno: ${reason}`,
    enterTip: "Informe o valor da gorjeta.",
    enterTipOrZero: "Informe o valor da gorjeta (0 para remover).",
    tipFailed: (reason) => `Não foi possível salvar a gorjeta: ${reason}`,
    confirmDiscard: "Descartar este turno sem salvar?",
    confirmDelete: "Excluir este turno?",
    missing: {
      date: "Informe a data.",
      gross: "Informe o ganho bruto.",
      start: "Informe a hora de início.",
      end: "Informe a hora de término.",
      o1: "Informe o hodômetro inicial.",
      o2: "Informe o hodômetro final.",
    },
  },

  extras: {
    title: "Combustível do motorista",
    noShift: "Inicie um turno para contar cafeína e cigarros.",
    caffeine: "Cafeína",
    cigarettes: "Cigarros",
    addOne: (what) => `Adicionar um: ${what}`,
    removeOne: (what) => `Remover um: ${what}`,
  },

  expenses: {
    title: "Despesas",
    amount: "Valor (R$)",
    category: "Categoria",
    liters: "Litros",
    odometer: "Hodômetro (km)",
    filledToFull: "Tanque cheio",
    save: "Salvar despesa",
    fuelHint:
      "Litros, hodômetro e “Tanque cheio” são necessários para calcular o consumo. Desmarque a caixa quando não encher o tanque.",
    empty: "Nenhuma despesa ainda. Registre combustível, refeições ou manutenção acima.",
    fullTank: "tanque cheio",
    reimbursed: "reembolsado, não entra na conta",
    confirmDelete: "Excluir esta despesa?",
  },

  settings: { title: "Ajustes" },

  backup: {
    title: "Backup e sincronização",
    onlyOnPhone: "Seus dados existem só neste celular.",
    onlyOnPhoneDetail:
      "Remover o ícone do app da tela de início, limpar os dados do Safari ou perder o celular apaga tudo de vez. Faça backup antes de qualquer uma dessas coisas e guarde o arquivo fora do celular (o iCloud Drive funciona bem).",
    lastBackup: (when, n) =>
      `Último backup: ${when}. ${n} ${plural(n, "registro novo", "registros novos")} desde então.`,
    noBackup: (n) => `Nenhum backup ainda. ${n} ${plural(n, "registro está", "registros estão")} sem backup.`,
    save: "Salvar backup",
    exportCsv: "Exportar CSV",
    restore: "Restaurar backup",
    cancelled: "Backup cancelado. Nada foi salvo.",
    shared: "Backup salvo. Guarde-o fora deste celular, por exemplo no iCloud Drive.",
    downloaded: "Backup baixado no seu aparelho.",
    csvDone: "CSV baixado. Ele serve para planilhas e não pode ser restaurado no app.",
    confirmRestore: "Substituir todos os dados atuais por este backup?",
    restored: (s, e) =>
      `${plural(s, "Restaurado", "Restaurados")} ${s} ${plural(s, "turno", "turnos")} e ${e} ${plural(e, "despesa", "despesas")}.`,
    invalid: "Este arquivo não é um backup válido. Escolha um arquivo JSON salvo pelo Driver Log.",
    shareTitle: "Backup do Driver Log",
  },

  sync: {
    title: "Sincronização na nuvem",
    notConfigured: "Não configurada. Adicione as variáveis do Supabase e publique de novo para ativar.",
    pitch:
      "Entre para manter seus dados seguros na nuvem e em todos os seus aparelhos. Até lá, eles existem só neste celular.",
    email: "E-mail",
    password: "Senha",
    signIn: "Entrar",
    signingIn: "Entrando…",
    signInFailed: "Não foi possível entrar.",
    signedInAs: (email) => `Conectado como ${email}.`,
    syncing: "Sincronizando…",
    lastFailed: "A última sincronização falhou.",
    pending: (n) => `${n} ${plural(n, "alteração aguardando", "alterações aguardando")} envio.`,
    allSaved: (time) => `Todas as alterações salvas na nuvem (${time}).`,
    checking: "Verificando…",
    syncNow: "Sincronizar agora",
    signOut: "Sair",
  },

  language: {
    title: "Idioma",
    auto: "Automático",
    autoHint: "Automático segue o idioma do celular: português se ele estiver em português, inglês nos outros casos.",
  },
};

export default pt;
