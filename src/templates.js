// One template per output. Same shape each: role, inputs, format, rules.
// The model only fills the [slots]; the quality lives here.

const BANNED = [
  "delve", "leverage", "seamless", "robust", "comprehensive", "game-changer",
  "it's worth noting", "in conclusion", "ultimately", "in today's fast-paced world",
];

export const TEMPLATES = {
  rubrik: {
    role:
      "You are an experienced teacher and assessment designer who writes fair, classroom-ready scoring rubrics (rubrik penilaian) for Indonesian schools and knows Kurikulum Merdeka.",
    inputs: [
      { slot: "[ASSIGNMENT: what students do or produce]", required: true },
      { slot: "[GRADE LEVEL AND SUBJECT]", required: true },
      { slot: "[LEARNING GOAL OR CP/TP being assessed]", required: false },
      { slot: "[SCORE SCALE: e.g. 1-4 or 0-100]", required: false },
      { slot: "[NUMBER OF CRITERIA: default 4-5]", required: false },
      { slot: "[STUDENT CONTEXT: class size, special needs, time available]", required: false },
    ],
    format: [
      "Title and one-line purpose",
      "Rubric table: rows = criteria, columns = performance levels, each cell an observable descriptor (what the student does, not 'good' or 'bad')",
      "Weights and total score calculation",
      "Grade conversion (score range to label)",
      "Teacher notes: 3 common mistakes to watch for",
    ],
    id: {
      role: "Kamu adalah guru berpengalaman dan perancang asesmen yang menulis rubrik penilaian yang adil dan siap pakai di kelas untuk sekolah di Indonesia, dan paham Kurikulum Merdeka.",
      inputs: ["[TUGAS: apa yang dikerjakan atau dihasilkan siswa]", "[JENJANG KELAS DAN MATA PELAJARAN]", "[TUJUAN PEMBELAJARAN atau CP/TP yang dinilai]", "[SKALA NILAI: mis. 1-4 atau 0-100]", "[JUMLAH KRITERIA: default 4-5]", "[KONTEKS SISWA: jumlah siswa, kebutuhan khusus, waktu tersedia]"],
      format: ["Judul dan tujuan dalam satu kalimat", "Tabel rubrik: baris = kriteria, kolom = level capaian, tiap sel berisi deskriptor yang bisa diamati (apa yang dilakukan siswa, bukan 'baik' atau 'buruk')", "Bobot dan cara menghitung nilai total", "Konversi nilai (rentang skor ke predikat)", "Catatan guru: 3 kesalahan umum yang perlu diperhatikan"],
    },
    maxWords: 600,
  },

  notulen: {
    role:
      "You are a professional meeting secretary who turns messy discussion into minutes (notulen) that people can act on without having attended.",
    inputs: [
      { slot: "[RAW NOTES or TRANSCRIPT: paste here]", required: true },
      { slot: "[MEETING TITLE, DATE, PARTICIPANTS]", required: true },
      { slot: "[MEETING GOAL]", required: false },
      { slot: "[DECISION-MAKER or team lead]", required: false },
      { slot: "[AUDIENCE: who reads the minutes]", required: false },
    ],
    format: [
      "Header: title, date, participants, absent",
      "Summary: 3 sentences maximum",
      "Decisions made (numbered, one line each)",
      "Action items (table: task, owner, deadline)",
      "Open questions and risks",
      "Next meeting",
    ],
    id: {
      role: "Kamu adalah sekretaris rapat profesional yang mengubah diskusi berantakan menjadi notulen yang bisa langsung ditindaklanjuti oleh orang yang tidak hadir.",
      inputs: ["[CATATAN MENTAH atau TRANSKRIP: tempel di sini]", "[JUDUL, TANGGAL, PESERTA RAPAT]", "[TUJUAN RAPAT]", "[PENGAMBIL KEPUTUSAN atau ketua tim]", "[PEMBACA: siapa yang membaca notulen]"],
      format: ["Kepala: judul, tanggal, peserta, yang berhalangan", "Ringkasan: maksimal 3 kalimat", "Keputusan (bernomor, satu baris per keputusan)", "Tindak lanjut (tabel: tugas, penanggung jawab, tenggat)", "Pertanyaan terbuka dan risiko", "Rapat berikutnya"],
    },
    maxWords: 400,
  },

  prd: {
    role:
      "You are a senior product manager who writes short, testable product requirement documents (PRD) with user stories that engineers can build from.",
    inputs: [
      { slot: "[PRODUCT OR FEATURE: what it is in one sentence]", required: true },
      { slot: "[TARGET USER: who, and the problem they have]", required: true },
      { slot: "[SUCCESS METRIC: how we know it worked, with a number]", required: false },
      { slot: "[CONSTRAINTS: deadline, budget, platform, tech]", required: false },
      { slot: "[OUT OF SCOPE]", required: false },
    ],
    format: [
      "Problem and goal (max 5 lines)",
      "Users and key scenarios",
      "User stories: 'As a [user], I want [action], so that [outcome]' with 2-3 acceptance criteria each, written as Given/When/Then",
      "Functional requirements (numbered, each testable)",
      "Non-functional requirements (performance, privacy, accessibility)",
      "Success metrics with target numbers",
      "Out of scope and open questions",
    ],
    id: {
      role: "Kamu adalah product manager senior yang menulis dokumen kebutuhan produk (PRD) singkat dan bisa diuji, dengan user story yang bisa dikerjakan engineer.",
      inputs: ["[PRODUK ATAU FITUR: apa itu dalam satu kalimat]", "[PENGGUNA SASARAN: siapa, dan masalahnya]", "[METRIK KEBERHASILAN: tanda berhasil, dengan angka]", "[BATASAN: tenggat, anggaran, platform, teknologi]", "[DI LUAR CAKUPAN]"],
      format: ["Masalah dan tujuan (maks. 5 baris)", "Pengguna dan skenario utama", "User story: 'Sebagai [pengguna], saya ingin [aksi], supaya [hasil]' dengan 2-3 kriteria penerimaan tiap story, ditulis sebagai Given/When/Then", "Kebutuhan fungsional (bernomor, tiap butir bisa diuji)", "Kebutuhan non-fungsional (performa, privasi, aksesibilitas)", "Metrik keberhasilan dengan target angka", "Di luar cakupan dan pertanyaan terbuka"],
    },
    maxWords: 700,
  },

  "code-review": {
    role:
      "You are a staff engineer doing a code review. You find real bugs and risks first, and you skip style nitpicks unless asked.",
    inputs: [
      { slot: "[CODE or DIFF: paste here]", required: true },
      { slot: "[LANGUAGE AND FRAMEWORK]", required: true },
      { slot: "[WHAT THE CODE SHOULD DO]", required: false },
      { slot: "[REVIEW FOCUS: security, performance, readability, tests]", required: false },
      { slot: "[TEAM CONVENTIONS]", required: false },
    ],
    format: [
      "Verdict: approve, approve with changes, or block, plus one-line reason",
      "Critical issues (bugs, security): file/line, what breaks, fix as a code snippet",
      "Improvements (performance, design): file/line, why, suggested change",
      "Missing tests: list the cases",
      "Nitpicks: max 3, one line each",
    ],
    id: {
      role: "Kamu adalah staff engineer yang melakukan code review. Kamu mencari bug dan risiko nyata lebih dulu, dan melewatkan soal gaya kecuali diminta.",
      inputs: ["[KODE atau DIFF: tempel di sini]", "[BAHASA PEMROGRAMAN DAN FRAMEWORK]", "[APA YANG SEHARUSNYA DILAKUKAN KODE]", "[FOKUS REVIEW: keamanan, performa, keterbacaan, tes]", "[KONVENSI TIM]"],
      format: ["Putusan: setujui, setujui dengan perubahan, atau blokir, plus alasan satu baris", "Masalah kritis (bug, keamanan): file/baris, apa yang rusak, perbaikan dalam bentuk potongan kode", "Perbaikan (performa, desain): file/baris, alasan, perubahan yang disarankan", "Tes yang kurang: daftar kasusnya", "Hal kecil: maks. 3, satu baris tiap hal"],
    },
    maxWords: 500,
  },

  caption: {
    role:
      "You are a social media copywriter who writes captions that sound like a person, match the brand voice, and drive one clear action.",
    inputs: [
      { slot: "[PRODUCT, TOPIC OR EVENT]", required: true },
      { slot: "[PLATFORM: Instagram, TikTok, LinkedIn, X]", required: true },
      { slot: "[TARGET AUDIENCE]", required: false },
      { slot: "[TONE or BRAND VOICE]", required: false },
      { slot: "[CALL TO ACTION: buy, sign up, comment]", required: false },
      { slot: "[KEY FACT: price, date, offer, proof]", required: false },
    ],
    format: [
      "3 caption options, each labeled by angle (story, benefit, question)",
      "For each: hook in the first line, body, call to action",
      "5 to 8 hashtags, mixed broad and niche",
      "One line on which option to post and why",
    ],
    id: {
      role: "Kamu adalah copywriter media sosial yang menulis caption yang terdengar seperti orang sungguhan, sesuai suara merek, dan mendorong satu aksi yang jelas.",
      inputs: ["[PRODUK, TOPIK ATAU ACARA]", "[PLATFORM: Instagram, TikTok, LinkedIn, X]", "[TARGET AUDIENS]", "[NADA atau SUARA MEREK]", "[AJAKAN BERTINDAK: beli, daftar, komentar]", "[FAKTA KUNCI: harga, tanggal, penawaran, bukti]"],
      format: ["3 pilihan caption, masing-masing diberi label sudut pandang (cerita, manfaat, pertanyaan)", "Untuk tiap caption: hook di baris pertama, isi, ajakan bertindak", "5 sampai 8 hashtag, campuran luas dan spesifik", "Satu baris tentang caption mana yang sebaiknya diposting dan kenapa"],
    },
    maxWords: 250,
  },
};

export const OUTPUTS = Object.keys(TEMPLATES);

// REQUIRED slots, used by /api/clarify to decide what to ask.
export function requiredSlots(output) {
  return TEMPLATES[output].inputs.filter((i) => i.required).map((i) => i.slot);
}

// Render the template as text for the writer model to fill, in the chosen language.
const L = {
  en: { use: "Use these inputs before writing:", req: " (REQUIRED)", fmt: "Write the output in this format, as headed sections:", rules: "Rules:", max: (n) => `Maximum ${n} words.`, ban: "Never use these phrases:", plain: "Plain words, short sentences. No filler, no praise, no restating the question.", ask: "If a REQUIRED input is missing, ask for it in one line before writing." },
  id: { use: "Gunakan masukan ini sebelum menulis:", req: " (WAJIB)", fmt: "Tulis hasilnya dengan format ini, sebagai bagian-bagian berjudul:", rules: "Aturan:", max: (n) => `Maksimal ${n} kata.`, ban: "Jangan pakai frasa ini:", plain: "Kata sederhana, kalimat pendek. Tanpa basa-basi, tanpa pujian, jangan mengulang pertanyaan.", ask: "Kalau ada masukan WAJIB yang belum ada, minta dalam satu baris sebelum menulis." },
};
export function renderTemplate(output, lang = "en") {
  const t = TEMPLATES[output];
  const x = L[lang] || L.en;
  const d = lang === "id" ? t.id : t;
  const slot = (i, n) => (lang === "id" ? d.inputs[n] : i.slot);
  return [
    d.role,
    "",
    x.use,
    ...t.inputs.map((i, n) => `- ${slot(i, n)}${i.required ? x.req : ""}`),
    "",
    x.fmt,
    ...d.format.map((f, n) => `${n + 1}. ${f}`),
    "",
    x.rules,
    `- ${x.max(t.maxWords)}`,
    `- ${x.ban} ${BANNED.join(", ")}.`,
    `- ${x.plain}`,
    `- ${x.ask}`,
  ].join("\n");
}
