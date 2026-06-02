const semesters = [1, 2, 3, 4, 5];

const allSubjects = [
  "Pendidikan Agama & Budi Pekerti",
  "PPKn",
  "Bahasa Indonesia",
  "Matematika",
  "IPA",
  "IPS",
  "PJOK",
  "Informatika",
  "Bahasa Inggris",
  "Seni Budaya / Prakarya",
];

const industrySubjects = [
  "Bahasa Indonesia",
  "Matematika",
  "IPA",
  "IPS",
  "Bahasa Inggris",
];

const technicalWeights = {
  "Bahasa Indonesia": 2,
  "Matematika": 3,
  "IPA": 3,
  "IPS": 1,
  "Bahasa Inggris": 2,
};

const businessWeights = {
  "Bahasa Indonesia": 3,
  "Matematika": 2,
  "IPA": 1,
  "IPS": 3,
  "Bahasa Inggris": 2,
};

const majors = {
  RPL: {
    name: "RPL - Rekayasa Perangkat Lunak",
    group: "Teknik/TI",
    weights: technicalWeights,
  },
  TKJ: {
    name: "TKJ - Teknik Komputer dan Jaringan",
    group: "Teknik/TI",
    weights: technicalWeights,
  },
  TPM: {
    name: "TPM - Teknik Pemesinan",
    group: "Teknik",
    weights: technicalWeights,
  },
  TSM: {
    name: "TSM - Teknik Sepeda Motor",
    group: "Teknik",
    weights: technicalWeights,
  },
  LOGISTIK: {
    name: "Logistik",
    group: "Teknik/Logistik",
    weights: technicalWeights,
  },
  DKV: {
    name: "DKV - Desain Komunikasi Visual",
    group: "Seni/Bisnis Kreatif",
    weights: businessWeights,
  },
  KULINER: {
    name: "Kuliner",
    group: "Pariwisata/Kuliner",
    weights: businessWeights,
  },
  PEMASARAN: {
    name: "Pemasaran",
    group: "Bisnis dan Manajemen",
    weights: businessWeights,
  },
  MPLB: {
    name: "MPLB - Manajemen Perkantoran dan Layanan Bisnis",
    group: "Bisnis dan Manajemen",
    weights: businessWeights,
  },
  AKL: {
    name: "AKL - Akuntansi dan Keuangan Lembaga",
    group: "Bisnis dan Manajemen",
    weights: businessWeights,
  },
};

const elements = {
  form: document.getElementById("scoreForm"),
  studentName: document.getElementById("studentName"),
  nisn: document.getElementById("nisn"),
  majorSelect: document.getElementById("majorSelect"),
  calculationType: document.getElementById("calculationType"),
  modeInfo: document.getElementById("modeInfo"),
  tableHint: document.getElementById("tableHint"),
  inputTableHead: document.getElementById("inputTableHead"),
  inputTableBody: document.getElementById("inputTableBody"),
  errorBox: document.getElementById("errorBox"),
  resultSection: document.getElementById("resultSection"),
  resultSummary: document.getElementById("resultSummary"),
  semesterCards: document.getElementById("semesterCards"),
  detailTableHead: document.getElementById("detailTableHead"),
  detailTableBody: document.getElementById("detailTableBody"),
  resetBtn: document.getElementById("resetBtn"),
  printBtn: document.getElementById("printBtn"),
  fillExampleBtn: document.getElementById("fillExampleBtn"),
};

function init() {
  renderMajorOptions();
  renderInputTable();

  elements.majorSelect.addEventListener("change", renderInputTable);
  elements.calculationType.addEventListener("change", renderInputTable);
  elements.form.addEventListener("submit", handleSubmit);
  elements.resetBtn.addEventListener("click", resetForm);
  elements.printBtn.addEventListener("click", () => window.print());
  elements.fillExampleBtn.addEventListener("click", fillExampleScores);
}

function renderMajorOptions() {
  Object.entries(majors).forEach(([key, major]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = major.name;
    elements.majorSelect.appendChild(option);
  });
}

function getActiveSubjects() {
  return elements.calculationType.value === "industri" ? industrySubjects : allSubjects;
}

function renderInputTable() {
  const type = elements.calculationType.value;
  const majorKey = elements.majorSelect.value;
  const selectedMajor = majors[majorKey];
  const subjects = getActiveSubjects();

  clearError();
  elements.resultSection.hidden = true;
  elements.printBtn.disabled = true;

  const showWeight = type === "industri";
  const headerCells = ["No", "Mata Pelajaran"];

  if (showWeight) {
    headerCells.push("Bobot");
  }

  semesters.forEach((semester) => headerCells.push(`Semester ${semester}`));

  elements.inputTableHead.innerHTML = `
    <tr>${headerCells.map((cell) => `<th>${cell}</th>`).join("")}</tr>
  `;

  elements.inputTableBody.innerHTML = subjects
    .map((subject, index) => {
      const weightCell = showWeight
        ? `<td><span class="weight-pill">${selectedMajor ? selectedMajor.weights[subject] : "-"}</span></td>`
        : "";

      const inputCells = semesters
        .map(
          (semester) => `
          <td>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              inputmode="decimal"
              data-subject="${subject}"
              data-semester="${semester}"
              placeholder="0-100"
              aria-label="${subject} semester ${semester}"
            />
          </td>`
        )
        .join("");

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${subject}</td>
          ${weightCell}
          ${inputCells}
        </tr>`;
    })
    .join("");

  updateModeInfo();
}

function updateModeInfo() {
  const type = elements.calculationType.value;
  const majorKey = elements.majorSelect.value;
  const selectedMajor = majors[majorKey];

  if (!type) {
    elements.modeInfo.hidden = true;
    elements.tableHint.textContent = "Pilih jurusan dan jenis perhitungan terlebih dahulu.";
    return;
  }

  if (type === "rapor") {
    elements.modeInfo.hidden = false;
    elements.modeInfo.innerHTML = `
      <strong>Mode Rapor:</strong> semua ${allSubjects.length} mata pelajaran dihitung. Nilai akhir adalah rata-rata R1 sampai R5.
    `;
    elements.tableHint.textContent = "Masukkan semua nilai mapel dari semester 1 sampai semester 5.";
    return;
  }

  if (!selectedMajor) {
    elements.modeInfo.hidden = false;
    elements.modeInfo.innerHTML = `
      <strong>Mode Industri:</strong> pilih jurusan terlebih dahulu agar bobot mapel tampil.
    `;
    elements.tableHint.textContent = "Pilih jurusan agar bobot industri bisa ditampilkan.";
    return;
  }

  const weightsText = Object.entries(selectedMajor.weights)
    .map(([subject, weight]) => `${subject}: ${weight}`)
    .join(" | ");

  elements.modeInfo.hidden = false;
  elements.modeInfo.innerHTML = `
    <strong>Mode Industri - ${selectedMajor.name}:</strong> ${weightsText}. Total bobot: ${getTotalWeight(selectedMajor.weights)}.
  `;
  elements.tableHint.textContent = "Masukkan nilai 5 mapel utama. Sistem akan menghitung nilai berbobot otomatis.";
}

function handleSubmit(event) {
  event.preventDefault();
  clearError();

  const validation = validateInput();
  if (!validation.isValid) {
    showError(validation.messages);
    return;
  }

  const type = elements.calculationType.value;
  const result = type === "rapor" ? calculateRapor() : calculateIndustri();
  renderResult(result);
}

function validateInput() {
  const messages = [];
  const studentName = elements.studentName.value.trim();
  const nisn = elements.nisn.value.trim();
  const majorKey = elements.majorSelect.value;
  const type = elements.calculationType.value;

  if (!studentName) messages.push("Nama siswa wajib diisi.");
  if (!nisn) messages.push("NISN wajib diisi.");
  if (!majorKey) messages.push("Jurusan wajib dipilih.");
  if (!type) messages.push("Jenis perhitungan wajib dipilih.");

  const inputs = getScoreInputs();
  inputs.forEach((input) => {
    const value = input.value.trim();
    const subject = input.dataset.subject;
    const semester = input.dataset.semester;

    if (value === "") {
      messages.push(`Nilai ${subject} semester ${semester} masih kosong.`);
      return;
    }

    const score = Number(value);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      messages.push(`Nilai ${subject} semester ${semester} harus angka 0 sampai 100.`);
    }
  });

  return {
    isValid: messages.length === 0,
    messages,
  };
}

function getScoreInputs() {
  return Array.from(elements.inputTableBody.querySelectorAll("input[data-subject][data-semester]"));
}

function getScoresBySubject() {
  const scores = {};
  getScoreInputs().forEach((input) => {
    const subject = input.dataset.subject;
    const semester = Number(input.dataset.semester);
    const score = Number(input.value);

    if (!scores[subject]) scores[subject] = {};
    scores[subject][semester] = score;
  });
  return scores;
}

function calculateRapor() {
  const scores = getScoresBySubject();
  const semesterResults = semesters.map((semester) => {
    const total = allSubjects.reduce((sum, subject) => sum + scores[subject][semester], 0);
    const average = total / allSubjects.length;

    return {
      semester,
      label: `R${semester}`,
      total,
      average,
      formula: `${formatNumber(total)} / ${allSubjects.length}`,
    };
  });

  const finalScore = getAverage(semesterResults.map((item) => item.average));

  return buildResultObject({
    typeLabel: "Rapor - Semua Mapel",
    semesterResults,
    finalScore,
    subjects: allSubjects,
    scores,
    weights: null,
  });
}

function calculateIndustri() {
  const major = majors[elements.majorSelect.value];
  const scores = getScoresBySubject();
  const weights = major.weights;
  const totalWeight = getTotalWeight(weights);

  const semesterResults = semesters.map((semester) => {
    const weightedTotal = industrySubjects.reduce((sum, subject) => {
      return sum + scores[subject][semester] * weights[subject];
    }, 0);

    const average = weightedTotal / totalWeight;

    return {
      semester,
      label: `R${semester}`,
      total: weightedTotal,
      average,
      formula: `${formatNumber(weightedTotal)} / ${totalWeight}`,
    };
  });

  const finalScore = getAverage(semesterResults.map((item) => item.average));

  return buildResultObject({
    typeLabel: "Industri / Kelas Industri",
    semesterResults,
    finalScore,
    subjects: industrySubjects,
    scores,
    weights,
  });
}

function buildResultObject({ typeLabel, semesterResults, finalScore, subjects, scores, weights }) {
  const major = majors[elements.majorSelect.value];
  return {
    studentName: elements.studentName.value.trim(),
    nisn: elements.nisn.value.trim(),
    major,
    typeLabel,
    semesterResults,
    finalScore,
    status: getStatus(finalScore),
    subjects,
    scores,
    weights,
  };
}

function renderResult(result) {
  elements.resultSection.hidden = false;
  elements.printBtn.disabled = false;

  elements.resultSummary.innerHTML = `
    <div class="summary-box">
      <span>Nama Siswa</span>
      <strong>${escapeHtml(result.studentName)}</strong>
      <p>NISN: ${escapeHtml(result.nisn)}</p>
    </div>
    <div class="summary-box">
      <span>Jurusan & Mode</span>
      <strong>${result.major.name}</strong>
      <p>${result.typeLabel}</p>
    </div>
    <div class="final-box">
      <span>Nilai Akhir</span>
      <strong>${formatNumber(result.finalScore)}</strong>
      <div class="status ${result.status.className}">${result.status.text}</div>
    </div>
  `;

  elements.semesterCards.innerHTML = result.semesterResults
    .map(
      (item) => `
      <div class="semester-card">
        <span>${item.label} / Semester ${item.semester}</span>
        <strong>${formatNumber(item.average)}</strong>
        <p>${item.formula}</p>
      </div>`
    )
    .join("");

  renderDetailTable(result);
  elements.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderDetailTable(result) {
  const showWeight = Boolean(result.weights);
  const headerCells = ["Mata Pelajaran"];

  if (showWeight) headerCells.push("Bobot");
  semesters.forEach((semester) => headerCells.push(`SM.${semester}`));
  if (showWeight) semesters.forEach((semester) => headerCells.push(`Nilai Bobot SM.${semester}`));

  elements.detailTableHead.innerHTML = `
    <tr>${headerCells.map((cell) => `<th>${cell}</th>`).join("")}</tr>
  `;

  const rows = result.subjects
    .map((subject) => {
      const weightCell = showWeight ? `<td>${result.weights[subject]}</td>` : "";
      const scoreCells = semesters
        .map((semester) => `<td>${formatNumber(result.scores[subject][semester])}</td>`)
        .join("");
      const weightedCells = showWeight
        ? semesters
            .map((semester) => `<td>${formatNumber(result.scores[subject][semester] * result.weights[subject])}</td>`)
            .join("")
        : "";

      return `
        <tr>
          <td>${subject}</td>
          ${weightCell}
          ${scoreCells}
          ${weightedCells}
        </tr>`;
    })
    .join("");

  const recapRow = `
    <tr>
      <td><strong>Hasil Rata-rata</strong></td>
      ${showWeight ? `<td><strong>Total Bobot: ${getTotalWeight(result.weights)}</strong></td>` : ""}
      ${result.semesterResults.map((item) => `<td><strong>${formatNumber(item.average)}</strong></td>`).join("")}
      ${showWeight ? result.semesterResults.map((item) => `<td><strong>${formatNumber(item.total)}</strong></td>`).join("") : ""}
    </tr>`;

  elements.detailTableBody.innerHTML = rows + recapRow;
}

function getStatus(score) {
  if (score >= 85) return { text: "Sangat Baik", className: "excellent" };
  if (score >= 75) return { text: "Baik", className: "good" };
  if (score >= 65) return { text: "Cukup", className: "enough" };
  return { text: "Perlu Dipertimbangkan", className: "low" };
}

function getAverage(numbers) {
  return numbers.reduce((sum, item) => sum + item, 0) / numbers.length;
}

function getTotalWeight(weights) {
  return Object.values(weights).reduce((sum, weight) => sum + weight, 0);
}

function formatNumber(number) {
  return Number(number).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function showError(messages) {
  const uniqueMessages = [...new Set(messages)];
  const firstMessages = uniqueMessages.slice(0, 12);
  const remaining = uniqueMessages.length - firstMessages.length;

  elements.errorBox.hidden = false;
  elements.errorBox.innerHTML = `
    <strong>Periksa kembali input:</strong>
    <ul>
      ${firstMessages.map((message) => `<li>${message}</li>`).join("")}
      ${remaining > 0 ? `<li>Dan ${remaining} kesalahan lainnya.</li>` : ""}
    </ul>
  `;
  elements.errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearError() {
  elements.errorBox.hidden = true;
  elements.errorBox.innerHTML = "";
}

function resetForm() {
  elements.form.reset();
  clearError();
  elements.resultSection.hidden = true;
  elements.printBtn.disabled = true;
  renderInputTable();
}

function fillExampleScores() {
  if (!elements.majorSelect.value) elements.majorSelect.value = "RPL";
  if (!elements.calculationType.value) elements.calculationType.value = "industri";
  renderInputTable();

  const exampleScores = {
    "Pendidikan Agama & Budi Pekerti": [80, 80, 80, 75, 85],
    PPKn: [85, 75, 85, 80, 80],
    "Bahasa Indonesia": [85, 80, 85, 80, 80],
    Matematika: [80, 80, 80, 75, 75],
    IPA: [75, 75, 75, 75, 80],
    IPS: [80, 75, 80, 85, 85],
    PJOK: [80, 85, 80, 80, 80],
    Informatika: [75, 80, 75, 85, 85],
    "Bahasa Inggris": [75, 85, 75, 85, 80],
    "Seni Budaya / Prakarya": [85, 85, 85, 70, 70],
  };

  getScoreInputs().forEach((input) => {
    const subject = input.dataset.subject;
    const semesterIndex = Number(input.dataset.semester) - 1;
    input.value = exampleScores[subject][semesterIndex];
  });
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

init();
