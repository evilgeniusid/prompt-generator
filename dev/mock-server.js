// Dev only. Serves public/ and fakes /prompt-generator/api/clarify and /prompt-generator/api/generate.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.startsWith('/prompt-generator/api/')) {
    let b = ''; req.on('data', c => b += c); req.on('end', () => {
      let j; try { j = JSON.parse(b); } catch { return send(res, 400, { error: 'bad json' }); }
      if (!j.output || !j.ask) return send(res, 400, { error: 'missing fields' });
      if (/429/.test(j.ask)) return send(res, 429, { error: 'limit' });
      if (/500/.test(j.ask)) return send(res, 500, { error: 'boom' });
      setTimeout(() => {
        if (req.url === '/prompt-generator/api/clarify') return send(res, 200, { questions: /nol/.test(j.ask) ? [] : ['Untuk kelas berapa?', 'Berapa kriteria yang kamu mau?'] });
        if (req.url === '/prompt-generator/api/generate') {
          const en = j.lang === 'en';
          const ans = Object.values(j.answers || {}).join(', ');
          const role = en ? 'You are an experienced teacher who writes fair, easy-to-use grading rubrics.' : 'Kamu guru yang berpengalaman menyusun rubrik penilaian kinerja yang adil dan mudah dipakai.';
          const inputs = en ? '- Task: ' + j.ask + '\n- Details: ' + (ans || '[FILL IN] (REQUIRED)') + '\n- Scale: 1-4' : '- Tugas: ' + j.ask + '\n- Detail: ' + (ans || '[ISI] (WAJIB)') + '\n- Skala: 1-4';
          const format = en ? '1. Table: criteria in rows, scores 1-4 in columns.\n2. One observable sentence per cell.\n3. End with the total score.' : '1. Tabel: kriteria di baris, skor 1-4 di kolom.\n2. Tiap sel satu kalimat yang bisa diamati.\n3. Tutup dengan total skor.';
          const rules = en ? '- Maximum 200 words.\n- Never use these phrases: delve, leverage.\n- Plain words, short sentences.' : '- Maksimal 200 kata.\n- Jangan pakai frasa ini: menggali, memanfaatkan.\n- Kata sederhana, kalimat pendek.';
          const L = en ? ['Use these inputs before writing:', 'Write the output in this format, as headed sections:', 'Rules:'] : ['Gunakan masukan ini sebelum menulis:', 'Tulis hasilnya dengan format ini, sebagai bagian-bagian berjudul:', 'Aturan:'];
          const prompt = role + '\n\n' + L[0] + '\n' + inputs + '\n\n' + L[1] + '\n' + format + '\n\n' + L[2] + '\n' + rules;
          return send(res, 200, { prompt, checks: { role: true, inputs: true, format: true, rules: true, length: true }, sections: [{ key: 'role', text: role }, { key: 'inputs', text: inputs }, { key: 'format', text: format }, { key: 'rules', text: rules }] });
        }
        send(res, 404, { error: 'not found' });
      }, 500);
    }); return;
  }
  const p = req.url.split('?')[0]; const f = path.join(root, p === '/prompt-generator/' ? 'prompt-generator/index.html' : p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('not found'); } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
}).listen(process.env.PORT || 8788, () => console.log("mock up"));
