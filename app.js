const DEFAULT_STATE = {
  config: {
    churchName: "Ministério Pentecostal Cristo Liberta - MIPCLEB",
    site: "mipcleb.com.br",
    pastorPresidente: "Adonai de Moura Mendes",
    secretariaGeral: "Sabrina do Nascimento Mendes",
    logoDataUrl: "",
    statuteText: "Este cartão será aceito em todo o território Nacional enquanto o portador viver de acordo com a doutrina bíblica e o Estatuto do Ministério Pentecostal Cristo Liberta."
  },
  units: [
    {
      id: "sede-manaus",
      name: "Sede Manaus - AM",
      cnpj: "04.423.321/0001-50",
      address: "Rua Alberto Carreira, 06 C - Nova República. Manaus - AM. CEP: 69077-783",
      city: "Manaus - AM",
      pastorResponsavel: "Adonai de Moura Mendes",
      tesoureiroResponsavel: "Dalva de Moura Mendes"
    },
    {
      id: "filial-boavista",
      name: "Filial Boa Vista - RR",
      cnpj: "04.423.321/0002-30",
      address: "Rua Pedro Aldemar Bantim, 1636 - Dr. Silvio Botelho. Boa Vista - RR. CEP: 69314-543",
      city: "Boa Vista - RR",
      pastorResponsavel: "Loureiro Fernandes Bizerra",
      tesoureiroResponsavel: "Gardênia Alencar da Rocha Fernandes"
    }
  ],
  users: [
    { id: "u1", name: "Pastor Presidente (Adonai - Sede)", role: "admin", allowedUnit: "ALL" },
    { id: "u3", name: "1ª Secretária (Sabrina - Sede)", role: "secretaria", allowedUnit: "ALL" },
    { id: "u4", name: "1ª Tesoureira (Dalva - Sede)", role: "tesouraria", allowedUnit: "ALL" },
    { id: "u2", name: "Pastor Supervisor (Loureiro - Filial RR)", role: "filial_pastor", allowedUnit: "filial-boavista" },
    { id: "u5", name: "Tesoureira Filial (Gardênia - Filial RR)", role: "tesouraria", allowedUnit: "filial-boavista" }
  ],
  categories: {
    entrada: ["Dízimo", "Oferta de Culto", "Oferta Missionária", "Doação / Campanha"],
    saida: ["Água / Energia / Internet", "Aluguel / Manutenção", "Ajuda de Custo / Prebenda", "Material de Limpeza / Expediente", "Missões / Social"]
  },
  members: [
    {
      id: "MIP-2026-001",
      unitId: "sede-manaus",
      nome: "SABRINA DO NASCIMENTO MENDES",
      funcao: "PASTORA / 1ª SECRETÁRIA",
      status: "Ativo",
      cidade: "Manaus - AM",
      expedicao: "2026-09-17",
      pai: "Reinaldo da Silva Lopes",
      mae: "Sandra Maria do Nascimento",
      naturalidade: "Vicente de Carvalho - SP",
      nacionalidade: "Brasileira",
      estadocivil: "Casada",
      nascimento: "1990-03-01",
      whatsapp: "",
      cpf: "982.260.962-00",
      rg: "22305670",
      batismo: "",
      membrodesde: "2001-04-26",
      foto: ""
    },
    {
      id: "MIP-2026-002",
      unitId: "filial-boavista",
      nome: "LOUREIRO FERNANDES BIZERRA",
      funcao: "PASTOR SUPERVISOR",
      status: "Ativo",
      cidade: "Boa Vista - RR",
      expedicao: "2026-09-17",
      pai: "Joaquim Fernandes Bizerra",
      mae: "Maria Auxiliadora Bizerra",
      naturalidade: "Fonte Boa - AM",
      nacionalidade: "Brasileiro",
      estadocivil: "Casado",
      nascimento: "",
      whatsapp: "",
      cpf: "",
      rg: "",
      batismo: "",
      membrodesde: "2026-09-17",
      foto: ""
    }
  ],
  transactions: [],
  avisos: [{ id: 1, unitId: "sede-manaus", text: "Culto de Santa Ceia no próximo domingo às 18h30." }],
  escalas: [{ id: 1, unitId: "sede-manaus", data: "2026-12-27", depto: "Louvor & Recepção", pessoa: "Equipe A / Diáconos" }],
  archive: [{ id: 1, unitId: "sede-manaus", pasta: "Jurídico e Cartório (Estatuto, Atas, CNPJ)", titulo: "Ata Diretoria Gestão 2026-2028", validade: "2028-09-17", fileName: "Ata_MIPCLEB_2026_2028.pdf", fileData: "" }]
};

const WA_BASE = "https://wa." + "me/";

function loadSafeState() {
  try {
    const raw = localStorage.getItem("mipcleb_state_v1");
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      config: { ...DEFAULT_STATE.config, ...(parsed.config || {}) },
      units: DEFAULT_STATE.units,
      users: DEFAULT_STATE.users,
      categories: { ...DEFAULT_STATE.categories, ...(parsed.categories || {}) },
      members: Array.isArray(parsed.members) ? parsed.members : DEFAULT_STATE.members,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      avisos: Array.isArray(parsed.avisos) ? parsed.avisos : [],
      escalas: Array.isArray(parsed.escalas) ? parsed.escalas : [],
      archive: Array.isArray(parsed.archive) ? parsed.archive : []
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

let state = loadSafeState();
let accessScope = "SEDE";
let activeUserId = "u1";
let activeUnitId = "sede-manaus";
let selectedMemberId = state.members[0] ? state.members[0].id : null;
let tempPhotoData = "";
let currentGreetingMember = null;
let db = null;

function showToast(msg) {
  const el = document.getElementById("toast-banner");
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(function() { el.classList.add("hidden"); }, 3000);
}
function compressImageFile(file, maxW, maxH, callback) {
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
      const w = Math.round(img.width * ratio);
      const h = Math.round(img.height * ratio);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      callback(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}


function persistState() {
  try {
    localStorage.setItem("mipcleb_state_v1", JSON.stringify(state));
  } catch (e) {
    showToast("Aviso: imagem muito pesada para memória local. Use foto menor.");
  }
  if (db) {
    db.collection("mipcleb").doc("dados_gerais").set(state).catch(function() {});
  }
}

function generateAuthHash(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  return "AUT-MIP-" + Math.abs(hash).toString(16).toUpperCase().padStart(6, "0");
}

document.addEventListener("DOMContentLoaded", function() {
  bindEvents();
  initSelectors();
  initSignaturePad();
  loadDocTemplate();
  updateCategoryOptions();
  refreshAllUI();

  const savedFb = localStorage.getItem("mipcleb_firebase_cfg");
  if (savedFb) {
    document.getElementById("firebase-config-input").value = savedFb;
    connectFirebase(true);
  }
});

function unlockSystem() {
  const val = (document.getElementById("access-key-input").value || "").trim().toUpperCase();
  const errEl = document.getElementById("access-key-error");
  if (val === "MIP2026SEDE") {
    accessScope = "SEDE";
    document.getElementById("auth-lock-screen").style.display = "none";
    initSelectors();
    activeUserId = "u1";
    activeUnitId = "sede-manaus";
    document.getElementById("active-user-select").value = activeUserId;
    document.getElementById("unit-select").value = activeUnitId;
    document.getElementById("unit-select").disabled = false;
    loadDocTemplate();
    refreshAllUI();
  } else if (val === "MIP2026RR") {
    accessScope = "FILIAL";
    document.getElementById("auth-lock-screen").style.display = "none";
    initSelectors();
    activeUserId = "u2";
    activeUnitId = "filial-boavista";
    document.getElementById("active-user-select").value = activeUserId;
    document.getElementById("unit-select").value = activeUnitId;
    document.getElementById("unit-select").disabled = true;
    const firstFilialMember = state.members.find(function(m) { return m.unitId === "filial-boavista"; });
    if (firstFilialMember) selectedMemberId = firstFilialMember.id;
    loadDocTemplate();
    refreshAllUI();
  } else {
    errEl.classList.remove("hidden");
  }
}

function bindEvents() {
  document.getElementById("btn-unlock-system").addEventListener("click", unlockSystem);
  document.getElementById("access-key-input").addEventListener("keydown", function(e) {
    if (e.key === "Enter") unlockSystem();
  });

  document.querySelectorAll(".tab-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const tabName = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-section").forEach(function(el) { el.classList.add("hidden"); });
      document.getElementById("tab-" + tabName).classList.remove("hidden");
      document.querySelectorAll(".tab-btn").forEach(function(b) {
        b.classList.remove("border-amber-400", "text-amber-300");
        b.classList.add("border-transparent", "text-blue-200");
      });
      btn.classList.add("border-amber-400", "text-amber-300");
      btn.classList.remove("border-transparent", "text-blue-200");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.getElementById("active-user-select").addEventListener("change", function() {
    activeUserId = document.getElementById("active-user-select").value;
    const user = state.users.find(function(u) { return u.id === activeUserId; });
    const unitSel = document.getElementById("unit-select");
    if (user && user.allowedUnit !== "ALL") {
      activeUnitId = user.allowedUnit;
      unitSel.value = activeUnitId;
      unitSel.disabled = true;
    } else if (accessScope === "SEDE") {
      unitSel.disabled = false;
    }
    loadDocTemplate();
    refreshAllUI();
  });

  document.getElementById("unit-select").addEventListener("change", function() {
    if (accessScope === "FILIAL") return;
    activeUnitId = document.getElementById("unit-select").value;
    const firstInUnit = state.members.find(function(m) { return m.unitId === activeUnitId; });
    selectedMemberId = firstInUnit ? firstInUnit.id : null;
    loadDocTemplate();
    refreshAllUI();
  });

  document.getElementById("member-form").addEventListener("submit", saveMember);
  document.getElementById("btn-reset-member").addEventListener("click", resetMemberForm);
    document.getElementById("m-foto").addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 300, 400, function(compressedDataUrl) {
      tempPhotoData = compressedDataUrl;
      showToast("Foto 3x4 otimizada e pronta!");
    });
  });
  document.getElementById("member-search").addEventListener("input", renderMembers);

  document.getElementById("btn-test-qr").addEventListener("click", openQrValidationModal);
  document.getElementById("btn-close-qr").addEventListener("click", function() {
    document.getElementById("qr-modal").classList.add("hidden");
    document.getElementById("qr-modal").classList.remove("flex");
  });
  document.getElementById("btn-print-card").addEventListener("click", function() { printElement("card-print-wrapper"); });

  document.getElementById("btn-close-greeting").addEventListener("click", function() {
    document.getElementById("greeting-modal").classList.add("hidden");
    document.getElementById("greeting-modal").classList.remove("flex");
  });
  document.getElementById("btn-download-greeting").addEventListener("click", downloadGreetingCard);
  document.getElementById("btn-send-greeting-wa").addEventListener("click", sendGreetingWhatsApp);

  document.getElementById("t-tipo").addEventListener("change", updateCategoryOptions);
  document.getElementById("finance-form").addEventListener("submit", addTransaction);
  document.getElementById("btn-export-csv").addEventListener("click", exportFinanceCSV);
  document.getElementById("btn-print-finance").addEventListener("click", printFinanceReportPDF);

  document.getElementById("aviso-form").addEventListener("submit", addAviso);
  document.getElementById("btn-share-avisos").addEventListener("click", shareAvisosWhatsApp);
  document.getElementById("escala-form").addEventListener("submit", addEscala);
  document.getElementById("btn-share-escalas").addEventListener("click", shareEscalasWhatsApp);

  document.getElementById("doc-template").addEventListener("change", loadDocTemplate);
  document.getElementById("doc-sign-mode").addEventListener("change", toggleSignMode);
  document.getElementById("doc-body").addEventListener("input", syncDocPreview);
  document.getElementById("btn-clear-sig").addEventListener("click", clearSigCanvas);
  document.getElementById("btn-apply-sig").addEventListener("click", applyAppSignature);
  document.getElementById("btn-notify-sig").addEventListener("click", notifySignWhatsApp);
  document.getElementById("btn-print-doc").addEventListener("click", function() { printElement("doc-print-box"); });

  document.getElementById("archive-form").addEventListener("submit", addArchiveFile);
  document.getElementById("arc-filter").addEventListener("change", renderArchive);

    document.getElementById("cfg-logo-input").addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 300, 300, function(compressedDataUrl) {
      state.config.logoDataUrl = compressedDataUrl;
      persistState();
      refreshAllUI();
      showToast("Logo otimizada e salva!");
    });
  });
  document.getElementById("btn-save-config").addEventListener("click", function() {
    state.config.churchName = document.getElementById("cfg-church-name").value;
    state.config.pastorPresidente = document.getElementById("cfg-pastor").value;
    state.config.secretariaGeral = document.getElementById("cfg-secretaria").value;
    state.config.statuteText = document.getElementById("cfg-statute").value;
    persistState();
    refreshAllUI();
    showToast("Configurações salvas!");
  });
  document.getElementById("btn-download-backup").addEventListener("click", downloadBackupJSON);
  document.getElementById("input-restore-backup").addEventListener("change", restoreBackupJSON);
  document.getElementById("btn-connect-firebase").addEventListener("click", function() { connectFirebase(false); });
}

function initSelectors() {
  const userSel = document.getElementById("active-user-select");
  const allowedUsers = accessScope === "FILIAL"
    ? state.users.filter(function(u) { return u.allowedUnit === "filial-boavista"; })
    : state.users;
  userSel.innerHTML = allowedUsers.map(function(u) { return '<option value="' + u.id + '">' + u.name + '</option>'; }).join("");
  userSel.value = activeUserId;

  const unitSel = document.getElementById("unit-select");
  const allowedUnits = accessScope === "FILIAL"
    ? state.units.filter(function(u) { return u.id === "filial-boavista"; })
    : state.units;
  unitSel.innerHTML = allowedUnits.map(function(u) { return '<option value="' + u.id + '">' + u.name + '</option>'; }).join("");
  unitSel.value = activeUnitId;
}

function refreshAllUI() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
  const user = state.users.find(function(u) { return u.id === activeUserId; }) || state.users[0];

  document.getElementById("header-church-name").textContent = state.config.churchName;
  document.getElementById("header-unit-info").textContent = unit.name + " | CNPJ: " + unit.cnpj;
  document.getElementById("fin-chart-unit-label").textContent = "Indicadores financeiros de " + unit.name + " (CNPJ: " + unit.cnpj + ")";

  if (state.config.logoDataUrl) {
    document.getElementById("header-logo").src = state.config.logoDataUrl;
    document.getElementById("header-logo").classList.remove("hidden");
    document.getElementById("header-logo-fallback").classList.add("hidden");
    document.getElementById("card-logo").src = state.config.logoDataUrl;
    document.getElementById("card-logo").classList.remove("hidden");
    document.getElementById("card-logo-fallback").classList.add("hidden");
  }

  document.getElementById("cfg-church-name").value = state.config.churchName;
  document.getElementById("cfg-pastor").value = state.config.pastorPresidente;
  document.getElementById("cfg-secretaria").value = state.config.secretariaGeral;
  document.getElementById("cfg-statute").value = state.config.statuteText;

  const canSeeFinance = user.role !== "secretaria";
  document.getElementById("tesouraria-restricted-msg").classList.toggle("hidden", canSeeFinance);
  document.getElementById("tesouraria-content").classList.toggle("hidden", !canSeeFinance);

  renderMembers();
  renderCardPreview();
  renderFinance();
  renderComms();
  renderArchive();
}

function formatDateBR(iso) {
  if (!iso) return "-";
  const parts = iso.split("-");
  return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : iso;
}

function saveMember(e) {
  e.preventDefault();
  const id = document.getElementById("m-id").value || "MIP-" + Date.now().toString().slice(-6);
  const existing = state.members.find(function(m) { return m.id === id; });
  const memberData = {
    id: id,
    unitId: existing ? existing.unitId : activeUnitId,
    nome: document.getElementById("m-nome").value.toUpperCase(),
    funcao: document.getElementById("m-funcao").value.toUpperCase(),
    status: document.getElementById("m-status").value,
    cidade: document.getElementById("m-cidade").value || state.units.find(function(u) { return u.id === activeUnitId; }).city,
    expedicao: document.getElementById("m-expedicao").value,
    pai: document.getElementById("m-pai").value,
    mae: document.getElementById("m-mae").value,
    naturalidade: document.getElementById("m-naturalidade").value,
    nacionalidade: document.getElementById("m-nacionalidade").value,
    estadocivil: document.getElementById("m-estadocivil").value,
    nascimento: document.getElementById("m-nascimento").value,
    whatsapp: document.getElementById("m-whatsapp").value,
    cpf: document.getElementById("m-cpf").value,
    rg: document.getElementById("m-rg").value,
    batismo: document.getElementById("m-batismo").value,
    membrodesde: document.getElementById("m-membrodesde").value,
    foto: tempPhotoData || (existing ? existing.foto : "")
  };

  if (existing) {
    const idx = state.members.findIndex(function(m) { return m.id === id; });
    state.members[idx] = memberData;
  } else {
    state.members.unshift(memberData);
  }
  selectedMemberId = id;
  persistState();
  resetMemberForm();
  refreshAllUI();
  showToast("Membro salvo com sucesso!");
}

function resetMemberForm() {
  document.getElementById("member-form").reset();
  document.getElementById("m-id").value = "";
  tempPhotoData = "";
}

function renderMembers() {
  const q = (document.getElementById("member-search").value || "").toLowerCase();
  const list = state.members.filter(function(m) {
    return m.unitId === activeUnitId && (m.nome.toLowerCase().includes(q) || m.funcao.toLowerCase().includes(q));
  });
  const container = document.getElementById("members-list-container");
  container.innerHTML = list.map(function(m) {
    return '<div class="py-3 flex flex-wrap items-center justify-between gap-2 ' + (m.id === selectedMemberId ? 'bg-blue-50/70 px-2 rounded-lg' : '') + '">' +
      '<div>' +
        '<p class="font-bold text-slate-800">' + m.nome + '</p>' +
        '<p class="text-[11px] text-slate-500">' + m.funcao + ' • <span class="font-semibold ' + (m.status === 'Ativo' ? 'text-emerald-700' : 'text-rose-700') + '">' + m.status + '</span></p>' +
      '</div>' +
      '<div class="flex gap-1.5">' +
        '<button type="button" data-action="card" data-id="' + m.id + '" class="min-h-[36px] px-2.5 py-1 bg-blue-100 text-blue-900 rounded font-semibold">Cartão</button>' +
        '<button type="button" data-action="edit" data-id="' + m.id + '" class="min-h-[36px] px-2.5 py-1 bg-amber-100 text-amber-900 rounded font-semibold">Editar</button>' +
        '<button type="button" data-action="wa" data-id="' + m.id + '" class="min-h-[36px] px-2.5 py-1 bg-green-100 text-green-900 rounded font-semibold">Felicitações WA</button>' +
      '</div>' +
    '</div>';
  }).join("") || '<p class="py-4 text-center text-slate-400">Nenhum membro cadastrado nesta unidade.</p>';

  container.querySelectorAll("button[data-action]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = btn.getAttribute("data-id");
      const act = btn.getAttribute("data-action");
      const m = state.members.find(function(x) { return x.id === id; });
      if (!m) return;
      if (act === "card") {
        selectedMemberId = id;
        renderCardPreview();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (act === "edit") {
        document.getElementById("m-id").value = m.id;
        document.getElementById("m-nome").value = m.nome;
        document.getElementById("m-funcao").value = m.funcao;
        document.getElementById("m-status").value = m.status;
        document.getElementById("m-cidade").value = m.cidade;
        document.getElementById("m-expedicao").value = m.expedicao;
        document.getElementById("m-pai").value = m.pai;
        document.getElementById("m-mae").value = m.mae;
        document.getElementById("m-naturalidade").value = m.naturalidade;
        document.getElementById("m-nacionalidade").value = m.nacionalidade;
        document.getElementById("m-estadocivil").value = m.estadocivil;
        document.getElementById("m-nascimento").value = m.nascimento;
        document.getElementById("m-whatsapp").value = m.whatsapp || "";
        document.getElementById("m-cpf").value = m.cpf;
        document.getElementById("m-rg").value = m.rg;
        document.getElementById("m-batismo").value = m.batismo;
        document.getElementById("m-membrodesde").value = m.membrodesde;
        selectedMemberId = id;
        renderCardPreview();
        document.getElementById("member-form").scrollIntoView({ behavior: "smooth" });
      } else if (act === "wa") {
        openGreetingModal(m);
      }
    });
  });
}

function openGreetingModal(member) {
  currentGreetingMember = member;
  const unitId = member.unitId || activeUnitId;
  const unit = state.units.find(function(u) { return u.id === unitId; }) || state.units[0];
  const isFilial = unit.id === "filial-boavista";
  const pastorNome = isFilial ? "Pr. Loureiro Fernandes Bizerra" : "Pr. Adonai de Moura Mendes";
  const cargoPastor = isFilial ? "Pastor Supervisor - Filial Boa Vista/RR" : "Pastor Presidente - Sede Manaus/AM";

  const canvas = document.getElementById("greeting-canvas");
  const ctx = canvas.getContext("2d");

  const drawCard = function(logoImg) {
    const grad = ctx.createLinearGradient(0, 0, 600, 420);
    grad.addColorStop(0, "#172554");
    grad.addColorStop(0.5, "#1e3a8a");
    grad.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 420);

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 568, 388);

    if (logoImg) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(300, 68, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(logoImg, 270, 38, 60, 60);
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(300, 68, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#172554";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("MIPCLEB", 300, 73);
    }

    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MINISTÉRIO PENTECOSTAL CRISTO LIBERTA - MIPCLEB", 300, 125);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("FELIZ ANIVERSÁRIO!", 300, 165);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(member.nome.slice(0, 34), 300, 200);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "14px sans-serif";
    ctx.fillText("Que o Senhor continue abençoando sua vida, sua casa", 300, 240);
    ctx.fillText("e seu ministério com muita saúde, paz e graça!", 300, 262);
    ctx.font = "italic 13px sans-serif";
    ctx.fillText('"O Senhor te abençoe e te guarde" (Números 6:24)', 300, 292);

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(120, 325);
    ctx.lineTo(480, 325);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(pastorNome, 300, 352);
    ctx.fillStyle = "#93c5fd";
    ctx.font = "12px sans-serif";
    ctx.fillText(cargoPastor + " | CNPJ: " + unit.cnpj, 300, 372);
  };

  if (state.config.logoDataUrl) {
    const img = new Image();
    img.onload = function() { drawCard(img); };
    img.src = state.config.logoDataUrl;
  } else {
    drawCard(null);
  }

  document.getElementById("greeting-modal").classList.remove("hidden");
  document.getElementById("greeting-modal").classList.add("flex");
}

function downloadGreetingCard() {
  if (!currentGreetingMember) return;
  const canvas = document.getElementById("greeting-canvas");
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "Felicitacoes_MIPCLEB_" + currentGreetingMember.nome.replace(/\s+/g, "_") + ".png";
  a.click();
  showToast("Cartão com logo baixado!");
}

function sendGreetingWhatsApp() {
  if (!currentGreetingMember) return;
  const unitId = currentGreetingMember.unitId || activeUnitId;
  const unit = state.units.find(function(u) { return u.id === unitId; }) || state.units[0];
  const isFilial = unit.id === "filial-boavista";
  const pastorNome = isFilial ? "Pastor Loureiro Fernandes Bizerra" : "Pastor Adonai de Moura Mendes";
  const cargoPastor = isFilial ? "Pastor Supervisor - Filial Boa Vista/RR" : "Pastor Presidente - Sede Manaus/AM";
  const phone = (currentGreetingMember.whatsapp || "").replace(/\D/g, "");
  const texto =
    "🎉 *FELIZ ANIVERSÁRIO, " + currentGreetingMember.nome + "!* 🎉\n\n" +
    "A Paz do Senhor! O *" + state.config.churchName + "* (" + unit.name + ") deseja a você um dia abençoado, repleto de saúde, paz e alegria na presença de Deus.\n\n" +
    "\"O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e tenha misericórdia de ti.\" (Números 6:24-25)\n\n" +
    "Com carinho pastoral,\n*" + pastorNome + "*\n_" + cargoPastor + "_";
  const url = WA_BASE + (phone ? "55" + phone : "") + "?text=" + encodeURIComponent(texto);
  window.open(url, "_blank");
}

function renderCardPreview() {
  const m = state.members.find(function(x) { return x.id === selectedMemberId; }) || state.members.find(function(x) { return x.unitId === activeUnitId; });
  const cardUnitId = m && m.unitId ? m.unitId : activeUnitId;
  const unit = state.units.find(function(u) { return u.id === cardUnitId; }) || state.units[0];
  const isFilial = unit.id === "filial-boavista";
  const addrClean = isFilial
    ? "Rua Pedro Aldemar Bantim, 1636 - Dr. Silvio Botelho<br><strong>Boa Vista - RR • CEP: 69314-543</strong>"
    : "Rua Alberto Carreira, 06 C - Nova República<br><strong>Manaus - AM • CEP: 69077-783</strong>";

  document.getElementById("card-church-title").textContent = state.config.churchName;
  document.getElementById("card-address").innerHTML = addrClean;
  document.getElementById("card-cnpj-site").textContent = "CNPJ: " + unit.cnpj + " | " + state.config.site;
  document.getElementById("card-statute-text").textContent = state.config.statuteText;

  const qrContainer = document.getElementById("card-qrcode");
  qrContainer.innerHTML = "";
  if (!m) {
    document.getElementById("card-nome").textContent = "NENHUM MEMBRO NA UNIDADE";
    return;
  }
  selectedMemberId = m.id;

  const hashCode = generateAuthHash(m.id + "|" + m.nome + "|" + unit.id);
  const sign1 = '<span style="display:block;font-size:5.3px;color:#047857;font-weight:700;">✔ Assinado Eletronicamente</span><span style="display:block;font-size:5px;color:#334155;">' + hashCode + '</span>Adonai de Moura Mendes<br><span style="font-weight:400;font-size:5.8px;">Pastor Presidente</span>';
  const sign2 = isFilial
    ? '<span style="display:block;font-size:5.3px;color:#047857;font-weight:700;">✔ Assinado Eletronicamente</span><span style="display:block;font-size:5px;color:#334155;">' + hashCode + '</span>Loureiro Fernandes Bizerra<br><span style="font-weight:400;font-size:5.8px;">Pastor Supervisor</span>'
    : '<span style="display:block;font-size:5.3px;color:#047857;font-weight:700;">✔ Assinado Eletronicamente</span><span style="display:block;font-size:5px;color:#334155;">' + hashCode + '</span>Sabrina do Nascimento Mendes<br><span style="font-weight:400;font-size:5.8px;">1ª Secretária</span>';

  document.getElementById("card-sign-pastor").innerHTML = sign1;
  document.getElementById("card-sign-secretaria").innerHTML = sign2;

  document.getElementById("card-nome").textContent = m.nome;
  document.getElementById("card-funcao").textContent = m.funcao;
  document.getElementById("card-expedicao").textContent = formatDateBR(m.expedicao);
  document.getElementById("card-cidade").textContent = m.cidade;
  document.getElementById("card-pai").textContent = m.pai || "-";
  document.getElementById("card-mae").textContent = m.mae || "-";
  document.getElementById("card-naturalidade").textContent = m.naturalidade || "-";
  document.getElementById("card-nacionalidade").textContent = m.nacionalidade || "Brasileiro(a)";
  document.getElementById("card-estadocivil").textContent = m.estadocivil || "-";
  document.getElementById("card-nascimento").textContent = formatDateBR(m.nascimento);
  document.getElementById("card-cpf").textContent = m.cpf || "-";
  document.getElementById("card-rg").textContent = m.rg || "-";
  document.getElementById("card-batismo").textContent = formatDateBR(m.batismo);
  document.getElementById("card-membrodesde").textContent = formatDateBR(m.membrodesde);

  if (m.foto) {
    document.getElementById("card-photo").src = m.foto;
    document.getElementById("card-photo").classList.remove("hidden");
    document.getElementById("card-photo-placeholder").classList.add("hidden");
  } else {
    document.getElementById("card-photo").classList.add("hidden");
    document.getElementById("card-photo-placeholder").classList.remove("hidden");
  }

  if (typeof QRCode !== "undefined") {
    const qrPayload = "MIPCLEB|" + m.id + "|" + hashCode + "|" + m.nome + "|" + unit.name + "|" + m.status.toUpperCase();
    new QRCode(qrContainer, { text: qrPayload, width: 38, height: 38, correctLevel: QRCode.CorrectLevel.L });
  }
}

function openQrValidationModal() {
  const m = state.members.find(function(x) { return x.id === selectedMemberId; });
  if (!m) return;
  const unit = state.units.find(function(u) { return u.id === (m.unitId || activeUnitId); }) || state.units[0];
  const hashCode = generateAuthHash(m.id + "|" + m.nome + "|" + unit.id);
  const badge = document.getElementById("qr-modal-badge");
  badge.textContent = m.status === "Ativo" ? "CREDENCIAL VÁLIDA E ATIVA" : "CREDENCIAL INATIVA / SUSPENSA";
  badge.className = "inline-block px-3 py-1 rounded-full text-xs font-bold " + (m.status === "Ativo" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800");
  document.getElementById("qr-modal-name").textContent = m.nome;
  document.getElementById("qr-modal-details").textContent = "Função: " + m.funcao + " | Unidade: " + unit.name + " (" + unit.cnpj + ")";
  document.getElementById("qr-modal-code").textContent = "Registro: " + m.id + " | Assinatura Digital: " + hashCode;
  document.getElementById("qr-modal").classList.remove("hidden");
  document.getElementById("qr-modal").classList.add("flex");
}

function updateCategoryOptions() {
  const tipo = document.getElementById("t-tipo").value;
  const sel = document.getElementById("t-categoria");
  sel.innerHTML = state.categories[tipo].map(function(c) { return '<option value="' + c + '">' + c + '</option>'; }).join("");
}

function resetFinanceForm() {
  document.getElementById("finance-form").reset();
  document.getElementById("t-id").value = "";
  document.getElementById("btn-submit-finance").textContent = "Registrar Movimentação";
  document.getElementById("btn-cancel-finance").classList.add("hidden");
  updateCategoryOptions();
}

function addTransaction(e) {
  e.preventDefault();
  const editId = document.getElementById("t-id").value;
  const txData = {
    id: editId ? Number(editId) : Date.now(),
    unitId: activeUnitId,
    tipo: document.getElementById("t-tipo").value,
    conta: document.getElementById("t-conta").value,
    data: document.getElementById("t-data").value,
    valor: parseFloat(document.getElementById("t-valor").value),
    categoria: document.getElementById("t-categoria").value,
    desc: document.getElementById("t-desc").value,
    whatsapp: document.getElementById("t-whatsapp").value
  };

  if (editId) {
    const idx = state.transactions.findIndex(function(x) { return x.id === Number(editId); });
    if (idx !== -1) state.transactions[idx] = txData;
    showToast("Lançamento atualizado com sucesso!");
  } else {
    state.transactions.unshift(txData);
    showToast("Movimentação registrada!");
  }

  persistState();
  resetFinanceForm();
  renderFinance();
}

function renderFinance() {
  const cancelBtn = document.getElementById("btn-cancel-finance");
  if (cancelBtn && !cancelBtn.dataset.bound) {
    cancelBtn.dataset.bound = "1";
    cancelBtn.addEventListener("click", resetFinanceForm);
  }

  const list = state.transactions.filter(function(t) { return t.unitId === activeUnitId; });
  let inTotal = 0, outTotal = 0, caixa = 0, banco = 0;

  list.forEach(function(t) {
    if (t.tipo === "entrada") {
      inTotal += t.valor;
      if (t.conta === "caixa") caixa += t.valor; else banco += t.valor;
    } else {
      outTotal += t.valor;
      if (t.conta === "caixa") caixa -= t.valor; else banco -= t.valor;
    }
  });

  const fmt = function(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); };
  document.getElementById("fin-total-in").textContent = fmt(inTotal);
  document.getElementById("fin-total-out").textContent = fmt(outTotal);
  document.getElementById("fin-saldo-caixa").textContent = fmt(caixa);
  document.getElementById("fin-saldo-banco").textContent = fmt(banco);

  renderFinanceCharts(list, inTotal, outTotal, caixa, banco, fmt);

  const container = document.getElementById("finance-list-container");
  container.innerHTML = list.map(function(t) {
    const authCode = generateAuthHash(t.id + "|" + t.unitId + "|" + t.valor + "|" + t.data);
    return '<div class="py-3 flex flex-wrap items-center justify-between gap-2">' +
      '<div>' +
        '<p class="font-bold text-slate-800">' + t.desc + '</p>' +
        '<p class="text-[11px] text-slate-500">' + formatDateBR(t.data) + ' • ' + t.categoria + ' (' + (t.conta === 'caixa' ? 'Caixa' : 'Banco') + ') • <span class="font-mono text-slate-600">' + authCode + '</span></p>' +
      '</div>' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="font-bold mr-1 ' + (t.tipo === 'entrada' ? 'text-emerald-600' : 'text-rose-600') + '">' +
          (t.tipo === 'entrada' ? '+' : '-') + ' ' + fmt(t.valor) +
        '</span>' +
        (t.tipo === 'entrada' ? '<button type="button" data-wa-tx="' + t.id + '" class="min-h-[36px] px-2.5 py-1 bg-green-100 text-green-900 rounded font-semibold">Recibo WA</button>' : '') +
        '<button type="button" data-edit-tx="' + t.id + '" class="min-h-[36px] px-2.5 py-1 bg-amber-100 text-amber-900 rounded font-semibold">Editar</button>' +
        '<button type="button" data-del-tx="' + t.id + '" class="min-h-[36px] px-2.5 py-1 bg-rose-100 text-rose-900 rounded font-semibold">Excluir</button>' +
      '</div>' +
    '</div>';
  }).join("") || '<p class="py-4 text-center text-slate-400">Nenhuma movimentação registrada nesta unidade.</p>';

  container.querySelectorAll("button[data-wa-tx]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-wa-tx"));
      const t = state.transactions.find(function(x) { return x.id === id; });
      const unit = state.units.find(function(u) { return u.id === activeUnitId; });
      if (!t) return;
      const authCode = generateAuthHash(t.id + "|" + t.unitId + "|" + t.valor + "|" + t.data);
      const phone = (t.whatsapp || "").replace(/\D/g, "");
      const texto =
        "*COMPROVANTE OFICIAL - " + state.config.churchName + "*\n" +
        "Unidade: " + unit.name + "\n" +
        "CNPJ: " + unit.cnpj + "\n" +
        "Data: " + formatDateBR(t.data) + "\n" +
        "Categoria: " + t.categoria + "\n" +
        "Descrição: " + t.desc + "\n" +
        "Valor: *R$ " + t.valor.toFixed(2).replace(".", ",") + "*\n" +
        "Responsável: " + unit.tesoureiroResponsavel + "\n" +
        "🔐 *Código de Autenticação:* " + authCode;
      const url = WA_BASE + (phone ? "55" + phone : "") + "?text=" + encodeURIComponent(texto);
      window.open(url, "_blank");
    });
  });

  container.querySelectorAll("button[data-edit-tx]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-edit-tx"));
      const t = state.transactions.find(function(x) { return x.id === id; });
      if (!t) return;
      document.getElementById("t-id").value = t.id;
      document.getElementById("t-tipo").value = t.tipo;
      updateCategoryOptions();
      document.getElementById("t-conta").value = t.conta;
      document.getElementById("t-data").value = t.data;
      document.getElementById("t-valor").value = t.valor;
      document.getElementById("t-categoria").value = t.categoria;
      document.getElementById("t-desc").value = t.desc;
      document.getElementById("t-whatsapp").value = t.whatsapp || "";
      document.getElementById("btn-submit-finance").textContent = "Salvar Alteração";
      document.getElementById("btn-cancel-finance").classList.remove("hidden");
      document.getElementById("finance-form").scrollIntoView({ behavior: "smooth" });
    });
  });

  container.querySelectorAll("button[data-del-tx]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-del-tx"));
      if (!confirm("Deseja realmente excluir este lançamento financeiro?")) return;
      state.transactions = state.transactions.filter(function(x) { return x.id !== id; });
      if (Number(document.getElementById("t-id").value) === id) resetFinanceForm();
      persistState();
      renderFinance();
      showToast("Lançamento excluído!");
    });
  });
}

function renderFinanceCharts(list, inTotal, outTotal, caixa, banco, fmt) {
  const chartsEl = document.getElementById("finance-charts-container");
  const maxVal = Math.max(inTotal, outTotal, Math.max(0, caixa), Math.max(0, banco), 1);
  const pctIn = Math.round((inTotal / maxVal) * 100);
  const pctOut = Math.round((outTotal / maxVal) * 100);
  const pctCaixa = Math.round((Math.max(0, caixa) / maxVal) * 100);
  const pctBanco = Math.round((Math.max(0, banco) / maxVal) * 100);

  const catTotals = {};
  list.forEach(function(t) {
    const key = (t.tipo === "entrada" ? "Entrada" : "Saída") + ": " + t.categoria;
    catTotals[key] = (catTotals[key] || 0) + t.valor;
  });
  const catEntries = Object.entries(catTotals).sort(function(a, b) { return b[1] - a[1]; });
  const maxCat = catEntries.length ? catEntries[0][1] : 1;

  const catHtml = catEntries.length ? catEntries.map(function(entry) {
    const label = entry[0], val = entry[1];
    const isIn = label.startsWith("Entrada");
    const pct = Math.round((val / maxCat) * 100);
    return '<div>' +
      '<div class="flex justify-between font-medium mb-1">' +
        '<span class="truncate pr-2">' + label + '</span>' +
        '<span class="font-bold ' + (isIn ? 'text-emerald-700' : 'text-rose-700') + '">' + fmt(val) + '</span>' +
      '</div>' +
      '<div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">' +
        '<div class="' + (isIn ? 'bg-emerald-600' : 'bg-amber-500') + ' h-2.5 rounded-full" style="width:' + pct + '%"></div>' +
      '</div>' +
    '</div>';
  }).join("") : '<p class="text-slate-400 text-center py-6">Registre lançamentos para visualizar o gráfico por categoria.</p>';

  chartsEl.innerHTML =
    '<div class="bg-slate-50 p-4 rounded-xl border space-y-3">' +
      '<h3 class="text-xs font-bold uppercase text-blue-950">1. Comparativo de Fluxo e Saldos</h3>' +
      '<div class="space-y-2.5 text-xs">' +
        '<div><div class="flex justify-between font-semibold mb-1"><span>Entradas Totais</span><span class="text-emerald-700">' + fmt(inTotal) + '</span></div><div class="w-full bg-slate-200 rounded-full h-3 overflow-hidden"><div class="bg-emerald-500 h-3 rounded-full" style="width:' + pctIn + '%"></div></div></div>' +
        '<div><div class="flex justify-between font-semibold mb-1"><span>Saídas Totais</span><span class="text-rose-700">' + fmt(outTotal) + '</span></div><div class="w-full bg-slate-200 rounded-full h-3 overflow-hidden"><div class="bg-rose-500 h-3 rounded-full" style="width:' + pctOut + '%"></div></div></div>' +
        '<div><div class="flex justify-between font-semibold mb-1"><span>Saldo em Caixa Físico</span><span class="text-blue-900">' + fmt(caixa) + '</span></div><div class="w-full bg-slate-200 rounded-full h-3 overflow-hidden"><div class="bg-blue-800 h-3 rounded-full" style="width:' + pctCaixa + '%"></div></div></div>' +
        '<div><div class="flex justify-between font-semibold mb-1"><span>Saldo em Banco</span><span class="text-indigo-800">' + fmt(banco) + '</span></div><div class="w-full bg-slate-200 rounded-full h-3 overflow-hidden"><div class="bg-indigo-600 h-3 rounded-full" style="width:' + pctBanco + '%"></div></div></div>' +
      '</div>' +
    '</div>' +
    '<div class="bg-slate-50 p-4 rounded-xl border space-y-3">' +
      '<h3 class="text-xs font-bold uppercase text-blue-950">2. Movimentação por Categoria</h3>' +
      '<div class="space-y-2 text-xs max-h-48 overflow-y-auto pr-1">' + catHtml + '</div>' +
    '</div>';
}

function printFinanceReportPDF() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
  const list = state.transactions.filter(function(t) { return t.unitId === activeUnitId; });
  let inTotal = 0, outTotal = 0, caixa = 0, banco = 0;

  list.forEach(function(t) {
    if (t.tipo === "entrada") {
      inTotal += t.valor;
      if (t.conta === "caixa") caixa += t.valor; else banco += t.valor;
    } else {
      outTotal += t.valor;
      if (t.conta === "caixa") caixa -= t.valor; else banco -= t.valor;
    }
  });

  const saldoGeral = inTotal - outTotal;
  const fmt = function(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); };
  const nowStr = new Date().toLocaleString("pt-BR");

  const rowsHtml = list.map(function(t) {
    const authCode = generateAuthHash(t.id + "|" + t.unitId + "|" + t.valor + "|" + t.data);
    const isIn = t.tipo === "entrada";
    return '<tr style="border-bottom: 1px solid #cbd5e1;">' +
      '<td style="padding: 6px; font-size: 11px;">' + formatDateBR(t.data) + '</td>' +
      '<td style="padding: 6px; font-size: 11px; font-weight: 700; color: ' + (isIn ? '#047857' : '#be123c') + ';">' + (isIn ? 'ENTRADA' : 'SAÍDA') + '</td>' +
      '<td style="padding: 6px; font-size: 11px;">' + (t.conta === 'caixa' ? 'Caixa Físico' : 'Banco') + '</td>' +
      '<td style="padding: 6px; font-size: 11px;">' + t.categoria + '</td>' +
      '<td style="padding: 6px; font-size: 11px;">' + t.desc + '</td>' +
      '<td style="padding: 6px; font-size: 10px; font-family: monospace;">' + authCode + '</td>' +
      '<td style="padding: 6px; font-size: 11px; font-weight: 700; text-align: right; color: ' + (isIn ? '#047857' : '#be123c') + ';">' + (isIn ? '+' : '-') + ' ' + fmt(t.valor) + '</td>' +
    '</tr>';
  }).join("") || '<tr><td colspan="7" style="padding: 12px; text-align: center; color: #64748b;">Nenhuma movimentação lançada no período.</td></tr>';

  const reportHtml =
    '<div class="fin-report-sheet" style="font-family: sans-serif; color: #0f172a; padding: 10px;">' +
      '<div style="background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%); color: #ffffff; padding: 16px; border-radius: 10px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;">' +
        '<div>' +
          '<div style="font-size: 16px; font-weight: 800; text-transform: uppercase;">' + state.config.churchName + '</div>' +
          '<div style="font-size: 13px; font-weight: 700; color: #fde68a; margin-top: 2px;">RELATÓRIO FINANCEIRO DE TESOURARIA — ' + unit.name.toUpperCase() + '</div>' +
          '<div style="font-size: 11px; color: #dbeafe; margin-top: 4px;">CNPJ: ' + unit.cnpj + ' | Endereço: ' + unit.address + '</div>' +
        '</div>' +
        '<div style="text-align: right; font-size: 10px; color: #dbeafe;"><div>Emitido em:</div><div style="font-weight: 700; color: #ffffff;">' + nowStr + '</div></div>' +
      '</div>' +
      '<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 16px;">' +
        '<div style="background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 8px; padding: 10px;"><div style="font-size: 10px; color: #065f46; font-weight: 700;">TOTAL ENTRADAS</div><div style="font-size: 14px; font-weight: 800; color: #047857; margin-top: 2px;">' + fmt(inTotal) + '</div></div>' +
        '<div style="background: #fff1f2; border: 1px solid #fda4af; border-radius: 8px; padding: 10px;"><div style="font-size: 10px; color: #9f1239; font-weight: 700;">TOTAL SAÍDAS</div><div style="font-size: 14px; font-weight: 800; color: #be123c; margin-top: 2px;">' + fmt(outTotal) + '</div></div>' +
        '<div style="background: #eff6ff; border: 1px solid #93c5fd; border-radius: 8px; padding: 10px;"><div style="font-size: 10px; color: #1e40af; font-weight: 700;">CAIXA FÍSICO</div><div style="font-size: 14px; font-weight: 800; color: #1e3a8a; margin-top: 2px;">' + fmt(caixa) + '</div></div>' +
        '<div style="background: #eef2ff; border: 1px solid #a5b4fc; border-radius: 8px; padding: 10px;"><div style="font-size: 10px; color: #3730a3; font-weight: 700;">CONTA BANCÁRIA</div><div style="font-size: 14px; font-weight: 800; color: #4338ca; margin-top: 2px;">' + fmt(banco) + '</div></div>' +
        '<div style="background: #fefce8; border: 1px solid #fde047; border-radius: 8px; padding: 10px;"><div style="font-size: 10px; color: #854d0e; font-weight: 700;">SALDO LÍQUIDO</div><div style="font-size: 14px; font-weight: 800; color: #713f12; margin-top: 2px;">' + fmt(saldoGeral) + '</div></div>' +
      '</div>' +
      '<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">' +
        '<thead><tr style="background: #1e3a8a; color: #ffffff; text-align: left; font-size: 11px;"><th style="padding: 7px;">Data</th><th style="padding: 7px;">Tipo</th><th style="padding: 7px;">Conta</th><th style="padding: 7px;">Categoria</th><th style="padding: 7px;">Descrição / Dizimista</th><th style="padding: 7px;">Autenticação</th><th style="padding: 7px; text-align: right;">Valor</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +
      '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 32px; text-align: center; font-size: 11px;">' +
        '<div style="border-top: 1px solid #334155; padding-top: 6px;"><strong>' + state.config.pastorPresidente + '</strong><br><span style="color: #475569;">Pastor Presidente Geral</span></div>' +
        '<div style="border-top: 1px solid #334155; padding-top: 6px;"><strong>' + unit.pastorResponsavel + '</strong><br><span style="color: #475569;">Pastor Responsável (' + unit.name + ')</span></div>' +
        '<div style="border-top: 1px solid #334155; padding-top: 6px;"><strong>' + unit.tesoureiroResponsavel + '</strong><br><span style="color: #475569;">Tesouraria (' + unit.name + ')</span></div>' +
      '</div>' +
    '</div>';

  const printArea = document.getElementById("print-area");
  printArea.innerHTML = reportHtml;
  printArea.classList.remove("hidden");
  setTimeout(function() {
    window.print();
    printArea.classList.add("hidden");
  }, 150);
}

function exportFinanceCSV() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
  const list = state.transactions.filter(function(t) { return t.unitId === activeUnitId; });
  let csv = "Igreja;" + state.config.churchName + "\nUnidade;" + unit.name + ";CNPJ;" + unit.cnpj + "\nEndereco;" + unit.address + "\n\n";
  csv += "Data;Tipo;Conta;Categoria;Descricao;Autenticacao;Valor\n";
  list.forEach(function(t) {
    const authCode = generateAuthHash(t.id + "|" + t.unitId + "|" + t.valor + "|" + t.data);
    csv += formatDateBR(t.data) + ";" + t.tipo + ";" + t.conta + ";" + t.categoria + ";\"" + t.desc + "\";" + authCode + ";" + t.valor.toFixed(2).replace(".", ",") + "\n";
  });
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Tesouraria_MIPCLEB_" + activeUnitId + ".csv";
  a.click();
}

function addAviso(e) {
  e.preventDefault();
  state.avisos.unshift({ id: Date.now(), unitId: activeUnitId, text: document.getElementById("aviso-texto").value });
  document.getElementById("aviso-texto").value = "";
  persistState();
  renderComms();
}

function addEscala(e) {
  e.preventDefault();
  state.escalas.unshift({
    id: Date.now(),
    unitId: activeUnitId,
    data: document.getElementById("escala-data").value,
    depto: document.getElementById("escala-depto").value,
    pessoa: document.getElementById("escala-pessoa").value
  });
  e.target.reset();
  persistState();
  renderComms();
}

function renderComms() {
  const avisos = state.avisos.filter(function(a) { return a.unitId === activeUnitId; });
  const avisosEl = document.getElementById("avisos-list");
  avisosEl.innerHTML = avisos.map(function(a) {
    return '<li class="p-3 bg-slate-50 rounded-lg border flex justify-between items-center gap-2">' +
      '<span>• ' + a.text + '</span>' +
      '<button type="button" data-del-aviso="' + a.id + '" class="min-h-[36px] px-2 text-xs text-rose-600 font-semibold">Excluir</button>' +
    '</li>';
  }).join("") || '<li class="text-slate-400 text-xs">Sem avisos ativos.</li>';

  avisosEl.querySelectorAll("button[data-del-aviso]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-del-aviso"));
      state.avisos = state.avisos.filter(function(x) { return x.id !== id; });
      persistState();
      renderComms();
    });
  });

  const escalas = state.escalas.filter(function(s) { return s.unitId === activeUnitId; });
  const escalasEl = document.getElementById("escalas-list");
  escalasEl.innerHTML = escalas.map(function(s) {
    return '<div class="p-3 bg-slate-50 rounded-lg border flex justify-between items-center gap-2">' +
      '<div><span class="font-bold text-blue-900">' + formatDateBR(s.data) + ' - ' + s.depto + ':</span> <span>' + s.pessoa + '</span></div>' +
      '<button type="button" data-del-escala="' + s.id + '" class="min-h-[36px] px-2 text-xs text-rose-600 font-semibold">Excluir</button>' +
    '</div>';
  }).join("") || '<div class="text-slate-400 text-xs">Sem escalas cadastradas.</div>';

  escalasEl.querySelectorAll("button[data-del-escala]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-del-escala"));
      state.escalas = state.escalas.filter(function(x) { return x.id !== id; });
      persistState();
      renderComms();
    });
  });
}

function shareAvisosWhatsApp() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; });
  const avisos = state.avisos.filter(function(a) { return a.unitId === activeUnitId; }).map(function(a) { return "• " + a.text; }).join("\n");
  const texto = "*AVISOS DA SEMANA - MIPCLEB (" + unit.name + ")*\n\n" + (avisos || "Sem avisos no momento.");
  window.open(WA_BASE + "?text=" + encodeURIComponent(texto), "_blank");
}

function shareEscalasWhatsApp() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; });
  const escalas = state.escalas.filter(function(s) { return s.unitId === activeUnitId; }).map(function(s) { return "📅 *" + formatDateBR(s.data) + "* | " + s.depto + ": " + s.pessoa; }).join("\n");
  const texto = "*ESCALA DE CULTO - MIPCLEB (" + unit.name + ")*\n\n" + (escalas || "Sem escalas.");
  window.open(WA_BASE + "?text=" + encodeURIComponent(texto), "_blank");
}

function loadDocTemplate() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
  const isFilial = unit.id === "filial-boavista";
  const tpl = document.getElementById("doc-template").value;
  const assinaturasLocais = isFilial
    ? "\n\n________________________________________          ________________________________________\nLoureiro Fernandes Bizerra                        Gardênia Alencar da Rocha Fernandes\nPastor Supervisor - Filial RR                     Tesoureira - Filial RR"
    : "\n\n________________________________________          ________________________________________\nAdonai de Moura Mendes                            Dalva de Moura Mendes\nPastor Presidente                                 1ª Tesoureira";
  const assinaturasDiretoria = "\n\nDIRETORIA EXECUTIVA GERAL (GESTÃO 2026–2028):\n• Presidente: Adonai de Moura Mendes\n• 1ª Secretária: Sabrina do Nascimento Mendes\n• 2º Secretário: Loureiro Fernandes Bizerra\n• 1ª Tesoureira: Dalva de Moura Mendes\n• 2ª Tesoureira: Gardênia Alencar da Rocha Fernandes";

  const templates = {
    ata: "ATA DE REUNIÃO / ASSEMBLEIA DA DIRETORIA\n\nAos ___ dias do mês de ________ de 2026, reuniu-se a diretoria do " + state.config.churchName + ", unidade " + unit.name + ", inscrita no CNPJ " + unit.cnpj + ", sob a presidência de Adonai de Moura Mendes..." + assinaturasDiretoria,
    balancete: "BALANCETE MENSAL DA TESOURARIA\n\nUnidade: " + unit.name + " | CNPJ: " + unit.cnpj + "\nApresentamos o demonstrativo financeiro mensal conferido com os extratos e comprovantes fiscais." + assinaturasLocais,
    recomendacao: "CARTA DE RECOMENDAÇÃO\n\nSaudações no Senhor!\nApresentamos à amada Igreja o(a) irmão(ã) __________________________, membro em comunhão nesta unidade (" + unit.name + "), exercendo a função de ____________, recomendando-o(a) no Senhor." + assinaturasLocais,
    recibo: "RECIBO DE AJUDA DE CUSTO / PAGAMENTO\n\nRecebi do " + state.config.churchName + " (CNPJ " + unit.cnpj + ") a importância de R$ ________ (____________________), referente a ____________________________________." + assinaturasLocais
  };
  document.getElementById("doc-body").value = templates[tpl] || templates.ata;
  syncDocPreview();
}

function syncDocPreview() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
  document.getElementById("doc-print-header").textContent = state.config.churchName;
  document.getElementById("doc-print-subheader").textContent = unit.name + " | CNPJ: " + unit.cnpj + " | " + unit.address;
  document.getElementById("doc-print-content").textContent = document.getElementById("doc-body").value;
}

function toggleSignMode() {
  const mode = document.getElementById("doc-sign-mode").value;
  document.getElementById("sign-mode-app").classList.toggle("hidden", mode !== "app");
  document.getElementById("sign-mode-govbr").classList.toggle("hidden", mode !== "govbr");
  document.getElementById("sign-mode-api").classList.toggle("hidden", mode !== "api");
  if (mode !== "app") document.getElementById("doc-signature-stamp").classList.add("hidden");
}

let sigCtx, isDrawing = false;
function initSignaturePad() {
  const canvas = document.getElementById("sig-canvas");
  sigCtx = canvas.getContext("2d");
  sigCtx.lineWidth = 2.2;
  sigCtx.strokeStyle = "#0f172a";

  const getPos = function(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };

  const start = function(e) { isDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); };
  const move = function(e) { if (!isDrawing) return; e.preventDefault(); const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); };
  const end = function() { isDrawing = false; };

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);
  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", end);
}

function clearSigCanvas() {
  const canvas = document.getElementById("sig-canvas");
  sigCtx.clearRect(0, 0, canvas.width, canvas.height);
  document.getElementById("doc-signature-stamp").classList.add("hidden");
}

function applyAppSignature() {
  syncDocPreview();
  const canvas = document.getElementById("sig-canvas");
  const user = state.users.find(function(u) { return u.id === activeUserId; });
  const now = new Date().toLocaleString("pt-BR");
  const hash = generateAuthHash(user.id + "|" + now + "|" + document.getElementById("doc-body").value);

  document.getElementById("doc-sig-img").src = canvas.toDataURL();
  document.getElementById("doc-sig-meta").textContent = "Assinado por: " + user.name + " em " + now;
  document.getElementById("doc-sig-hash").textContent = "HASH: " + hash;
  document.getElementById("doc-signature-stamp").classList.remove("hidden");
  showToast("Assinatura carimbada!");
}

function notifySignWhatsApp() {
  const unit = state.units.find(function(u) { return u.id === activeUnitId; });
  const texto = "*MIPCLEB (" + unit.name + ")* - Há um novo documento aguardando conferência/assinatura da diretoria.";
  window.open(WA_BASE + "?text=" + encodeURIComponent(texto), "_blank");
}

function addArchiveFile(e) {
  e.preventDefault();
  const file = document.getElementById("arc-file").files[0];
  const saveRecord = function(fileName, fileData) {
    state.archive.unshift({
      id: Date.now(),
      unitId: activeUnitId,
      pasta: document.getElementById("arc-pasta").value,
      titulo: document.getElementById("arc-titulo").value,
      validade: document.getElementById("arc-validade").value,
      fileName: fileName || "Registro_Sem_Anexo",
      fileData: fileData || ""
    });
    persistState();
    e.target.reset();
    renderArchive();
    showToast("Documento arquivado!");
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = function() { saveRecord(file.name, reader.result); };
    reader.readAsDataURL(file);
  } else {
    saveRecord("", "");
  }
}

function renderArchive() {
  const filter = document.getElementById("arc-filter").value;
  const list = state.archive.filter(function(a) { return a.unitId === activeUnitId && (filter === "TODAS" || a.pasta === filter); });
  const container = document.getElementById("archive-list");
  container.innerHTML = list.map(function(a) {
    return '<div class="p-3 border rounded-lg bg-slate-50 flex items-center justify-between gap-2">' +
      '<div>' +
        '<span class="text-[10px] font-bold text-blue-800 block">' + a.pasta + '</span>' +
        '<span class="font-semibold text-slate-800">' + a.titulo + '</span>' +
        (a.validade ? '<span class="text-[10px] text-amber-700 block">Validade: ' + formatDateBR(a.validade) + '</span>' : '') +
      '</div>' +
      '<div class="flex gap-2 shrink-0">' +
        (a.fileData ? '<a href="' + a.fileData + '" download="' + a.fileName + '" class="min-h-[36px] flex items-center text-blue-700 font-semibold">Baixar</a>' : '') +
        '<button type="button" data-del-arc="' + a.id + '" class="min-h-[36px] text-rose-600 font-semibold">Excluir</button>' +
      '</div>' +
    '</div>';
  }).join("") || '<p class="text-slate-400 text-center py-3">Nenhum documento nesta pasta.</p>';

  container.querySelectorAll("button[data-del-arc]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.getAttribute("data-del-arc"));
      state.archive = state.archive.filter(function(x) { return x.id !== id; });
      persistState();
      renderArchive();
    });
  });
}

function downloadBackupJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Backup_MIPCLEB_" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
}

function restoreBackupJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function() {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || typeof parsed !== "object" || !parsed.config) throw new Error();
      localStorage.setItem("mipcleb_state_v1", JSON.stringify(parsed));
      state = loadSafeState();
      persistState();
      refreshAllUI();
      showToast("Backup restaurado com sucesso!");
    } catch (err) {
      showToast("Arquivo de backup inválido.");
    }
  };
  reader.readAsText(file);
}

const FIXED_FIREBASE_CFG = {
  apiKey: "AIzaSyABk-VBrBaEBon8qgA0XXJp7JmiHo-kvBs",
  authDomain: "mipcleb-app." + "firebaseapp.com",
  projectId: "mipcleb-app",
  storageBucket: "mipcleb-app." + "firebasestorage.app",
  messagingSenderId: "778610501163",
  appId: "1:778610501163:web:a41a9e0c097c2d00e72c6e",
  measurementId: "G-7FKSLSB2G4"
};

function connectFirebase(silent = false) {
  try {
    const raw = document.getElementById("firebase-config-input").value.trim();
    const cfg = raw ? JSON.parse(raw) : FIXED_FIREBASE_CFG;
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    db = firebase.firestore();

    db.collection("mipcleb").doc("dados_gerais").onSnapshot((doc) => {
      if (doc.exists) {
        localStorage.setItem("mipcleb_state_v1", JSON.stringify(doc.data()));
        state = loadSafeState();
        refreshAllUI();
      } else {
        persistState();
      }
    });

    const badge = document.getElementById("cloud-badge");
    badge.textContent = "Nuvem Conectada";
    badge.className = "px-2.5 py-1.5 rounded-full font-medium bg-emerald-500/20 text-emerald-200 border border-emerald-400/40";
    if (!silent) showToast("Conectado à nuvem Firebase!");
  } catch (err) {
    if (!silent) showToast("Erro Firebase: " + (err.message || "verifique as regras"));
  }
}

(function loadFirebaseAndConnect() {
  if (typeof firebase !== "undefined") {
    connectFirebase(true);
    return;
  }
  const base = "https://www." + "gstatic.com" + "/firebasejs/9.23.0/";
  const s1 = document.createElement("script");
  s1.src = base + "firebase-app-compat.js";
  s1.onload = function() {
    const s2 = document.createElement("script");
    s2.src = base + "firebase-firestore-compat.js";
    s2.onload = function() { connectFirebase(true); };
    document.head.appendChild(s2);
  };
  document.head.appendChild(s1);
})();

function printElement(elementId) {
  const source = document.getElementById(elementId);
  const printArea = document.getElementById("print-area");
  printArea.innerHTML = source.innerHTML;
  const srcCanvas = source.querySelector("#card-qrcode canvas");
  const dstQr = printArea.querySelector("#card-qrcode");
  if (srcCanvas && dstQr) {
    dstQr.innerHTML = '<img src="' + srcCanvas.toDataURL("image/png") + '" style="width:38px;height:38px;display:block;" />';
  }
  printArea.classList.remove("hidden");
  setTimeout(function() {
    window.print();
    printArea.classList.add("hidden");
  }, 150);
}
function renderVisitors() {
  const container = document.getElementById("visitors-list-container");
  if (!container) return;
  const list = (state.visitantes || []).filter(function(v) { return v.unitId === activeUnitId; });
  container.innerHTML = list.map(function(v) {
    const badgeColor = v.tipo === "Aceitou a Cristo"
      ? "bg-amber-100 text-amber-900"
      : (v.tipo === "Reconciliação" ? "bg-purple-100 text-purple-900" : "bg-blue-100 text-blue-900");
    return '<div class="py-3.5 flex flex-wrap items-center justify-between gap-2">' +
      '<div class="space-y-0.5">' +
        '<div class="flex items-center gap-2">' +
          '<span class="font-bold text-slate-900">' + v.nome + '</span>' +
          '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + badgeColor + '">' + v.tipo + '</span>' +
          (v.migrado ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Já é Membro</span>' : '') +
        '</div>' +
        '<p class="text-[11px] text-slate-600">Data: ' + formatDateBR(v.dataRegistro) + (v.whatsapp ? ' • WhatsApp: ' + v.whatsapp : '') + '</p>' +
        (v.endereco ? '<p class="text-[11px] text-slate-500">End.: ' + v.endereco + '</p>' : '') +
        (v.obs ? '<p class="text-[11px] text-slate-500 italic">Obs.: ' + v.obs + '</p>' : '') +
      '</div>' +
      '<div class="flex flex-wrap gap-1.5">' +
        '<button type="button" data-vis-wa="' + v.id + '" class="min-h-[36px] px-2.5 py-1 bg-green-100 text-green-900 rounded font-semibold">Boas-Vindas WA</button>' +
        (!v.migrado ? '<button type="button" data-vis-migrar="' + v.id + '" class="min-h-[36px] px-2.5 py-1 bg-blue-900 text-white rounded font-semibold">Migrar p/ Membro</button>' : '') +
        '<button type="button" data-vis-del="' + v.id + '" class="min-h-[36px] px-2.5 py-1 bg-rose-100 text-rose-900 rounded font-semibold">Excluir</button>' +
      '</div>' +
    '</div>';
  }).join("") || '<p class="py-6 text-center text-slate-400">Nenhum visitante ou decisão registrada nesta unidade ainda.</p>';

  container.querySelectorAll("button[data-vis-wa]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const v = state.visitantes.find(function(x) { return x.id === btn.getAttribute("data-vis-wa"); });
      if (!v) return;
      const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
      const phone = (v.whatsapp || "").replace(/\D/g, "");
      const msg = encodeURIComponent("A Paz do Senhor, *" + v.nome + "*! Foi uma grande alegria receber você no *" + state.config.churchName + "* (" + unit.name + "). Estamos orando por sua vida!");
      window.open(["https:/", "wa.me", ""].join("/") + (phone ? "55" + phone : "") + "?text=" + msg, "_blank");
    });
  });

  container.querySelectorAll("button[data-vis-migrar]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const v = state.visitantes.find(function(x) { return x.id === btn.getAttribute("data-vis-migrar"); });
      if (!v) return;
      if (!confirm("Transferir " + v.nome + " para o cadastro oficial de Membros?")) return;
      const unit = state.units.find(function(u) { return u.id === activeUnitId; }) || state.units[0];
      const today = new Date().toISOString().slice(0, 10);
      const newMemberId = "MIP-" + Date.now().toString().slice(-6);
      state.members.unshift({
        id: newMemberId,
        unitId: activeUnitId,
        nome: v.nome,
        funcao: "MEMBRO",
        status: "Ativo",
        cidade: unit.city,
        expedicao: today,
        pai: "",
        mae: "",
        naturalidade: "",
        nacionalidade: "Brasileiro(a)",
        estadocivil: "Solteiro(a)",
        nascimento: v.nascimento || "",
        whatsapp: v.whatsapp || "",
        endereco: v.endereco || "",
        cpf: "",
        rg: "",
        batismo: "",
        membrodesde: today,
        foto: ""
      });
      v.migrado = true;
      selectedMemberId = newMemberId;
      persistState();
      refreshAllUI();
      renderVisitors();
      showToast(v.nome + " migrado para Membros! Complete os dados na aba Secretaria.");
    });
  });

  container.querySelectorAll("button[data-vis-del]").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = btn.getAttribute("data-vis-del");
      if (!confirm("Excluir este registro de visitante?")) return;
      state.visitantes = state.visitantes.filter(function(x) { return x.id !== id; });
      persistState();
      renderVisitors();
      showToast("Registro removido!");
    });
  });
}

document.addEventListener("click", function(e) {
  if (e.target && e.target.getAttribute("data-tab") === "visitantes") {
    renderVisitors();
  }
});
setInterval(renderVisitors, 4000);

