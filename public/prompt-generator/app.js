(function () {
  'use strict';
  var OUTPUTS = [
    ['rubrik', 'Rubrik penilaian', 'Grading rubric', 'Guru, dosen, TA', 'Teachers, lecturers, TAs'],
    ['notulen', 'Notulen rapat', 'Meeting notes', 'Manager, tim', 'Managers, teams'],
    ['prd', 'PRD dan user story', 'PRD and user stories', 'Product manager', 'Product managers'],
    ['code-review', 'Code review', 'Code review', 'Engineer', 'Engineers'],
    ['caption', 'Caption dan copywriting', 'Captions and copywriting', 'Marketer', 'Marketers']
  ];
  var KEYS = ['role', 'inputs', 'format', 'rules'];
  var LINKS = [['Gemini', 'https://gemini.google.com/app'], ['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/new']];
  var T = {
    id: {
      h1: 'Prompt generator gratis: tulis permintaan kasar, dapat prompt siap pakai', sub: 'Untuk Gemini, ChatGPT dan Claude. Gratis, tanpa daftar.',
      l1: '1 · KAMU MAU MEMBUAT APA?', l2: '2 · TULIS PERMINTAANMU, SEKASAR APA PUN', l3: '3 · BIAR LEBIH TEPAT (BOLEH DILEWATI)',
      qhint: 'Tekan “Tanya dulu” untuk dapat pertanyaan singkat dari permintaanmu.', qnone: 'Permintaanmu sudah cukup jelas. Langsung buat prompt.',
      clarify: 'Tanya dulu', gen: 'Buat prompt', ans: 'Jawaban',
      loadQ: 'Menyiapkan pertanyaan...', loadG: 'Menyusun prompt...', rh: 'Prompt jadi', empty: 'Prompt kamu muncul di sini setelah dibuat.',
      count: '{w} kata · cek {n}/5 lolos', why: 'Kenapa begini?', cmp: 'Bandingkan dengan aslinya', orig: 'ASLINYA', whyp: 'Kenapa: ',
      lbl: { role: 'PERAN', inputs: 'DATA', format: 'FORMAT', rules: 'ATURAN' },
      whys: { role: 'Peran memberi model sudut pandang dan standar kerja.', inputs: 'Data konkret mencegah model mengarang angka atau konteks.', format: 'Format menentukan bentuk hasil, jadi bisa langsung dipakai.', rules: 'Aturan menutup kebiasaan buruk model: kabur, panjang, generik.' },
      copy: 'Salin prompt', copied: 'Prompt tersalin', edit: 'Ubah', back: 'Kembali', from: 'Dari: “{a}”', test: 'Uji langsung di ',
      askEmpty: 'Tulis permintaanmu dulu.',
      e400: 'Permintaan tidak bisa diproses. Periksa isinya, lalu coba lagi.',
      e429: 'Batas pemakaian gratis harian sudah tercapai. Coba lagi nanti.',
      e500: 'Ada gangguan di server. Coba lagi sebentar lagi.', enet: 'Tidak bisa terhubung. Periksa koneksi, lalu coba lagi.',
      copyFail: 'Gagal menyalin. Pilih teks prompt lalu salin manual.'
    },
    en: {
      h1: 'Free prompt generator: write a rough ask, get a ready-to-use prompt', sub: 'For Gemini, ChatGPT and Claude. Free, no sign-up.',
      l1: '1 · WHAT DO YOU WANT TO MAKE?', l2: '2 · WRITE YOUR ASK, AS ROUGH AS YOU LIKE', l3: '3 · FOR A SHARPER RESULT (OPTIONAL)',
      qhint: 'Press “Ask me first” to get short questions about your request.', qnone: 'Your ask is clear enough. Go ahead and build the prompt.',
      clarify: 'Ask me first', gen: 'Build prompt', ans: 'Answer',
      loadQ: 'Preparing questions...', loadG: 'Writing your prompt...', rh: 'Your prompt', empty: 'Your prompt shows up here once it is built.',
      count: '{w} words · {n}/5 checks pass', why: 'Why this way?', cmp: 'Compare with the original', orig: 'ORIGINAL', whyp: 'Why: ',
      lbl: { role: 'ROLE', inputs: 'INPUTS', format: 'FORMAT', rules: 'RULES' },
      whys: { role: 'The role gives the model a point of view and a work standard.', inputs: 'Concrete inputs stop the model from inventing numbers or context.', format: 'The format sets the shape of the result, so you can use it right away.', rules: 'Rules close the model\'s bad habits: vague, long, generic.' },
      copy: 'Copy prompt', copied: 'Prompt copied', edit: 'Edit', back: 'Back', from: 'From: “{a}”', test: 'Try it in ',
      askEmpty: 'Write your ask first.',
      e400: 'The request could not be processed. Check the text and try again.',
      e429: 'The free daily limit has been hit. Try again later.',
      e500: 'The server had a problem. Try again in a moment.', enet: 'Could not connect. Check your connection and try again.',
      copyFail: 'Copy failed. Select the prompt text and copy it by hand.'
    }
  };
  var $ = function (id) { return document.getElementById(id); };
  var lang = 'id';
  try { var sv = localStorage.getItem('pg-lang'); if (sv === 'en' || sv === 'id') lang = sv; } catch (e) {}
  var st = { output: 'rubrik', ask: '', questions: [], asked: false, answers: {}, result: null, mres: false, busy: false, errKey: null, why: false, cmp: false, copied: false };
  var t = function (k) { return T[lang][k]; };
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); };
  var isMobile = function () { return window.matchMedia('(max-width: 959px)').matches; };
  function out() { return OUTPUTS.filter(function (x) { return x[0] === st.output; })[0] || OUTPUTS[0]; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function sections() {
    var r = st.result; if (!r) return [];
    var s = Array.isArray(r.sections) ? r.sections.filter(function (x) { return x && KEYS.indexOf(x.key) >= 0 && typeof x.text === 'string' && x.text.trim(); }) : [];
    return s.length ? s : [{ key: 'role', text: r.prompt }];
  }
  function tryLinks(box) {
    box.textContent = t('test');
    LINKS.forEach(function (l, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      var a = el('a', '', l[0]); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; box.appendChild(a);
    });
  }

  function renderOutputs() {
    var box = $('outputs'); box.innerHTML = '';
    OUTPUTS.forEach(function (o) {
      var b = el('button', 'row'); b.type = 'button'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(st.output === o[0]));
      var name = lang === 'id' ? o[1] : o[2];
      b.setAttribute('aria-label', name);
      var n = el('span', 'n'); n.appendChild(document.createTextNode(name)); n.appendChild(el('span', 'w', lang === 'id' ? o[3] : o[4]));
      var d = el('span', 'dot'); d.setAttribute('aria-hidden', 'true');
      b.appendChild(n); b.appendChild(d);
      b.addEventListener('click', function () {
        if (st.output !== o[0]) { st.output = o[0]; st.questions = []; st.asked = false; st.answers = {}; renderQs(); }
        renderOutputs(); renderResult();
      });
      box.appendChild(b);
    });
  }
  function renderQs() {
    var ol = $('qs'); ol.innerHTML = '';
    st.questions.forEach(function (q, i) {
      var li = el('li'); var id = 'q' + i;
      var lab = el('label', '', q); lab.setAttribute('for', id);
      var inp = el('input'); inp.type = 'text'; inp.id = id; inp.maxLength = 500; inp.value = st.answers[q] || '';
      inp.addEventListener('input', function () { st.answers[q] = inp.value; });
      var b = el('div', 'qb'); b.appendChild(lab); b.appendChild(inp);
      li.appendChild(el('span', 'qn', String(i + 1))); li.appendChild(b); ol.appendChild(li);
    });
    $('qhint').textContent = st.questions.length ? '' : (st.asked ? t('qnone') : t('qhint'));
    $('qhint').hidden = !!st.questions.length;
  }
  function renderResult() {
    var r = st.result;
    $('empty').hidden = !!r; $('res').hidden = !r;
    $('mname').textContent = lang === 'id' ? out()[1] : out()[2];
    $('mlang').textContent = lang.toUpperCase();
    if (!r) { $('bar').hidden = true; document.body.classList.remove('m-result'); return; }
    var words = r.prompt.trim().split(/\s+/).length;
    var n = ['role', 'inputs', 'format', 'rules', 'length'].filter(function (k) { return r.checks && r.checks[k] === true; }).length;
    $('count').textContent = fmt(t('count'), { w: words, n: n });
    $('tWhy').checked = st.why; $('tCmp').checked = st.cmp;
    $('cmp').hidden = !st.cmp; $('cmpT').textContent = st.ask;
    var bx = $('blocks'); bx.innerHTML = '';
    sections().forEach(function (s) {
      var row = el('div', 'bl'); var b = el('div', 'bl-b');
      b.appendChild(el('p', '', s.text));
      if (st.why) b.appendChild(el('p', 'why', t('whyp') + t('whys')[s.key]));
      row.appendChild(el('span', 'bl-l', t('lbl')[s.key])); row.appendChild(b); bx.appendChild(row);
    });
    $('mfrom').textContent = fmt(t('from'), { a: st.ask });
    var on = st.mres && isMobile();
    document.body.classList.toggle('m-result', st.mres);
    $('bar').hidden = !st.mres || !isMobile();
    void on;
  }
  function renderStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    $('h1').textContent = t('h1'); $('sub').textContent = t('sub');
    $('l1').textContent = t('l1'); $('l2').textContent = t('l2'); $('l3').textContent = t('l3');
    $('clarify').textContent = t('clarify'); $('gen').textContent = t('gen');
    $('rh').textContent = t('rh'); $('empty').textContent = t('empty');
    $('tWhyL').textContent = t('why'); $('tCmpL').textContent = t('cmp'); $('cmpL').textContent = t('orig');
    $('mback').setAttribute('aria-label', t('back')); $('edit').textContent = t('edit');
    $('copy').textContent = st.copied ? t('copied') : t('copy'); $('copyM').textContent = st.copied ? t('copied') : t('copy');
    tryLinks($('try')); tryLinks($('tryM'));
    renderOutputs(); renderQs(); renderResult(); renderErr();
  }
  function renderErr() {
    var e = $('error');
    if (st.errKey) { e.textContent = t(st.errKey); e.hidden = false; } else { e.hidden = true; e.textContent = ''; }
  }
  function setBusy(msg) {
    st.busy = !!msg;
    $('status').textContent = msg || '';
    ['gen', 'clarify', 'copy', 'copyM'].forEach(function (id) { $(id).disabled = st.busy; });
  }
  function api(path, body) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .catch(function () { throw { key: 'enet' }; })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw { key: r.status === 429 ? 'e429' : r.status === 400 ? 'e400' : 'e500' };
          return j;
        });
      });
  }
  function fail(e) { setBusy(null); st.errKey = (e && e.key) || 'e500'; renderErr(); }
  function readAsk() {
    var ask = $('ask').value.trim();
    if (!ask) { st.errKey = 'askEmpty'; renderErr(); $('ask').focus(); return null; }
    return ask;
  }

  function clarify() {
    if (st.busy) return;
    var ask = readAsk(); if (!ask) return;
    st.ask = ask; st.errKey = null; renderErr(); setBusy(t('loadQ'));
    api('api/clarify', { output: st.output, ask: ask, lang: lang }).then(function (j) {
      setBusy(null);
      st.questions = (Array.isArray(j.questions) ? j.questions : []).filter(function (q) { return typeof q === 'string' && q.trim(); }).slice(0, 3);
      st.asked = true; st.answers = {}; renderQs();
      if (st.questions.length) $('q0').focus();
    }).catch(fail);
  }
  function answers() {
    var a = {};
    st.questions.forEach(function (q) { var v = (st.answers[q] || '').trim(); if (v) a[q] = v; });
    return a;
  }
  function generate() {
    if (st.busy) return;
    var ask = readAsk(); if (!ask) return;
    st.ask = ask; st.errKey = null; renderErr(); setBusy(t('loadG'));
    api('api/generate', { output: st.output, ask: ask, answers: answers(), lang: lang }).then(function (j) {
      setBusy(null);
      if (!j || typeof j.prompt !== 'string' || !j.prompt) throw { key: 'e500' };
      st.result = j; st.mres = true; st.copied = false; renderResult();
      if (isMobile()) window.scrollTo(0, 0);
      $('rh').focus({ preventScroll: !isMobile() });
      if (!isMobile()) $('right').scrollIntoView({ block: 'nearest' });
    }).catch(fail);
  }
  function edit() {
    st.mres = false; renderResult(); st.errKey = null; renderErr();
    window.scrollTo(0, 0); $('ask').focus();
  }
  function copy() {
    var text = st.result && st.result.prompt; if (!text) return;
    var done = function () {
      st.copied = true; $('rstatus').textContent = t('copied'); renderStatic();
      setTimeout(function () { st.copied = false; $('rstatus').textContent = ''; renderStatic(); }, 1800);
    };
    var legacy = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) done(); else { $('rstatus').textContent = t('copyFail'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, legacy); else legacy();
  }

  $('gen').addEventListener('click', generate);
  $('clarify').addEventListener('click', clarify);
  $('mback').addEventListener('click', edit);
  $('edit').addEventListener('click', edit);
  $('copy').addEventListener('click', copy);
  $('copyM').addEventListener('click', copy);
  $('tWhy').addEventListener('change', function () { st.why = this.checked; renderResult(); });
  $('tCmp').addEventListener('change', function () { st.cmp = this.checked; renderResult(); });
  window.addEventListener('resize', function () { if (st.result) renderResult(); });
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (lang === b.dataset.lang) return;
      lang = b.dataset.lang; try { localStorage.setItem('pg-lang', lang); } catch (e) {}
      st.questions = []; st.asked = false; st.answers = {}; st.result = null; st.mres = false;
      renderStatic();
    });
  });
  renderStatic();
})();
