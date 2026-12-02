/* Oberfläche */
(function () {
  const FP = window.FP, store = FP.store, nf = FP.nf;
  const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const fresh = () => ({ profile: null, log: [], days: {}, customPlan: null, best: 0, meals: [] });
  let state = fresh();
  const ui = { loading: true, tab: 'home', step: 0, draft: null, editing: false, err: '', authMode: 'login', authMsg: '', ff: null, ffKey: '', planDraft: null, waterGoal: 8, wk: { sec: 'lex', cat: 'supp', q: '', open: '' }, calc: {}, gym: { plz: '', r: 10, res: null, msg: '', place: '' }, fd: { q: '', results: [], sel: null, manual: false, msg: '' } };

  const GOALS = { fat: 'Abnehmen', muscle: 'Muskelaufbau', strength: 'Kraft steigern', endurance: 'Ausdauer' };
  const EXP = { a: 'Anfänger', f: 'Fortgeschritten', e: 'Erfahren' };
  const EQUIP = { gym: 'Fitnessstudio', home: 'Zuhause', bw: 'Nur Körpergewicht' };
  const GEAR = [['db', 'Kurzhanteln'], ['bb', 'Langhantel'], ['bench', 'Hantelbank'], ['bar', 'Klimmzugstange'], ['band', 'Widerstandsbänder'], ['kb', 'Kettlebell']];
  const COND = [['knee', 'Knie'], ['back', 'Rücken'], ['shoulder', 'Schulter'], ['bp', 'Bluthochdruck / Herz'], ['diabetes', 'Diabetes'], ['pregnant', 'Schwangerschaft']];
  const DIET = { normal: 'Normal', mixed: 'Gemischt', fastfood: 'Nur Fast Food' };
  const STATUS = { ok: ['Realistisch', 'ok'], ambitious: ['Ambitioniert', 'warn'], unrealistic: ['Zeitraum zu knapp', 'bad'], done: ['Ziel erreicht', 'ok'] };
  const NUM = ['age', 'height', 'weight', 'days', 'minutes', 'weeks', 'targetWeight', 'liftNow', 'liftTarget', 'runDist', 'barMonths', 'barKcal', 'barProtein', 'barPortion', 'barMeals'];
  const MULTI = ['cond', 'gear', 'goals', 'style'];
  const STYLE = [['protein', 'Eiweißreich', '15 % mehr Protein'], ['nutrient', 'Nährstoffreich', 'viele Vitamine und Mineralstoffe'], ['fiber', 'Ballaststoffreich', 'macht lange satt']];
  const STYLE_TIPS = {
    protein: ['Eiweißreich', 'Zu jeder Mahlzeit eine Proteinquelle: Magerquark, Skyr, Hüttenkäse, Eier, Hähnchen, Pute, Fisch, Thunfisch, Tofu, Linsen, Harzer Käse. Als Snack: Proteinshake, Skyr oder Beef Jerky.'],
    nutrient: ['Nährstoffreich', 'Täglich 3 Portionen Gemüse und 2 Portionen Obst, möglichst bunt. Dazu regelmäßig Nüsse, Hülsenfrüchte, Eier, Vollkorn und 1–2× pro Woche fetter Fisch (Lachs, Hering). Wenig stark Verarbeitetes.'],
    fiber: ['Ballaststoffreich', 'Haferflocken, Vollkornbrot und -nudeln, Linsen, Bohnen, Kichererbsen, Leinsamen, Chiasamen, Beeren, Äpfel, Brokkoli, Möhren. Menge langsam steigern und viel trinken, sonst drückt der Bauch.'],
  };
  const goalNames = (p) => FP.goalsOf(p).map((g) => GOALS[g]).join(' + ');
  const DEFAULTS = { goals: null, sex: 'm', activity: 'leicht', exp: 'a', days: 3, minutes: 60, equip: 'gym', gear: ['db'], goal: 'fat', weeks: 12, diet: 'normal', ffScope: 'mcd', lift: 'bench', runDist: 5, bariatric: 'no', barMonths: '', barKcal: '', barProtein: '', barPortion: '', barMeals: '', cond: [], style: [], healthNote: '', fast: 'off', fastStart: '12:00' };
  const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const QUOTES = ['Du musst nicht perfekt sein – nur heute wieder auftauchen.', 'Eine Einheit ändert wenig. Hundert ändern alles.', 'Motivation bringt dich los, Gewohnheit bringt dich an.', 'Ein schlechtes Training schlägt kein Training.', 'Dein zukünftiges Ich bedankt sich für heute.', 'Kleine Schritte zählen – solange du sie gehst.', 'Fortschritt ist leise. Bleib dran, bis er laut wird.', 'Heute zählt nur, was du heute tust.', 'Nicht die Waage entscheidet, sondern die Summe deiner Tage.', 'Müde ist kein Grund, nur ein Gefühl.'];

  const ICON = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    train: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
    food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 2-3 4-3 7h3v11"/>',
    track: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    wiki: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 8h6M9 12h6"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  };
  const TABS = [['home', 'Heute'], ['train', 'Training'], ['food', 'Ernährung'], ['track', 'Fortschritt'], ['wiki', 'Wissen'], ['me', 'Profil']];

  /* ---------- Helfer ---------- */
  let toastTimer, saveTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }
  const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  async function persist() {
    clearTimeout(saveTimer);
    const limit = new Date(); limit.setDate(limit.getDate() - 120);
    const cut = iso(limit);
    Object.keys(state.days).forEach((d) => { if (d < cut) delete state.days[d]; });
    try { await store.save(state); } catch (e) { toast('Speichern fehlgeschlagen: ' + e.message); }
  }
  const persistSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 800); };
  const dayOf = (d) => state.days[d] || {};
  const touch = (d) => (state.days[d] = state.days[d] || {});
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }

  const seg = (name, opts, val, cls, type) =>
    `<div class="seg ${cls || ''}">` + opts.map(([v, l, sub]) => {
      const on = type === 'checkbox' ? (val || []).includes(v) : String(val) === String(v);
      return `<label><input type="${type || 'radio'}" name="${name}" value="${v}" ${on ? 'checked' : ''}><span><b>${l}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`;
    }).join('') + '</div>';
  const num = (name, label, val, unit, attrs) =>
    `<label class="field"><span>${label}</span><div class="inp"><input type="number" inputmode="decimal" name="${name}" value="${val == null ? '' : esc(val)}" ${attrs || ''}>${unit ? `<i>${unit}</i>` : ''}</div></label>`;
  const txt = (name, label, val, ph) =>
    `<label class="field"><span>${label}</span><input type="text" inputmode="numeric" name="${name}" value="${esc(val || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  const header = () =>
    `<header class="top"><div class="logo">ZIEL<b>WERK</b></div><div class="who">${store.cloud ? esc((store.user() || {}).email || '') : 'Lokal-Modus'}</div></header>`;

  function goalLine(p) {
    const m = FP.metric(p);
    if (p.goal === 'strength') return `${esc(FP.LIFTS[p.lift].name.replace(' (max. Wdh.)', ''))}: ${m.fmt(p.liftNow)} → ${m.fmt(p.liftTarget)}`;
    if (p.goal === 'endurance') return `${nf(p.runDist, p.runDist % 1 ? 1 : 0)} km: ${m.fmt(p.runNow)} → ${m.fmt(p.runTarget)}`;
    if (!(p.targetWeight > 0) || Math.abs(p.targetWeight - p.weight) < 0.5) return `Muskeln aufbauen bei ${nf(p.weight, 1)} kg`;
    return `${nf(p.weight, 1)} → ${nf(p.targetWeight, 1)} kg`;
  }
  function progressPct(p, plan) {
    const s0 = FP.startMetric(p), tg = FP.targetMetric(p);
    if (tg === s0) return Math.round(Math.min(1, (plan.currentWeek - 1) / p.weeks) * 100);
    const cur = p.goal === 'fat' || p.goal === 'muscle' ? plan.weight : plan.metricNow;
    return Math.round(Math.min(1, Math.max(0, (cur - s0) / (tg - s0))) * 100);
  }
  function activeDays(plan) {
    if (state.customPlan && state.customPlan.length) return state.customPlan;
    return plan.training.days.map((d) => ({
      day: d.day, title: d.title, type: d.type,
      items: d.items.map((i) => ({ name: i.name, info: i.sets ? `${i.sets} × ${i.reps} · ${i.rest} Pause` : i.detail })),
    }));
  }

  /* ---------- Motivation ---------- */
  function isActive(d) {
    const x = state.days[d];
    return !!(x && (x.trained || (x.food && x.food.length) || x.water >= ui.waterGoal)) || state.log.some((e) => e.date === d);
  }
  function streak() {
    let n = 0;
    const d = new Date();
    if (!isActive(iso(d))) d.setDate(d.getDate() - 1);
    while (isActive(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function weekDates() {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return WD.map((_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return iso(x); });
  }
  function badges(p, plan) {
    const ds = Object.values(state.days);
    const tr = ds.filter((d) => d.trained).length;
    const wg = ds.filter((d) => d.water >= ui.waterGoal).length;
    const fd = ds.filter((d) => d.food && d.food.length).length;
    const best = Math.max(state.best || 0, streak());
    const prog = progressPct(p, plan);
    return [
      ['Plan steht', 'Du hast angefangen', true], ['Erstes Training', '1 Einheit erledigt', tr >= 1], ['Dranbleiber', '10 Einheiten erledigt', tr >= 10],
      ['Maschine', '25 Einheiten erledigt', tr >= 25], ['Serie: 3 Tage', '3 Tage in Folge aktiv', best >= 3], ['Serie: 1 Woche', '7 Tage in Folge aktiv', best >= 7],
      ['Serie: 1 Monat', '30 Tage in Folge aktiv', best >= 30], ['Gut gewässert', '5× Wasserziel erreicht', wg >= 5], ['Buchhalter', '7 Tage Essen eingetragen', fd >= 7],
      ['Erster Check-in', 'Fortschritt eingetragen', state.log.length >= 1], ['Halbzeit', '50 % des Ziels geschafft', prog >= 50], ['Ziel erreicht', 'Du hast es durchgezogen', plan.status === 'done'],
    ];
  }

  /* ---------- Rendering ---------- */
  function render() {
    if (ui.loading) { app.innerHTML = '<div class="center"><div class="spinner"></div></div>'; return; }
    if (ui.fatal) { app.innerHTML = `<div class="auth"><div class="note bad"><p>${esc(ui.fatal)}</p></div></div>`; return; }
    if (store.cloud && !store.user()) return renderAuth();
    if (!state.profile || ui.editing) return renderWizard();
    renderMain();
  }

  function renderAuth() {
    const reg = ui.authMode === 'register';
    app.innerHTML = `${header()}<div class="auth">
      <div class="eyebrow">Dein berechneter Plan</div>
      <h1>${reg ? 'Konto erstellen' : 'Anmelden'}</h1>
      <form data-form="auth">
        <label class="field"><span>E-Mail</span><input type="email" name="email" autocomplete="email" required></label>
        <label class="field"><span>Passwort</span><input type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="6" required></label>
        ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
        ${ui.authMsg ? `<div class="note good"><p>${esc(ui.authMsg)}</p></div>` : ''}
        <button class="btn">${reg ? 'Registrieren' : 'Anmelden'}</button>
      </form>
      <p class="muted" style="margin-top:18px">${reg ? 'Schon ein Konto?' : 'Noch kein Konto?'}
        <button class="link" data-act="authmode">${reg ? 'Anmelden' : 'Jetzt registrieren'}</button></p>
    </div>`;
  }

  function renderWizard() {
    if (!ui.draft) ui.draft = Object.assign({}, DEFAULTS, state.profile || {});
    if (!Array.isArray(ui.draft.goals) || !ui.draft.goals.length) ui.draft.goals = [ui.draft.goal || 'fat'];
    const d = ui.draft, s = ui.step;
    const titles = ['Über dich', 'Deine Gesundheit', 'Dein Training', 'Dein Ziel', 'Deine Ernährung'];
    const last = titles.length - 1;
    let body = '';

    if (s === 0) {
      body = `<div><span class="label">Geschlecht</span>${seg('sex', [['m', 'Männlich'], ['w', 'Weiblich']], d.sex)}</div>
        <div class="grid2">${num('age', 'Alter', d.age, 'Jahre', 'min="16" max="90"')}${num('height', 'Größe', d.height, 'cm', 'min="130" max="220"')}</div>
        ${num('weight', 'Aktuelles Gewicht', d.weight, 'kg', 'min="35" max="250" step="0.1"')}
        <div><span class="label">Alltag (ohne Sport)</span>${seg('activity', [
          ['sitzend', 'Sitzend', 'Büro, wenig Bewegung'], ['leicht', 'Leicht aktiv', 'viel zu Fuß'],
          ['aktiv', 'Aktiv', 'stehender Beruf'], ['sehr', 'Sehr aktiv', 'körperliche Arbeit']], d.activity, 'big')}</div>`;
    } else if (s === 1) {
      body = `<div><span class="label">Hattest du eine Magen-OP? (Schlauchmagen, Bypass …)</span>${seg('bariatric', [['no', 'Nein'], ['yes', 'Ja']], d.bariatric)}</div>
        ${d.bariatric === 'yes' ? num('barMonths', 'Wie lange ist die OP her?', d.barMonths, 'Monate', 'min="0" max="600" step="1"') + `
          <div><span class="label">Vorgaben von deinem Behandlungsteam (optional)</span><small class="muted" style="display:block;margin-bottom:10px">Leer lassen = übliche Richtwerte für deine Phase. Trag hier ein, was dein Adipositas-Zentrum dir vorgibt.</small>
          <div class="grid2">${num('barKcal', 'Kalorien pro Tag', d.barKcal, 'kcal', 'min="300" max="5000" step="10"')}${num('barProtein', 'Protein pro Tag', d.barProtein, 'g', 'min="20" max="300" step="1"')}</div>
          <div class="grid2" style="margin-top:14px">${num('barPortion', 'Portionsgröße', d.barPortion, 'ml', 'min="30" max="1000" step="10"')}${num('barMeals', 'Mahlzeiten pro Tag', d.barMeals, '', 'min="1" max="10" step="1"')}</div></div>` : ''}
        <div><span class="label">Beschwerden oder Einschränkungen (optional)</span>${seg('cond', COND, d.cond, '', 'checkbox')}</div>
        <label class="field"><span>Sonstiges (optional)</span><input type="text" name="healthNote" maxlength="140" value="${esc(d.healthNote)}" placeholder="z. B. Handgelenk, Asthma, Bandscheibe"></label>
        <div class="note"><p>Der Plan tauscht belastende Übungen aus und passt Kalorien und Hinweise an. Er ersetzt keine ärztliche Freigabe – bei Erkrankungen bitte vorher abklären.</p></div>`;
    } else if (s === 2) {
      body = `<div><span class="label">Trainingserfahrung</span>${seg('exp', [
          ['a', 'Anfänger', 'unter 1 Jahr'], ['f', 'Fortgeschritten', '1–3 Jahre'], ['e', 'Erfahren', 'über 3 Jahre']], d.exp)}</div>
        <div><span class="label">Trainingstage pro Woche</span>
          <div class="row"><input type="range" name="days" min="2" max="6" step="1" value="${d.days}" style="flex:1"><output>${d.days}</output></div></div>
        <div><span class="label">Zeit pro Einheit</span>${seg('minutes', [[30, '30 min'], [45, '45 min'], [60, '60 min'], [90, '90 min']], d.minutes)}</div>
        <div><span class="label">Wo trainierst du?</span>${seg('equip', [
          ['gym', 'Fitnessstudio', 'Geräte & Langhantel'], ['home', 'Zuhause', 'eigene Geräte'], ['bw', 'Körpergewicht', 'ohne Geräte']], d.equip)}</div>
        ${d.equip === 'home' ? `<div><span class="label">Welche Geräte hast du zuhause?</span>${seg('gear', GEAR, d.gear, '', 'checkbox')}<small>Nichts angekreuzt = Übungen mit dem eigenen Körpergewicht.</small></div>` : ''}`;
    } else if (s === 3) {
      let f = '';
      const G = d.goals;
      if (G.includes('fat')) {
        f += num('targetWeight', 'Zielgewicht', d.targetWeight, 'kg', 'min="35" max="250" step="0.1"');
      } else if (G.includes('muscle')) {
        f += num('targetWeight', 'Zielgewicht (optional)', d.targetWeight, 'kg', 'min="35" max="250" step="0.1"') +
          '<small>Leer lassen, wenn dein Gewicht gleich bleiben soll. Du kannst auch ein niedrigeres Gewicht eintragen – Muskelaufbau geht auch beim Abnehmen.</small>';
      }
      if (G.includes('strength')) {
        const u = FP.LIFTS[d.lift].unit;
        f += `<label class="field"><span>Übung</span><select name="lift">${Object.entries(FP.LIFTS).map(([k, l]) =>
            `<option value="${k}" ${d.lift === k ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
          <div class="grid2">${num('liftNow', 'Aktuell', d.liftNow, u, 'min="1" max="500" step="0.5"')}${num('liftTarget', 'Ziel', d.liftTarget, u, 'min="1" max="600" step="0.5"')}</div>
          <small>${FP.LIFTS[d.lift].reps ? 'Maximale saubere Wiederholungen am Stück.' : 'Gewicht, das du für 1 saubere Wiederholung schaffst (geschätzt reicht).'}</small>`;
      }
      if (G.includes('endurance')) {
        f += `<div><span class="label">Distanz</span>${seg('runDist', [[5, '5 km'], [10, '10 km'], [21.1, 'Halbmarathon']], d.runDist)}</div>
          <div class="grid2">${txt('runNowStr', 'Aktuelle Zeit', d.runNowStr, 'z. B. 32:00')}${txt('runTargetStr', 'Zielzeit', d.runTargetStr, 'z. B. 27:30')}</div>
          <small>Format mm:ss oder h:mm:ss. Noch nie gelaufen? Schätze deine aktuelle Zeit vorsichtig.</small>`;
      }
      body = `<div><span class="label">Was willst du erreichen? (mehrere möglich)</span>${seg('goals', [
          ['fat', 'Abnehmen', 'Fett runter, Muskeln halten'], ['muscle', 'Muskelaufbau', 'mehr Muskelmasse'],
          ['strength', 'Kraft steigern', 'mehr Gewicht bewegen'], ['endurance', 'Ausdauer', 'schneller laufen']], d.goals, 'big', 'checkbox')}</div>
        ${f}
        <div><span class="label">In welchem Zeitraum?</span>
          <div class="row"><input type="range" name="weeks" min="4" max="52" step="1" value="${d.weeks}" style="flex:1"><output>${d.weeks} Wochen</output></div></div>`;
    } else {
      const fastOk = FP.fastAllowed(d);
      body = `<div><span class="label">Wie willst du essen?</span>${seg('diet', [
          ['normal', 'Normal', 'selbst kochen, flexibel'], ['mixed', 'Gemischt', 'eine Fast-Food-Mahlzeit am Tag'],
          ['fastfood', 'Nur Fast Food', 'der Plan rechnet komplett mit Fast Food']], d.diet)}</div>
        <div><span class="label">Worauf legst du Wert? (optional, mehrere möglich)</span>${seg('style', STYLE, d.style, '', 'checkbox')}</div>
        ${d.diet !== 'normal' ? `<div><span class="label">Welches Fast Food?</span>${seg('ffScope', [
          ['mcd', "Nur McDonald's"], ['all', 'Alles', 'Burger, Döner, Subway, Pizza, Asia']], d.ffScope)}</div>` : ''}
        ${fastOk ? `<div><span class="label">Intervallfasten</span>${seg('fast', [['off', 'Aus'], ['14:10', '14:10', 'sanfter Einstieg'], ['16:8', '16:8', 'der Klassiker'], ['18:6', '18:6', 'für Geübte']], d.fast)}</div>
          ${d.fast !== 'off' ? `<label class="field"><span>Erste Mahlzeit um</span><input type="time" name="fastStart" value="${esc(d.fastStart || '12:00')}"></label>` : ''}`
          : '<div class="note"><p>Intervallfasten ist für dich ausgeblendet (nach Magen-OP, in der Schwangerschaft und unter 18 nicht empfohlen).</p></div>'}
        <div class="note"><p>Abnehmen oder Aufbauen entscheidet sich über Kalorien und Protein. Fasten ändert nur, wann du isst – nicht, wie viel.</p></div>`;
    }

    app.innerHTML = `${header()}<div class="wizard">
      <div class="eyebrow">Schritt ${s + 1} von ${last + 1}</div>
      <h1>${titles[s]}</h1>
      <div class="steps">${titles.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>
      <form data-form="wizard" novalidate>
        ${body}
        ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
        <div class="row between">
          ${s > 0 ? '<button type="button" class="btn ghost" data-act="back">Zurück</button>' : ui.editing ? '<button type="button" class="btn ghost" data-act="cancel">Abbrechen</button>' : '<span></span>'}
          <button class="btn">${s === last ? 'Plan berechnen' : 'Weiter'}</button>
        </div>
      </form>
    </div>`;
  }

  function readStep() {
    const form = app.querySelector('form[data-form="wizard"]');
    if (!form) return;
    const fd = new FormData(form);
    fd.forEach((v, k) => {
      if (MULTI.includes(k)) return;
      ui.draft[k] = NUM.includes(k) ? (v === '' ? '' : Number(String(v).replace(',', '.'))) : v;
    });
    MULTI.forEach((k) => { if (form.querySelector(`[name="${k}"]`)) ui.draft[k] = fd.getAll(k); });
  }

  function validate(step) {
    const d = ui.draft;
    const bad = (v, lo, hi) => !(typeof v === 'number' && isFinite(v) && v >= lo && v <= hi);
    if (step === 0) {
      if (bad(d.age, 16, 90)) return 'Bitte gib dein Alter an (16–90 Jahre).';
      if (bad(d.height, 130, 220)) return 'Bitte gib deine Größe in cm an (130–220).';
      if (bad(d.weight, 35, 250)) return 'Bitte gib dein Gewicht in kg an (35–250).';
    }
    if (step === 1 && d.bariatric === 'yes' && bad(d.barMonths, 0, 600)) return 'Bitte gib an, vor wie vielen Monaten die OP war (0 = unter einem Monat).';
    if (step === 3) {
      const G = d.goals || [];
      if (!G.length) return 'Bitte wähle mindestens ein Ziel.';
      const cutting = d.targetWeight > 0 && d.targetWeight < d.weight;
      if ((G.includes('fat') || cutting) && (d.cond || []).includes('pregnant')) return 'In der Schwangerschaft bitte nicht gezielt abnehmen – wähle ein anderes Ziel, z. B. Kraft oder Ausdauer.';
      if (G.includes('fat')) {
        if (bad(d.targetWeight, 35, 250)) return 'Bitte gib dein Zielgewicht an.';
        if (d.targetWeight >= d.weight) return 'Zum Abnehmen muss das Zielgewicht unter deinem aktuellen Gewicht liegen.';
      } else if (G.includes('muscle')) {
        if (d.targetWeight !== '' && d.targetWeight != null && bad(d.targetWeight, 35, 250)) return 'Bitte gib ein gültiges Zielgewicht an oder lass das Feld leer.';
      } else d.targetWeight = '';
      if (d.targetWeight > 0) {
        const bmi = d.targetWeight / Math.pow(d.height / 100, 2);
        if (cutting && bmi < 18.5) return `Dieses Zielgewicht läge im Untergewicht (BMI ${nf(bmi, 1)}). Bitte wähle mindestens ${nf(Math.ceil(18.5 * Math.pow(d.height / 100, 2) * 10) / 10, 1)} kg.`;
      }
      if (G.includes('strength')) {
        if (bad(d.liftNow, 1, 500)) return 'Bitte gib deinen aktuellen Kraftwert an.';
        if (bad(d.liftTarget, 1, 600) || d.liftTarget <= d.liftNow) return 'Der Kraft-Zielwert muss über deinem aktuellen Wert liegen.';
      }
      if (G.includes('endurance')) {
        d.runNow = FP.parseTime(d.runNowStr);
        d.runTarget = FP.parseTime(d.runTargetStr);
        if (!(d.runNow > 0)) return 'Bitte gib deine aktuelle Zeit an, z. B. 32:00.';
        if (!(d.runTarget > 0) || d.runTarget >= d.runNow) return 'Die Zielzeit muss schneller sein als deine aktuelle Zeit.';
        if (d.runNow / d.runDist < 2.5 || d.runNow / d.runDist > 15) return 'Diese Zeit passt nicht zur Distanz – bitte prüfe das Format (mm:ss).';
      }
      d.goal = FP.primaryGoal(G, d);
    }
    if (step === 4 && !FP.fastAllowed(d)) d.fast = 'off';
    return '';
  }

  /* ---------- Diagramm ---------- */
  function chart(p, plan) {
    const m = FP.metric(p), W = 640, H = 260, L = 52, R = 14, T = 14, B = 30;
    const byWeight = p.goal === 'fat' || p.goal === 'muscle';
    const t0 = new Date(p.startDate + 'T00:00:00');
    const pts = [{ x: 0, y: FP.startMetric(p) }].concat(plan.entries.map((e) => ({
      x: (new Date(e.date + 'T00:00:00') - t0) / 604800000, y: byWeight ? e.weight : e.metric,
    })).filter((q) => q.y && q.x > 0));
    const maxX = Math.max(p.weeks, ...pts.map((q) => q.x));
    const target = FP.targetMetric(p);
    const ys = plan.milestones.concat(pts.map((q) => q.y), [target]);
    let lo = Math.min(...ys), hi = Math.max(...ys);
    const pad = (hi - lo) * 0.12 || 1;
    lo -= pad; hi += pad;
    const X = (x) => L + (x / maxX) * (W - L - R), Y = (y) => T + (1 - (y - lo) / (hi - lo)) * (H - T - B);
    const lab = (v) => (m.time ? FP.fmtTime(v) : nf(v, hi - lo < 12 ? 1 : 0));
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const v = lo + ((hi - lo) * i) / 4;
      g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${lab(v)}</text>`;
    }
    const stepX = Math.max(1, Math.ceil(maxX / 6));
    for (let w = 0; w <= maxX; w += stepX) g += `<text x="${X(w)}" y="${H - 8}" text-anchor="middle">W${w}</text>`;
    const planLine = plan.milestones.map((v, w) => `${X(w).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const realLine = pts.map((q) => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(' ');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf: Plan und tatsächliche Werte">
      ${g}<line class="goal" x1="${L}" x2="${W - R}" y1="${Y(target)}" y2="${Y(target)}"/>
      <polyline class="plan" points="${planLine}"/>
      ${pts.length > 1 ? `<polyline class="real" points="${realLine}"/>` : ''}
      ${pts.map((q) => `<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="5"/>`).join('')}
    </svg>
    <div class="legend" style="margin-top:10px"><span><i style="background:var(--muted)"></i>Plan</span><span><i style="background:var(--accent)"></i>Deine Werte</span><span>Ziel: ${m.fmt(target)}</span></div>`;
  }

  /* ---------- Bausteine der Ansichten ---------- */
  function adjustBox(plan) {
    if (!plan.adjust) return '';
    return `<div class="note ${plan.adjust.ahead ? 'good' : 'warn'}"><p><b>Plan-Anpassung:</b> ${esc(plan.adjust.text)}</p>${plan.adjust.adherence ? `<p>${esc(plan.adjust.adherence)}</p>` : ''}</div>`;
  }
  function foodTotals(d) {
    return (dayOf(d).food || []).reduce((a, i) => ({ k: a.k + i.k, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f, b: a.b + (i.b || 0) }), { k: 0, p: 0, c: 0, f: 0, b: 0 });
  }
  function fastBox(p) {
    const st = FP.fastState(p, new Date());
    if (!st) return '';
    return `<div class="row between"><h2 style="margin:0">Fasten ${st.label}</h2><span class="badge ${st.eating ? 'ok' : 'warn'}">${st.eating ? 'Essensfenster' : 'Fastenzeit'}</span></div>
      <div class="bigline">${st.eating ? `Noch ${st.leftTxt} essen` : `Noch ${st.leftTxt} fasten`}</div>
      <div class="progress"><i style="width:${Math.round(st.pct * 100)}%"></i></div>
      <small>Essensfenster ${st.start}–${st.end} Uhr. In der Fastenzeit: Wasser, ungesüßter Tee, schwarzer Kaffee.</small>`;
  }
  function waterBox() {
    const n = dayOf(FP.today()).water || 0, goal = ui.waterGoal;
    return `<div class="row between"><h2 style="margin:0">Wasser</h2><b>${n} / ${goal} Gläser · ${nf(n * (ui.glass || 0.25), 2)} l</b></div>
      <div class="glasses">${Array.from({ length: Math.max(goal, n) }, (_, i) => `<button class="glass ${i < n ? 'on' : ''}" data-act="water" data-n="${i + 1}" aria-label="${i + 1} Gläser"></button>`).join('')}</div>
      <div class="row"><button class="btn small" data-act="water" data-n="${n + 1}">+ 1 Glas</button><small>${n >= goal ? 'Tagesziel erreicht – stark.' : `Noch ${goal - n} bis zum Ziel. Ein Glas = ${Math.round((ui.glass || 0.25) * 1000)} ml.`}</small></div>`;
  }

  function viewHome(p, plan, m) {
    const st = STATUS[plan.status], pct = progressPct(p, plan), today = FP.today();
    const days = activeDays(plan), wdToday = WD[(new Date().getDay() + 6) % 7];
    const session = days.find((d) => d.day === wdToday);
    const trained = !!dayOf(today).trained;
    const week = weekDates(), sched = days.map((d) => d.day);
    const doneWeek = week.filter((d) => dayOf(d).trained).length;
    const sk = streak();
    const eaten = foodTotals(today);
    const quote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length];
    return `<section class="card hero">
        <div class="eyebrow">${plan.parts.length > 1 ? 'Deine Ziele' : 'Dein Ziel'} · ${goalNames(p)}</div>
        <h1>${goalLine(p)}</h1>
        <div class="hero-meta"><span class="badge ${st[1]}">${st[0]}</span><span>bis ${plan.endDate} · Woche ${plan.currentWeek} von ${p.weeks}</span></div>
        <div class="progress" title="${pct} % geschafft"><i style="width:${pct}%"></i></div>
        <p>${esc(plan.verdict)}</p>
      </section>
      ${plan.parts.length > 1 ? `<section class="card"><h2>Deine weiteren Ziele</h2>${plan.parts.slice(1).map((x) => `<div class="phase"><span><span class="badge ${STATUS[x.status][1]}">${STATUS[x.status][0]}</span></span><div><h3>${goalLine(x.pg)}</h3><p>${esc(x.verdict)}</p><p>Ziel diese Woche: <b>${FP.metric(x.pg).fmt(x.weekTarget)}</b></p></div></div>`).join('')}
        <p class="muted" style="margin:14px 0 0;font-size:.85rem">Mehrere Ziele gleichzeitig gehen – jedes kommt aber etwas langsamer voran als allein. Kalorien richten sich nach deinem Gewichtsziel, das Training deckt alle Ziele ab.</p></section>` : ''}
      <section class="card">
        <div class="row between"><div><div class="streak">${sk}<em>${sk === 1 ? 'Tag' : 'Tage'} in Folge</em></div></div><b>${doneWeek} / ${days.length} Einheiten diese Woche</b></div>
        <div class="dots">${week.map((d, i) => `<span class="${dayOf(d).trained ? 'done' : sched.includes(WD[i]) ? 'plan' : ''} ${d === today ? 'today' : ''}"><i></i>${WD[i]}</span>`).join('')}</div>
        <p class="quote">${sk === 0 ? 'Starte heute deine Serie: Training abhaken, Essen eintragen oder das Wasserziel schaffen.' : esc(quote)}</p>
      </section>
      <section class="card">
        <h2>Heute</h2>
        ${session ? `<div class="row between"><div><h3>${esc(session.title)}</h3><small>${session.items.length} Übungen · ${p.minutes} min</small></div>
            <button class="btn ${trained ? 'ghost' : ''}" data-act="trained">${trained ? '✓ Erledigt' : 'Training erledigt'}</button></div>`
          : `<div class="row between"><div><h3>Trainingsfrei</h3><small>Spazieren, dehnen, erholen. Trotzdem trainiert?</small></div>
            <button class="btn ghost small" data-act="trained">${trained ? '✓ Erledigt' : 'Einheit abhaken'}</button></div>`}
      </section>
      <section class="card" id="waterBox">${waterBox()}</section>
      ${plan.fasting ? `<section class="card" id="fastBox">${fastBox(p)}</section>` : ''}
      <section class="card">
        <div class="row between"><h2 style="margin:0">Essen heute</h2><b>${nf(eaten.k)} / ${nf(plan.kcal)} kcal</b></div>
        <div class="progress" style="margin:12px 0"><i style="width:${Math.min(100, Math.round((eaten.k / plan.kcal) * 100))}%"></i></div>
        <div class="row between"><small>${nf(eaten.p)} / ${nf(plan.protein)} g Protein</small><button class="btn small" data-act="tab" data-tab="food">Essen eintragen</button></div>
      </section>
      ${adjustBox(plan)}
      ${plan.health.length ? `<section class="card"><h2>Für dich angepasst</h2>${plan.health.map(([t, x]) => `<div class="phase"><span>${esc(t)}</span><div><p style="margin:0">${esc(x)}</p></div></div>`).join('')}</section>` : ''}
      <section class="tiles">
        <div class="tile"><span>Kalorien / Tag</span><b>${nf(plan.kcal)}<em>kcal</em></b><small>Verbrauch ca. ${nf(plan.tdee)}</small></div>
        <div class="tile"><span>Protein / Tag</span><b>${nf(plan.protein)}<em>g</em></b><small>${nf(plan.carbs)} g KH · ${nf(plan.fat)} g Fett</small></div>
        <div class="tile"><span>Training</span><b>${days.length}×<em>${p.minutes} min</em></b><small>${state.customPlan ? 'Eigener Plan' : esc(plan.training.split)}</small></div>
        <div class="tile"><span>Ziel diese Woche</span><b>${m.fmt(plan.weekTarget)}</b><small>Woche ${plan.currentWeek}</small></div>
      </section>
      <section class="card"><h2>Verlauf</h2>${chart(p, plan)}</section>`;
  }

  function viewTrain(p, plan) {
    if (ui.planDraft) return viewPlanEditor();
    const tr = plan.training, days = activeDays(plan), custom = !!state.customPlan;
    const ph = plan.phases.find((x) => plan.currentWeek >= x.from && plan.currentWeek <= x.to) || plan.phases[0];
    return `<section class="card hero"><div class="eyebrow">Trainingsplan · ${custom ? 'Eigener Plan' : EQUIP[p.equip]}</div><h1>${custom ? 'Dein Plan' : esc(tr.split)}</h1>
        <p style="margin:12px 0 16px" class="muted">${custom ? 'Du trainierst nach deinem eigenen Plan.' : `${p.days} Einheiten pro Woche à ${p.minutes} Minuten, abgestimmt auf „${goalNames(p)}“, dein Level (${EXP[p.exp]}) und deine Geräte.`}</p>
        <div class="row"><button class="btn small" data-act="planedit">Plan bearbeiten</button><button class="btn ghost small" data-act="plannew">Eigenen Plan neu erstellen</button>
          ${custom ? '<button class="btn ghost small" data-act="planreset">Berechneten Plan wiederherstellen</button>' : ''}</div></section>
      ${plan.health.length ? `<div class="note"><p><b>Angepasst an:</b> ${plan.health.map(([t]) => esc(t)).join(', ')}. Details stehen unter „Heute“.</p></div>` : ''}
      <section class="days">${days.map((d) => `<article class="day">
          <header class="${d.type || 'kraft'}"><b>${esc(d.day)}</b><h3>${esc(d.title)}</h3></header>
          <ul>${d.items.map((i) => `<li><span>${FP.wiki.exercise(i.name) ? `<button class="link" data-act="wkex" data-n="${esc(i.name)}" title="Ausführung ansehen">${esc(i.name)}</button>` : esc(i.name)}</span><em>${esc(i.info || '')}</em></li>`).join('') || '<li><span class="muted">Noch keine Übungen</span></li>'}</ul>
        </article>`).join('')}</section>
      <section class="card"><h2>So steigerst du dich</h2><ul class="bullets">${tr.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>
      <section class="card"><h2>Deine Phasen</h2>
        ${plan.phases.map((x) => `<div class="phase ${x === ph ? 'now' : ''}"><span>Woche ${x.from}${x.to > x.from ? '–' + x.to : ''}</span><div><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p></div></div>`).join('')}
      </section>`;
  }

  function viewPlanEditor() {
    return `<section class="card"><h2>Plan bearbeiten</h2><p class="muted">Ändere Tage, Übungen und Vorgaben frei. Leere Übungen werden beim Speichern entfernt.</p>
        <div class="row"><button class="btn" data-act="plansave">Speichern</button><button class="btn ghost" data-act="plancancel">Abbrechen</button></div></section>
      ${ui.planDraft.map((d, di) => `<section class="card editor">
        <div class="edhead"><select data-pe data-d="${di}" data-k="day" aria-label="Wochentag">${WD.map((w) => `<option ${w === d.day ? 'selected' : ''}>${w}</option>`).join('')}</select>
          <input type="text" data-pe data-d="${di}" data-k="title" value="${esc(d.title)}" placeholder="Name der Einheit" aria-label="Name der Einheit">
          <button class="btn danger small" data-act="pedelday" data-d="${di}" aria-label="Tag löschen">Tag löschen</button></div>
        ${d.items.map((it, ii) => `<div class="edrow"><input type="text" data-pe data-d="${di}" data-i="${ii}" data-k="name" value="${esc(it.name)}" placeholder="Übung" aria-label="Übung">
          <input type="text" data-pe data-d="${di}" data-i="${ii}" data-k="info" value="${esc(it.info || '')}" placeholder="z. B. 3 × 10 · 90 s Pause" aria-label="Sätze und Wiederholungen">
          <button class="x" data-act="pedelitem" data-d="${di}" data-i="${ii}" aria-label="Übung entfernen">×</button></div>`).join('')}
        <button class="btn ghost small" data-act="peadditem" data-d="${di}">+ Übung</button>
      </section>`).join('')}
      <div class="row"><button class="btn ghost" data-act="peaddday">+ Trainingstag</button><button class="btn" data-act="plansave">Speichern</button></div>`;
  }
  function readPlanDraft() {
    app.querySelectorAll('[data-pe]').forEach((el) => {
      const d = ui.planDraft[el.dataset.d];
      if (!d) return;
      if (el.dataset.i != null) { if (d.items[el.dataset.i]) d.items[el.dataset.i][el.dataset.k] = el.value; }
      else d[el.dataset.k] = el.value;
    });
  }

  const MEALS = [
    ['Frühstück', 0.25, 'Haferflocken mit Skyr und Beeren · Rührei auf Vollkornbrot · Magerquark mit Banane'],
    ['Mittagessen', 0.35, 'Hähnchen oder Tofu mit Reis und Gemüse · Nudeln mit Hackfleisch-Tomatensoße · Kartoffeln mit Lachs'],
    ['Abendessen', 0.3, 'Vollkornbrot mit Putenbrust und Hüttenkäse · Thunfisch-Wrap · Linsen-Curry'],
    ['Snack', 0.1, 'Proteinshake · Skyr · Obst und eine Handvoll Nüsse'],
  ];
  const BAR_RULES = [
    'Eiweiß zuerst essen, dann Gemüse, Kohlenhydrate zuletzt.',
    'Kleine Bissen, sehr gut kauen, 20–30 Minuten pro Mahlzeit. Beim ersten Sättigungsgefühl aufhören.',
    'Essen und Trinken trennen: 30 Minuten vor und nach dem Essen nichts trinken. Über den Tag 1,5–2 Liter in kleinen Schlucken.',
    'Zucker, Süßgetränke, sehr Fettiges und Kohlensäure meiden – sie können Übelkeit und Kreislaufprobleme (Dumping) auslösen.',
    'Vitamine und Mineralstoffe lebenslang so nehmen, wie dein Adipositas-Zentrum es vorgibt, und Blutwerte kontrollieren lassen.',
    'Anhaltendes Erbrechen, starke Bauchschmerzen oder kein Trinken möglich: sofort ärztlich abklären.',
  ];

  function mealCard(title, meal) {
    return `<div class="meal"><div class="row"><h3>${title}</h3><b>${nf(meal.k)} kcal · ${nf(meal.p)} g Protein</b></div>
      <small class="muted">${meal.items.map((i) => esc(i.n) + (i.src !== "McDonald's" ? ` (${esc(i.src)})` : '')).join(' + ')} + Wasser oder Zero-Getränk</small></div>`;
  }

  function fdResultsHtml() {
    const f = ui.fd;
    if (!f.results.length) return f.msg ? `<p class="muted" style="margin:10px 0 0">${esc(f.msg)}</p>` : '';
    return `<ul class="list pick">${f.results.map((r, i) => `<li><button data-act="fdpick" data-i="${i}"><span>${esc(r.n)}</span><em>${r.lazy ? 'antippen für Nährwerte' : `${nf(r.k)} kcal · ${nf(r.p)} g P ${r.u === 'g' ? '/ 100 g' : '/ Portion'}`}</em></button></li>`).join('')}</ul>`;
  }
  const scale = (it, amount) => {
    const fct = it.u === 'g' ? amount / 100 : amount;
    return { k: Math.round(it.k * fct), p: Math.round(it.p * fct), c: Math.round(it.c * fct), f: Math.round(it.f * fct), b: Math.round((it.b || 0) * fct * 10) / 10 };
  };

  function diaryCard(plan) {
    const today = FP.today(), list = dayOf(today).food || [], t = foodTotals(today), f = ui.fd;
    const left = plan.kcal - t.k;
    let add;
    if (f.sel) {
      const s = f.sel, amt = s.por || (s.u === 'g' ? 100 : 1), v = scale(s, amt);
      add = `<form data-form="fdadd" class="meal"><h3>${esc(s.n)}</h3>
          <div class="row" style="margin:10px 0"><div class="inp" style="flex:1;min-width:120px"><input type="number" inputmode="decimal" name="amount" value="${amt}" min="0" step="any" required><i>${s.u === 'g' ? 'g / ml' : 'Portion'}</i></div>
          <b id="fdPreview">${nf(v.k)} kcal · ${nf(v.p)} g P · ${nf(v.c)} g KH · ${nf(v.f)} g F · ${nf(v.b, 1)} g Ballastst.</b></div>
          <div class="row"><button class="btn small">Hinzufügen</button><button type="button" class="btn ghost small" data-act="fdclear">Abbrechen</button></div></form>`;
    } else if (f.manual) {
      add = `<form data-form="fdmanual" class="meal" style="display:grid;gap:10px"><h3>Eigenes Lebensmittel</h3>
          <input type="text" name="n" placeholder="Name" required maxlength="60">
          <div class="grid2">${num('k', 'kcal / 100 g', '', '', 'min="0" max="950" required')}${num('p', 'Protein / 100 g', '', 'g', 'min="0" max="100" step="0.1"')}</div>
          <div class="grid2">${num('c', 'Kohlenhydrate / 100 g', '', 'g', 'min="0" max="100" step="0.1"')}${num('f', 'Fett / 100 g', '', 'g', 'min="0" max="100" step="0.1"')}</div>
          <div class="grid2">${num('b', 'Ballaststoffe / 100 g', '', 'g', 'min="0" max="100" step="0.1"')}${num('amount', 'Gegessene Menge', '', 'g', 'min="1" required')}</div>
          <div class="row"><button class="btn small">Hinzufügen</button><button type="button" class="btn ghost small" data-act="fdclear">Abbrechen</button></div></form>`;
    } else {
      add = `<div class="row"><input type="search" id="fdSearch" value="${esc(f.q)}" placeholder="Lebensmittel suchen, z. B. Skyr" autocomplete="off" style="flex:1;min-width:160px" aria-label="Lebensmittel suchen">
          <button class="btn small" data-act="scan">Barcode scannen</button></div>
        <div id="fdResults">${fdResultsHtml()}</div>
        <div class="row" style="margin-top:10px"><select id="fdStore" aria-label="Supermarkt" style="width:auto;flex:1;min-width:150px"><option value="">Alle Supermärkte</option>${FP.food.STORES.map((s) => `<option${ui.fdStore === s ? ' selected' : ''}>${s}</option>`).join('')}</select><button class="btn small" data-act="fdonline">Produkte suchen</button><button class="btn ghost small" data-act="fdmanualopen">Eigenes eingeben</button></div>
        <small class="muted" style="display:block;margin-top:8px">Sucht in der freien Produktdatenbank Open Food Facts – auch Eigenmarken wie Milbona, ja!, Gut &amp; Günstig oder K-Classic.</small>`;
    }
    return `<section class="card"><div class="row between"><h2 style="margin:0">Tagebuch heute</h2><b>${nf(t.k)} / ${nf(plan.kcal)} kcal</b></div>
        <div class="progress" style="margin:12px 0 8px"><i style="width:${Math.min(100, Math.round((t.k / plan.kcal) * 100))}%"></i></div>
        <div class="legend" style="margin-bottom:16px"><span>${nf(t.p)} / ${nf(plan.protein)} g Protein</span><span>${nf(t.c)} g KH</span><span>${nf(t.f)} g Fett</span><span>${nf(t.b, 1)} / ${nf(plan.fiber)} g Ballaststoffe</span><span>${left >= 0 ? `noch ${nf(left)} kcal frei` : `${nf(-left)} kcal drüber`}</span></div>
        ${add}
        ${list.length ? `<ul class="list" style="margin-top:14px">${list.map((i, ix) => `<li><label style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" class="fdchk" value="${ix}" aria-label="Für Mahlzeit auswählen" style="width:18px;height:18px;flex:none"><span>${esc(i.n)}<small class="muted" style="display:block">${nf(i.a, i.a % 1 ? 1 : 0)} ${i.u === 'g' ? 'g' : 'Portion'}${i.b ? ` · ${nf(i.b, 1)} g Ballastst.` : ''}</small></span></label><em>${nf(i.k)} kcal · ${nf(i.p)} g P <button class="x" data-act="fddel" data-i="${ix}" aria-label="Eintrag löschen">×</button></em></li>`).join('')}</ul>` : ''}
        ${list.length ? '<div class="row" style="margin-top:12px"><button class="btn ghost small" data-act="mealsave">Als Mahlzeit speichern</button><small class="muted">Einträge anhaken, die dazugehören – ohne Haken werden alle gespeichert.</small></div>' : ''}
        ${(state.meals || []).length ? `<h3 style="margin:18px 0 8px">Gespeicherte Mahlzeiten</h3><ul class="list">${state.meals.map((m, ix) => { const s = m.items.reduce((a, i) => ({ k: a.k + i.k, p: a.p + i.p }), { k: 0, p: 0 }); return `<li><span>${esc(m.n)}<small class="muted" style="display:block">${m.items.length} ${m.items.length === 1 ? 'Eintrag' : 'Einträge'} · ${nf(s.k)} kcal · ${nf(s.p)} g P</small></span><em><button class="btn small" data-act="mealadd" data-i="${ix}">Eintragen</button> <button class="x" data-act="mealdel" data-i="${ix}" aria-label="Mahlzeit löschen">×</button></em></li>`; }).join('')}</ul>` : ''}
        <p class="muted" style="margin:14px 0 0;font-size:.8rem">Eingebaute Werte sind Durchschnittswerte. Online-Suche und Barcodes kommen von Open Food Facts.</p>
      </section>`;
  }

  function viewFood(p, plan) {
    const scope = p.ffScope === 'all' ? 'all' : 'mcd';
    const full = p.diet === 'fastfood';
    const share = full ? 1 : 0.35;
    const key = [plan.kcal, plan.protein, scope, p.diet].join('|');
    if (ui.ffKey !== key) {
      let ff = FP.food.buildDay(plan.kcal * share, plan.protein * share, scope, full ? 3 : 1);
      if (ff) ff.shakes = 0;
      if (ff && full && ff.gapP > 15) {
        const n = Math.min(3, Math.ceil(ff.gapP / 30));
        const again = FP.food.buildDay(plan.kcal - n * 110, plan.protein - n * 24, scope, 3);
        if (again) { ff = again; ff.shakes = n; ff.tot = { k: ff.tot.k + n * 110, p: ff.tot.p + n * 24, c: ff.tot.c + n * 3, f: ff.tot.f + n }; ff.gapP = Math.max(0, Math.round(plan.protein - ff.tot.p)); }
      }
      ui.ff = ff; ui.ffKey = key;
    }
    const ff = ui.ff;
    const kp = plan.protein * 4, kc = plan.carbs * 4, kf = plan.fat * 9, tot = kp + kc + kf;
    const diffTxt = plan.bar && plan.bar.range ? `Phase nach Magen-OP: ${nf(plan.bar.range[0])}–${nf(plan.bar.range[1])} kcal`
      : plan.kcal < plan.tdee - 30 ? `${nf(plan.tdee - plan.kcal)} kcal Defizit` : plan.kcal > plan.tdee + 30 ? `${nf(plan.kcal - plan.tdee)} kcal Überschuss` : 'Erhaltung';
    const fa = plan.fasting;

    let ffHtml = '';
    if (ff && !plan.bar) {
      const label = scope === 'mcd' ? "McDonald's" : 'Fast Food';
      ffHtml = `<section class="card"><div class="row between" style="margin-bottom:14px"><h2 style="margin:0">${full ? `Dein ${label}-Tag` : p.diet === 'mixed' ? `Deine ${label}-Mahlzeit` : `Wenn es mal ${label} sein soll`}</h2>
          <button class="btn ghost small" data-act="reroll">Neu würfeln</button></div>
        ${ff.meals.map((m, i) => mealCard(full ? `Mahlzeit ${i + 1}` : 'Vorschlag', m)).join('')}
        ${ff.shakes ? `<div class="meal"><div class="row"><h3>Ergänzung</h3><b>${nf(ff.shakes * 110)} kcal · ${nf(ff.shakes * 24)} g Protein</b></div><small class="muted">${ff.shakes}× Proteinshake mit Wasser (oder je 250 g Magerquark) – Fast Food allein liefert bei deinen Kalorien nicht genug Protein.</small></div>` : ''}
        <ul class="list">
          <li><span>${full ? 'Summe' : 'Diese Mahlzeit'}</span><em>${nf(ff.tot.k)} kcal · ${nf(ff.tot.p)} g Protein · ${nf(ff.tot.c)} g KH · ${nf(ff.tot.f)} g Fett</em></li>
          ${full ? `<li><span>Dein Tagesziel</span><em>${nf(plan.kcal)} kcal · ${nf(plan.protein)} g Protein</em></li>`
            : `<li><span>Bleibt für den Rest des Tages</span><em>${nf(plan.kcal - ff.tot.k)} kcal · ${nf(Math.max(0, plan.protein - ff.tot.p))} g Protein</em></li>`}
        </ul>
        ${full && ff.gapP > 15 ? `<div class="note warn" style="margin-top:14px"><p><b>Es fehlen noch ca. ${nf(ff.gapP)} g Protein.</b> Mehr ist mit dieser Auswahl bei deinen Kalorien nicht drin. Wähle bevorzugt die Gerichte oben aus der Protein-Tabelle.</p></div>` : ''}
        ${full ? `<div class="note" style="margin-top:10px"><p>Ehrlich gesagt: Dein Gewichtsziel erreichst du so. Es fehlen aber Ballaststoffe und Vitamine, und Salz ist reichlich dabei${(p.cond || []).includes('bp') ? ' – bei Bluthochdruck ist das ein echter Nachteil' : ''}. Nimm täglich Salat, Apfeltüte oder Obst dazu und trink viel Wasser.</p></div>` : ''}
      </section>
      <section class="card"><h2>Beste Wahl: Protein pro Kalorie</h2><div class="scroll"><table>
        <tr><th>Gericht</th><th class="n">kcal</th><th class="n">Protein</th><th class="n">g / 100 kcal</th></tr>
        ${FP.food.ranking(scope).map((i) => `<tr><td>${esc(i.n)}${scope === 'all' ? ` <small>· ${esc(i.src)}</small>` : ''}</td><td class="n">${nf(i.k)}</td><td class="n">${nf(i.p)} g</td><td class="n">${nf(i.dens, 1)}</td></tr>`).join('')}
        </table></div>
        <p class="muted" style="margin:12px 0 0;font-size:.82rem">Circa-Werte pro Portion. Rezepturen ändern sich – im Zweifel gilt die Nährwerttabelle des Restaurants.</p>
      </section>`;
    }

    const meals = fa ? (fa.eatH <= 6 ? [['1. Mahlzeit', 0.5, MEALS[1][2]], ['2. Mahlzeit', 0.5, MEALS[2][2]]] : [['1. Mahlzeit', 0.4, MEALS[1][2]], ['Snack', 0.2, MEALS[3][2]], ['2. Mahlzeit', 0.4, MEALS[2][2]]]) : MEALS;
    const normal = `<section class="card"><h2>${fa ? `Dein Essensfenster ${fa.start}–${fa.end} Uhr` : p.diet === 'mixed' ? 'Deine übrigen Mahlzeiten' : 'So verteilst du den Tag'}</h2>
        ${meals.map(([n, sh, ideas]) => `<div class="meal"><div class="row"><h3>${n}</h3><b>ca. ${nf(Math.round((plan.kcal * sh) / 10) * 10)} kcal · ${nf(plan.protein * sh)} g Protein</b></div><small class="muted">${ideas}</small></div>`).join('')}
      </section>`;

    const barHtml = plan.bar ? `<section class="card"><h2>Essen nach Magen-OP</h2>
        <ul class="list"><li><span>Phase (${plan.bar.months < 1 ? 'unter 1 Monat' : nf(plan.bar.months) + ' Monate'} nach OP)</span><em>${esc(plan.bar.phase)}</em></li>
          <li><span>Portionsgröße</span><em>${esc(plan.bar.portion)} pro Mahlzeit</em></li>
          <li><span>Mahlzeiten</span><em>${plan.bar.meals} kleine am Tag, je ca. ${nf(Math.round(plan.kcal / plan.bar.meals / 10) * 10)} kcal und ${nf(plan.protein / plan.bar.meals)} g Protein</em></li>
          <li><span>Protein-Mindestziel</span><em>${nf(plan.protein)} g am Tag</em></li></ul>
        <p class="muted" style="margin:14px 0 8px">Gut verträglich und eiweißreich: Magerquark, Skyr, Hüttenkäse, Rührei, weicher Fisch, fein geschnittenes Hähnchen, pürierte Suppen mit Linsen, Proteinshake.</p>
        <ul class="bullets">${BAR_RULES.map((r) => `<li>${r}</li>`).join('')}</ul>
        <div class="note warn" style="margin-top:14px"><p>Das sind übliche Richtwerte. Maßgeblich ist immer der Kostaufbau-Plan deines Adipositas-Zentrums – weicht er ab, gilt er.</p></div>
        ${p.diet !== 'normal' ? '<div class="note" style="margin-top:10px"><p>Fast Food ist nach einer Magen-OP wegen Fett, Zucker und Portionsgröße ungeeignet. Der Plan zeigt deshalb magenfreundliche Mahlzeiten statt Fast-Food-Vorschlägen.</p></div>' : ''}
      </section>` : '';

    return `<section class="card hero"><div class="eyebrow">Ernährung · ${plan.bar ? 'nach Magen-OP' : DIET[p.diet]}${fa ? ` · Fasten ${fa.label}` : ''}</div><h1>${nf(plan.kcal)} kcal pro Tag</h1>
        <p style="margin:12px 0 14px" class="muted">Dein Verbrauch liegt bei etwa ${nf(plan.tdee)} kcal (Grundumsatz ${nf(plan.bmr)}) → ${diffTxt}.</p>
        <div class="macrobar"><i style="width:${(kp / tot) * 100}%"></i><i style="width:${(kc / tot) * 100}%"></i><i style="width:${(kf / tot) * 100}%"></i></div>
        <div class="legend"><span><i style="background:var(--accent)"></i>${nf(plan.protein)} g Protein</span><span><i style="background:#6fd3ff"></i>${nf(plan.carbs)} g Kohlenhydrate</span><span><i style="background:var(--warn)"></i>${nf(plan.fat)} g Fett</span><span>${nf(plan.water, 1)} l Wasser</span><span>mind. ${nf(plan.fiber)} g Ballaststoffe</span></div>
        ${plan.customized.length ? `<div class="note" style="margin-top:14px"><p>Du nutzt eigene Werte (berechnet wären ${nf(plan.auto.kcal)} kcal, ${nf(plan.auto.protein)} g Protein).${plan.customized.includes('kcal') || plan.customized.includes('carbs') ? ` Mit ${nf(plan.kcal)} kcal ${Math.abs(plan.kcal - plan.tdee) < 50 ? 'hältst du dein Gewicht etwa' : `${plan.kcal < plan.tdee ? 'nimmst du rechnerisch etwa' : 'nimmst du rechnerisch etwa'} ${nf((Math.abs(plan.kcal - plan.tdee) * 7) / 7700, 2)} kg pro Woche ${plan.kcal < plan.tdee ? 'ab' : 'zu'}`}.` : ''}</p></div>` : ''}
        <div class="row" style="margin-top:14px"><button class="btn ghost small" data-act="tab" data-tab="me">Kalorien &amp; Nährwerte selbst einstellen</button></div>
      </section>
      ${(p.style || []).length ? `<section class="card"><h2>Dein Ernährungsstil</h2>${STYLE.filter(([k]) => p.style.includes(k)).map(([k]) => `<div class="meal"><h3>${STYLE_TIPS[k][0]}</h3><small class="muted">${STYLE_TIPS[k][1]}</small></div>`).join('')}</section>` : ''}
      ${diaryCard(plan)}
      ${plan.adjust && plan.adjust.tdeeCorr ? adjustBox(plan) : ''}
      ${plan.bar ? barHtml : full ? ffHtml : p.diet === 'mixed' ? ffHtml + normal : normal + ffHtml}`;
  }

  function viewTrack(p, plan, m) {
    const byWeight = p.goal === 'fat' || p.goal === 'muscle';
    const G = FP.goalsOf(p);
    const liftM = G.includes('strength') ? FP.metric({ ...p, goal: 'strength' }) : null;
    const runM = G.includes('endurance') ? FP.metric({ ...p, goal: 'endurance' }) : null;
    const extra = (liftM ? num('lift', liftM.label, '', liftM.unit, 'min="1" step="0.5"') : '') + (runM ? txt('run', `${runM.label} (Testlauf)`, '', 'z. B. 30:45') : '');
    const rows = plan.entries.slice().reverse();
    const bd = badges(p, plan), got = bd.filter((b) => b[2]).length;
    const doneWeek = weekDates().filter((d) => dayOf(d).trained).length;
    return `<section class="card"><h2>Check-in</h2>
        <form data-form="checkin" style="display:grid;gap:14px">
          <div class="grid2">
            <label class="field"><span>Datum</span><input type="date" name="date" value="${FP.today()}" min="${p.startDate}" max="${FP.today()}" required></label>
            ${num('weight', 'Gewicht', '', 'kg', 'min="35" max="250" step="0.1" required')}
          </div>
          ${extra ? `<div class="grid2">${extra}</div>` : ''}
          ${num('sessions', 'Einheiten diese Woche', doneWeek || '', `von ${p.days}`, 'min="0" max="7" step="1"')}
          ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
          <div class="row"><button class="btn">Speichern</button><small>Am besten 1× pro Woche, morgens nüchtern wiegen.</small></div>
        </form></section>
      ${adjustBox(plan)}
      <section class="card"><div class="row between" style="margin-bottom:14px"><h2 style="margin:0">Erfolge</h2><b>${got} von ${bd.length}</b></div>
        <div class="badges">${bd.map(([t, x, on]) => `<div class="${on ? 'on' : ''}"><i>${on ? '★' : '☆'}</i><b>${t}</b><small>${x}</small></div>`).join('')}</div></section>
      <section class="card"><h2>Plan gegen Wirklichkeit</h2>${chart(p, plan)}</section>
      <section class="card"><h2>Deine Einträge</h2>
        ${rows.length ? `<div class="scroll"><table><tr><th>Datum</th><th class="n">Gewicht</th>${liftM ? `<th class="n">${esc(liftM.label.replace(' (max. Wdh.)', ''))}</th>` : ''}${runM ? '<th class="n">Laufzeit</th>' : ''}<th class="n">Einheiten</th><th></th></tr>
          ${rows.map((e) => `<tr><td>${new Date(e.date + 'T00:00:00').toLocaleDateString('de-DE')}</td><td class="n">${nf(e.weight, 1)} kg</td>${liftM ? `<td class="n">${e.lift ? liftM.fmt(e.lift) : '–'}</td>` : ''}${runM ? `<td class="n">${e.run ? runM.fmt(e.run) : '–'}</td>` : ''}<td class="n">${e.sessions == null ? '–' : e.sessions}</td><td class="n"><button class="link" data-act="dellog" data-date="${e.date}" aria-label="Eintrag löschen">löschen</button></td></tr>`).join('')}
          </table></div>` : '<p class="muted" style="margin:0">Noch keine Einträge. Mit deinem ersten Check-in beginnt der Plan, sich an dich anzupassen.</p>'}
      </section>`;
  }

  function viewMe(p, plan) {
    const gear = p.equip === 'home' ? ' (' + (GEAR.filter(([k]) => (p.gear || []).includes(k)).map(([, l]) => l).join(', ') || 'ohne Geräte') + ')' : '';
    const health = [p.bariatric === 'yes' ? 'Magen-OP' : ''].concat(COND.filter(([k]) => (p.cond || []).includes(k)).map(([, l]) => l), p.healthNote || '').filter(Boolean).join(', ') || 'Keine Angaben';
    const fa = FP.fasting(p);
    const rows = [
      ['Ziel', `${goalNames(p)} · ${goalLine(p)}`], ['Zeitraum', `${p.weeks} Wochen ab ${new Date(p.startDate + 'T00:00:00').toLocaleDateString('de-DE')}`],
      ['Körper', `${p.sex === 'm' ? 'Männlich' : 'Weiblich'}, ${p.age} Jahre, ${p.height} cm, Start ${nf(p.weight, 1)} kg`],
      ['Gesundheit', health], ['Training', `${p.days}× pro Woche, ${p.minutes} min, ${EQUIP[p.equip]}${gear}`], ['Erfahrung', EXP[p.exp]],
      ['Ernährung', DIET[p.diet] + STYLE.filter(([k]) => (p.style || []).includes(k)).map(([, l]) => ` · ${l}`).join('') + (fa ? ` · Fasten ${fa.label} (${fa.start}–${fa.end} Uhr)` : '')],
    ];
    const c = p.custom || {}, a = plan.auto;
    const cf = (k, label, unit, auto, attrs) => num('c_' + k, label, c[k] > 0 ? c[k] : '', unit, `placeholder="${auto}" ${attrs}`);
    return `<section class="card"><h2>Deine Angaben</h2><ul class="list">${rows.map(([a, b]) => `<li><span>${a}</span><em>${esc(b)}</em></li>`).join('')}</ul>
        <div class="row" style="margin-top:18px"><button class="btn" data-act="edit">Angaben ändern</button><button class="btn danger" data-act="reset">Neuen Plan starten</button></div></section>
      <section class="card"><h2>Eigene Werte</h2>
        <p class="muted" style="margin:0 0 14px">Hier stellst du deine Tagesziele selbst ein. Leere Felder nutzen den berechneten Wert (grau angezeigt).</p>
        <form data-form="custom" style="display:grid;gap:14px">
          <div class="grid2">${cf('kcal', 'Kalorien pro Tag', 'kcal', a.kcal, 'min="800" max="8000" step="10"')}${cf('protein', 'Protein', 'g', a.protein, 'min="20" max="500" step="1"')}</div>
          <div class="grid2">${cf('carbs', 'Kohlenhydrate', 'g', a.carbs, 'min="0" max="1000" step="1"')}${cf('fat', 'Fett', 'g', a.fat, 'min="10" max="400" step="1"')}</div>
          <div class="grid2">${cf('water', 'Wasser pro Tag', 'l', String(a.water), 'min="0.5" max="8" step="0.1"')}${cf('glass', 'Glasgröße', 'ml', 250, 'min="100" max="1000" step="10"')}</div>
          <div class="grid2">${cf('pace', 'Abnehmtempo', 'kg / Woche', plan.rateSigned < 0 ? nf(-plan.rateSigned, 2) : 'automatisch', 'min="0.1" max="2" step="0.05"')}${cf('act', 'Aktivitätsfaktor', '×', String(plan.actAuto).replace('.', ','), 'min="1" max="2.5" step="0.05"')}</div>
          <small class="muted">Aktivitätsfaktor: 1,2 = sitzend · 1,35 = leicht aktiv · 1,5 = aktiv · 1,7 = sehr aktiv. Er wird mit dem Grundumsatz multipliziert, das Training kommt obendrauf. Das Abnehmtempo wirkt nur bei einem Abnehmziel; eigene Kalorien gehen vor.</small>
          <small class="muted">Verbrauch laut Rechnung: ca. ${nf(plan.tdee)} kcal am Tag (Grundumsatz ${nf(plan.bmr)}). Kohlenhydrate leer lassen = Rest der Kalorien.</small>
          <div class="row"><button class="btn">Speichern</button><button type="button" class="btn ghost" data-act="customreset">Alles auf berechnet</button></div>
        </form></section>
      <section class="card"><h2>Als App installieren</h2>
        ${window.matchMedia('(display-mode: standalone)').matches ? '<p class="muted" style="margin:0">Zielwerk läuft gerade als installierte App.</p>'
          : `<p class="muted" style="margin:0 0 12px">Zielwerk lässt sich wie eine App auf dem Startbildschirm ablegen – mit eigenem Symbol, ohne Browserleiste.</p>
          ${ui.installEvt ? '<button class="btn" data-act="install">App installieren</button>' : '<p style="margin:0"><b>Android (Chrome):</b> Menü ⋮ oben rechts → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.<br><b>iPhone (Safari):</b> Teilen-Symbol → „Zum Home-Bildschirm“.</p>'}
          <p class="muted" style="margin:14px 0 10px">Oder als Android-Datei zum Weitergeben. Beim Installieren fragt Android nach der Erlaubnis für „unbekannte Quellen“.</p>
          <a class="btn ghost small" href="zielwerk.apk" download>Android-App (APK) herunterladen</a>`}
      </section>
      <section class="card"><h2>Konto</h2>
        ${store.cloud ? `<p>Angemeldet als <b>${esc(store.user().email)}</b>. Dein Plan wird in deinem Konto gespeichert und ist auf jedem Gerät verfügbar.</p><button class="btn ghost" data-act="logout">Abmelden</button>`
          : '<p class="muted" style="margin:0">Lokal-Modus: Dein Plan liegt nur in diesem Browser.</p>'}
      </section>`;
  }

  /* ---------- Wissen: Lexikon, Rechner, Gyms, Angebote ---------- */
  const WK_SEC = [['lex', 'Lexikon'], ['calc', 'Rechner'], ['gyms', 'Gyms'], ['deals', 'Angebote']];
  const DEAL_TERMS = ['High Protein', 'Skyr', 'Magerquark', 'Hüttenkäse', 'Proteinpudding', 'Proteinriegel', 'Proteinshake', 'Whey', 'Hähnchenbrust', 'Putenbrust', 'Hackfleisch', 'Lachs', 'Thunfisch', 'Eier', 'Linsen', 'Haferflocken'];
  const ext = (url, label, cls) => `<a class="${cls || 'btn ghost small'}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

  function wkListHtml() {
    const W = FP.wiki, k = ui.wk, list = W.list(k.cat, k.q);
    if (!list.length) return '<p class="muted">Nichts gefunden – versuch einen anderen Begriff.</p>';
    const catName = Object.fromEntries(W.CATS);
    const yt = k.q ? false : k.cat === 'ytde' || k.cat === 'yten';
    return (yt ? '<p class="muted" style="font-size:.85rem">Auswahl aus dem Gedächtnis, ohne Rangfolge. Die Links öffnen die YouTube-Suche nach dem Kanal.</p>' : '') +
      list.map((i) => {
        const st = W.STATUS[i.st];
        return `<details class="meal wk"${k.open === i.t || list.length === 1 ? ' open' : ''}><summary><b>${esc(i.t)}</b>${st ? ` <span class="badge ${st[1]}">${st[0]}</span>` : ''}${k.q ? ` <small class="muted">${catName[i.c]}</small>` : ''}</summary>
          ${i.x.map(([h, t]) => `<p>${h ? `<b>${esc(h)}:</b> ` : ''}${esc(t)}</p>`).join('')}
          ${i.yt ? ext('https://www.youtube.com/results?search_query=' + encodeURIComponent(i.yt), 'Auf YouTube suchen') : ''}
          ${i.c === 'ex' ? ext('https://www.youtube.com/results?search_query=' + encodeURIComponent(i.t.split(' / ')[0].split(' (')[0] + ' richtige Ausführung'), 'Video zur Ausführung suchen') : ''}
        </details>`;
      }).join('');
  }

  function calcHtml() {
    const c = ui.calc, out = { bmi: '', rm: '' };
    const h = Number(c.h), w = Number(c.w);
    if (h >= 100 && h <= 230 && w >= 30 && w <= 350) {
      const m2 = Math.pow(h / 100, 2), bmi = w / m2;
      const cls = bmi < 18.5 ? ['Untergewicht', 'warn'] : bmi < 25 ? ['Normalgewicht', 'ok'] : bmi < 30 ? ['Übergewicht', 'warn'] : bmi < 35 ? ['Adipositas Grad I', 'bad'] : bmi < 40 ? ['Adipositas Grad II', 'bad'] : ['Adipositas Grad III', 'bad'];
      out.bmi = `<div class="bigline">BMI ${nf(bmi, 1)} <span class="badge ${cls[1]}">${cls[0]}</span></div>
        <p class="muted" style="margin:8px 0 0">Normalgewicht bei ${nf(h)} cm: ${nf(18.5 * m2, 1)}–${nf(24.9 * m2, 1)} kg. Der BMI unterscheidet nicht zwischen Muskeln und Fett – bei sehr muskulösen Menschen fällt er zu hoch aus.</p>`;
    }
    const kg = Number(c.kg), reps = Number(c.reps);
    if (kg > 0 && reps >= 1 && reps <= 20) {
      const rm = reps === 1 ? kg : kg * (1 + reps / 30);
      out.rm = `<div class="bigline">ca. ${nf(rm, 1)} kg für 1 Wiederholung</div>
        <ul class="list" style="margin-top:10px">${[[95, '2'], [90, '4'], [85, '6'], [80, '8'], [75, '10'], [70, '12'], [60, '15+']].map(([pc, r]) => `<li><span>${pc} % · etwa ${r} Wdh.</span><em>${nf(Math.round((rm * pc) / 100 / 2.5) * 2.5, 1)} kg</em></li>`).join('')}</ul>
        <p class="muted" style="margin:8px 0 0;font-size:.85rem">Schätzung nach der Epley-Formel. Am genauesten bei 2–10 Wiederholungen.</p>`;
    }
    return out;
  }

  function gymsHtml() {
    const g = ui.gym;
    const maps = /^\d{5}$/.test(g.plz) ? `<div class="row" style="margin-bottom:12px">${ext('https://www.google.com/maps/search/' + encodeURIComponent('Fitnessstudio ' + g.plz), 'Studios auf Google Maps ansehen')}</div>` : '';
    if (g.msg) return `<p class="muted">${esc(g.msg)}</p>${/Suche/.test(g.msg) ? '' : maps}`;
    if (!g.res) return '';
    return `<p class="muted" style="font-size:.85rem">${g.res.length} Treffer rund um ${esc(g.place)}, sortiert nach Entfernung (Luftlinie).</p>${maps}` + g.res.map((r) => `<div class="meal">
        <div class="row between"><h3 style="margin:0">${esc(r.name)}</h3><b>${nf(r.dist, 1)} km</b></div>
        <small class="muted" style="display:block;margin:4px 0 8px">${esc(r.addr || 'Adresse nicht hinterlegt')}${r.hours ? ` · ${esc(r.hours)}` : ''}</small>
        <p style="margin:0 0 10px"><b>Preis:</b> ${r.price ? `${r.price} pro Monat <small class="muted">(Circa-Wert der Kette, je nach Studio und Vertrag)</small>` : '<span class="muted">nicht bekannt – steht auf der Website des Studios</span>'}</p>
        <div class="row">${r.web ? ext(r.web, 'Website') : ext('https://www.google.com/search?q=' + encodeURIComponent(r.name + ' ' + (r.city || g.place) + ' Preise'), 'Preise suchen')}${ext(`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}#map=17/${r.lat}/${r.lon}`, 'Karte')}</div>
      </div>`).join('');
  }

  async function findGyms() {
    const g = ui.gym, box = () => document.getElementById('gymRes');
    const show = () => { if (box()) box().innerHTML = gymsHtml(); };
    if (!/^\d{5}$/.test(g.plz)) { g.msg = 'Bitte gib eine fünfstellige Postleitzahl ein.'; g.res = null; return show(); }
    g.msg = 'Suche Studios …'; g.res = null; show();
    try {
      const geo = await fetch('https://nominatim.openstreetmap.org/search?format=json&country=de&limit=1&postalcode=' + g.plz).then((r) => r.json());
      if (!geo.length) { g.msg = 'Diese Postleitzahl wurde nicht gefunden.'; return show(); }
      const lat = Number(geo[0].lat), lon = Number(geo[0].lon), rad = Number(g.r) * 1000;
      g.place = geo[0].display_name.split(',').slice(0, 3).join(',');
      const q = `[out:json][timeout:12];nwr["leisure"="fitness_centre"](around:${rad},${lat},${lon});out center tags 80;`;
      // öffentliche Kartenserver sind oft überlastet: mehrere nacheinander versuchen, je max. 13 s
      let data = null;
      for (const host of ['https://overpass-api.de', 'https://overpass.private.coffee', 'https://overpass.kumi.systems']) {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 13000);
        try {
          const res = await fetch(host + '/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), signal: ctl.signal });
          if (res.ok) { data = await res.json(); clearTimeout(timer); break; }
        } catch (e) { /* nächster Server */ }
        clearTimeout(timer);
      }
      if (!data) throw new Error('busy');
      const rad2 = (x) => (x * Math.PI) / 180;
      const seen = new Set();
      g.res = (data.elements || []).map((e) => {
        const t = e.tags || {}, la = e.lat || (e.center || {}).lat, lo = e.lon || (e.center || {}).lon;
        if (!t.name || la == null) return null;
        const a = Math.pow(Math.sin(rad2(la - lat) / 2), 2) + Math.cos(rad2(lat)) * Math.cos(rad2(la)) * Math.pow(Math.sin(rad2(lo - lon) / 2), 2);
        const hit = FP.wiki.GYM_PRICES.find(([re]) => re.test(t.name + ' ' + (t.brand || '')));
        const web = t.website || t['contact:website'] || '';
        return { name: t.name, lat: la, lon: lo, dist: 12742 * Math.asin(Math.sqrt(a)), city: t['addr:city'] || '',
          addr: [[t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '), [t['addr:postcode'], t['addr:city']].filter(Boolean).join(' ')].filter(Boolean).join(', '),
          hours: t.opening_hours || '', web: /^https?:\/\//.test(web) ? web : web ? 'https://' + web : '', price: hit ? hit[1] : '' };
      }).filter((x) => x && !seen.has(x.name + x.addr) && seen.add(x.name + x.addr)).sort((a, b) => a.dist - b.dist);
      g.msg = g.res.length ? '' : `Im Umkreis von ${g.r} km ist in OpenStreetMap kein Studio eingetragen. Versuch einen größeren Umkreis.`;
    } catch (e) { g.msg = 'Die freien Kartenserver sind gerade überlastet. Versuch es in ein paar Minuten noch einmal – oder nutze den Google-Maps-Knopf.'; g.res = null; }
    show();
  }

  function viewWiki(p, plan) {
    const k = ui.wk, W = FP.wiki;
    if (ui.calc.h == null) { const last = plan.entries[plan.entries.length - 1]; ui.calc = { h: p.height, w: last ? last.weight : p.weight, kg: '', reps: '' }; }
    const head = `<section class="card hero"><div class="eyebrow">Wissen</div><h1>Nachschlagen &amp; Rechnen</h1>
        <div class="chips" style="margin-top:14px">${WK_SEC.map(([s, l]) => `<button class="chip ${k.sec === s ? 'on' : ''}" data-act="wksec" data-s="${s}">${l}</button>`).join('')}</div></section>`;
    let body;
    if (k.sec === 'lex') {
      body = `<section class="card">
          <input type="search" id="wkSearch" value="${esc(k.q)}" placeholder="Alles durchsuchen, z. B. Kreatin, Kniebeuge, RPE" autocomplete="off" aria-label="Lexikon durchsuchen" style="width:100%">
          <div class="chips" id="wkCats" style="margin:12px 0 14px">${W.CATS.map(([c, l]) => `<button class="chip ${!k.q && k.cat === c ? 'on' : ''}" data-act="wkcat" data-c="${c}">${l}</button>`).join('')}</div>
          <div id="wkList">${wkListHtml()}</div>
          <div class="note" style="margin-top:14px"><p>Die Texte ordnen ein und ersetzen keine ärztliche Beratung. Zu verbotenen oder verschreibungspflichtigen Substanzen stehen hier bewusst Wirkung, Risiken und Rechtslage – keine Dosierungen.</p></div>
        </section>`;
    } else if (k.sec === 'calc') {
      const o = calcHtml(), c = ui.calc;
      body = `<section class="card"><h2>BMI-Rechner</h2>
          <div class="grid2">${num('calc_h', 'Größe', c.h, 'cm', 'min="100" max="230" data-calc="h"')}${num('calc_w', 'Gewicht', c.w, 'kg', 'min="30" max="350" step="0.1" data-calc="w"')}</div>
          <div id="calcBmi" style="margin-top:14px">${o.bmi}</div></section>
        <section class="card"><h2>Maximalkraft-Rechner (1RM)</h2>
          <p class="muted" style="margin:0 0 12px">Gib ein, wie viel Gewicht du wie oft sauber geschafft hast.</p>
          <div class="grid2">${num('calc_kg', 'Gewicht', c.kg, 'kg', 'min="1" max="500" step="0.5" data-calc="kg"')}${num('calc_reps', 'Wiederholungen', c.reps, '', 'min="1" max="20" step="1" data-calc="reps"')}</div>
          <div id="calcRm" style="margin-top:14px">${o.rm}</div></section>
        <section class="card"><h2>Deine Plan-Werte</h2><ul class="list">
          <li><span>Grundumsatz</span><em>${nf(plan.bmr)} kcal</em></li><li><span>Tagesverbrauch</span><em>${nf(plan.tdee)} kcal</em></li>
          <li><span>Tagesziel</span><em>${nf(plan.kcal)} kcal · ${nf(plan.protein)} g Protein</em></li><li><span>Wasser</span><em>${nf(plan.water, 1)} l</em></li></ul></section>`;
    } else if (k.sec === 'gyms') {
      const g = ui.gym;
      body = `<section class="card"><h2>Fitnessstudios in deiner Nähe</h2>
          <form data-form="gyms" class="row" style="align-items:flex-end">
            <label class="field" style="flex:1;min-width:130px"><span>Postleitzahl</span><input type="text" inputmode="numeric" name="plz" maxlength="5" value="${esc(g.plz)}" placeholder="z. B. 10115" autocomplete="postal-code"></label>
            <label class="field" style="min-width:110px"><span>Umkreis</span><select name="r">${[5, 10, 20, 30].map((r) => `<option value="${r}"${Number(g.r) === r ? ' selected' : ''}>${r} km</option>`).join('')}</select></label>
            <button class="btn">Suchen</button></form>
          <div id="gymRes" style="margin-top:16px">${gymsHtml()}</div>
          <div class="note" style="margin-top:14px"><p>Die Studios kommen aus OpenStreetMap, einer freien Karte – einzelne Studios können fehlen. Eine freie Datenquelle für Studiopreise gibt es nicht: Bei bekannten Ketten zeigt Zielwerk Circa-Preise, bei allen anderen führt der Knopf zur Website oder Preissuche.</p></div>
        </section>`;
    } else {
      const links = (t) => `${ext('https://www.kaufda.de/search?query=' + encodeURIComponent(t), 'kaufDA')}${ext('https://www.marktguru.de/search/' + encodeURIComponent(t), 'marktguru')}`;
      body = `<section class="card"><h2>Angebote für eiweißreiche Lebensmittel</h2>
          <p class="muted" style="margin:0 0 14px">Tippe auf ein Portal, um die Prospekt-Angebote dieser Woche zu sehen (Aldi, Lidl, Rewe, Edeka, Penny, Netto, Kaufland …). Dort einmal deinen Standort festlegen.</p>
          <form data-form="deals" class="row" style="margin-bottom:14px"><input type="search" name="q" placeholder="Eigenes Produkt, z. B. Proteinjoghurt" style="flex:1;min-width:160px" aria-label="Produkt suchen"><button class="btn small">Angebote suchen</button></form>
          <ul class="list">${DEAL_TERMS.map((t) => `<li><span>${t}</span><em class="row" style="gap:6px">${links(t)}</em></li>`).join('')}</ul>
          <div class="note" style="margin-top:14px"><p>Die Supermärkte stellen ihre Wochenangebote nicht als freie Daten bereit. Zielwerk kann sie deshalb nicht direkt anzeigen, sondern öffnet die passende Suche bei den Prospekt-Portalen.</p></div>
        </section>`;
    }
    return head + body;
  }

  function renderMain() {
    const p = state.profile, plan = FP.computePlan(p, state.log), m = FP.metric(p);
    ui.glass = ((p.custom || {}).glass > 0 ? p.custom.glass : 250) / 1000;
    ui.waterGoal = Math.max(1, Math.min(30, Math.round(plan.water / ui.glass)));
    const sk = streak();
    if (sk > (state.best || 0)) state.best = sk;
    const view = { home: viewHome, train: viewTrain, food: viewFood, track: viewTrack, wiki: viewWiki, me: viewMe }[ui.tab](p, plan, m);
    app.innerHTML = `${header()}
      <nav class="tabs" aria-label="Bereiche">${TABS.map(([k, l]) => `<button data-act="tab" data-tab="${k}" class="${ui.tab === k ? 'on' : ''}" ${ui.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}</button>`).join('')}</nav>
      <main class="wrap">${view}<p class="disclaimer">Zielwerk rechnet mit anerkannten Faustformeln und ersetzt keine ärztliche oder ernährungsmedizinische Beratung.</p></main>`;
  }

  /* ---------- Barcode-Scanner ---------- */
  async function lookupBarcode(code) {
    toast('Suche Produkt …');
    try {
      const it = await FP.food.barcode(code);
      if (!it) return toast('Produkt nicht gefunden – bitte suchen oder selbst eingeben.');
      ui.fd = { q: '', results: [], sel: it, manual: false, msg: '' };
      ui.tab = 'food';
      render();
    } catch (e) { toast('Keine Verbindung zur Produktdatenbank.'); }
  }
  async function openScanner() {
    const ov = document.createElement('div');
    ov.className = 'scan';
    ov.innerHTML = `<div class="scanbox"><h3>Barcode scannen</h3><video playsinline muted></video><p class="muted" id="scanMsg">Halte den Barcode der Verpackung ins Bild.</p>
      <form class="row"><input type="text" inputmode="numeric" placeholder="oder Nummer eintippen" style="flex:1" aria-label="Barcode-Nummer"><button class="btn small">OK</button></form>
      <button type="button" class="btn ghost" data-x>Schließen</button></div>`;
    document.body.appendChild(ov);
    const video = ov.querySelector('video'), msg = ov.querySelector('#scanMsg');
    let stream, timer, reader, done = false;
    const close = () => {
      done = true; clearInterval(timer);
      try { if (reader && reader.reset) reader.reset(); } catch (e) { /* egal */ }
      if (stream) stream.getTracks().forEach((t) => t.stop());
      ov.remove();
    };
    const found = (code) => { if (done) return; close(); lookupBarcode(code); };
    ov.querySelector('[data-x]').onclick = close;
    ov.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = ov.querySelector('input').value.replace(/\D/g, ''); if (v.length >= 8) found(v); };
    try {
      if ('BarcodeDetector' in window) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (done) return stream.getTracks().forEach((t) => t.stop());
        video.srcObject = stream;
        await video.play();
        const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
        timer = setInterval(async () => { try { const r = await det.detect(video); if (r.length) found(r[0].rawValue); } catch (e) { /* nächster Versuch */ } }, 350);
      } else {
        if (!window.ZXing) await loadScript('https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js');
        if (done) return;
        reader = new window.ZXing.BrowserMultiFormatReader();
        const cb = (res) => { if (res) found(res.getText()); };
        if (reader.decodeFromConstraints) await reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, video, cb);
        else await reader.decodeFromVideoDevice(null, video, cb);
      }
    } catch (e) { msg.textContent = 'Kamera nicht verfügbar. Erlaube den Kamerazugriff oder tippe die Nummer unter dem Barcode ein.'; }
  }

  /* ---------- Ereignisse ---------- */
  app.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act, today = FP.today();
    ui.err = '';
    if (ui.planDraft) readPlanDraft();
    if (act === 'tab') { ui.tab = el.dataset.tab; ui.planDraft = null; render(); window.scrollTo(0, 0); }
    else if (act === 'back') { readStep(); ui.step--; render(); }
    else if (act === 'cancel') { ui.editing = false; ui.draft = null; ui.step = 0; render(); }
    else if (act === 'authmode') { ui.authMode = ui.authMode === 'login' ? 'register' : 'login'; ui.authMsg = ''; render(); }
    else if (act === 'reroll') { ui.ffKey = ''; render(); }
    else if (act === 'edit') { ui.editing = true; ui.draft = null; ui.step = 0; render(); window.scrollTo(0, 0); }
    else if (act === 'reset') {
      if (!confirm('Neuen Plan starten? Dein bisheriger Plan und alle Einträge werden gelöscht.')) return;
      state = fresh(); ui.draft = null; ui.step = 0; ui.tab = 'home';
      try { await store.clear(); } catch (e) { toast(e.message); }
      render();
    }
    else if (act === 'dellog') { state.log = state.log.filter((e) => e.date !== el.dataset.date); await persist(); render(); }
    else if (act === 'logout') { await store.signOut(); state = fresh(); ui.tab = 'home'; render(); }

    else if (act === 'water') {
      const d = touch(today), n = Number(el.dataset.n);
      const before = d.water || 0;
      d.water = n === before && el.classList.contains('glass') ? n - 1 : n;
      if (before < ui.waterGoal && d.water >= ui.waterGoal) toast('Wasserziel erreicht!');
      document.getElementById('waterBox').innerHTML = waterBox();
      persistSoon();
    }
    else if (act === 'trained') {
      const d = touch(today);
      d.trained = !d.trained;
      if (d.trained) toast('Stark – Einheit abgehakt!');
      render(); persistSoon();
    }

    else if (act === 'fdpick') {
      const r = ui.fd.results[el.dataset.i];
      if (r && r.lazy) return lookupBarcode(r.code);
      ui.fd.sel = r; render();
    }
    else if (act === 'fdclear') { ui.fd = { q: '', results: [], sel: null, manual: false, msg: '' }; render(); }
    else if (act === 'install') { const ev = ui.installEvt; if (ev) { ui.installEvt = null; ev.prompt(); render(); } }
    else if (act === 'wksec') { ui.wk.sec = el.dataset.s; render(); }
    else if (act === 'wkcat') { ui.wk.cat = el.dataset.c; ui.wk.q = ''; ui.wk.open = ''; render(); }
    else if (act === 'wkex') {
      const e = FP.wiki.exercise(el.dataset.n);
      ui.tab = 'wiki'; ui.wk = { sec: 'lex', cat: 'ex', q: '', open: e ? e.t : '' };
      render();
      const o = app.querySelector('details.wk[open]'); if (o) o.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0);
    }
    else if (act === 'mealsave') {
      const picked = [...document.querySelectorAll('.fdchk:checked')].map((c) => Number(c.value));
      const items = (dayOf(today).food || []).filter((_, ix) => !picked.length || picked.includes(ix)).map((i) => ({ ...i }));
      const name = (prompt('Name der Mahlzeit, z. B. „Frühstück Standard“:') || '').trim().slice(0, 40);
      if (!name || !items.length) return;
      state.meals = (state.meals || []).filter((m) => m.n !== name).concat({ n: name, items });
      await persist(); render(); toast('Mahlzeit gespeichert.');
    }
    else if (act === 'mealadd') {
      const m = (state.meals || [])[el.dataset.i]; if (!m) return;
      const d = touch(today); d.food = (d.food || []).concat(m.items.map((i) => ({ ...i })));
      render(); persistSoon(); toast(`„${m.n}“ eingetragen.`);
    }
    else if (act === 'mealdel') { if (confirm('Gespeicherte Mahlzeit löschen?')) { state.meals.splice(Number(el.dataset.i), 1); await persist(); render(); } }
    else if (act === 'customreset') { state.profile.custom = {}; ui.ffKey = ''; await persist(); render(); toast('Es gelten wieder die berechneten Werte.'); }
    else if (act === 'fdmanualopen') { ui.fd.manual = true; render(); }
    else if (act === 'fddel') { const d = touch(today); d.food.splice(Number(el.dataset.i), 1); render(); persistSoon(); }
    else if (act === 'fdonline') {
      const q = (document.getElementById('fdSearch') || {}).value || '';
      if (q.trim().length < 2) return toast('Gib zuerst einen Suchbegriff ein.');
      ui.fd.q = q; ui.fd.msg = 'Suche online …'; ui.fd.results = [];
      document.getElementById('fdResults').innerHTML = fdResultsHtml();
      try {
        ui.fdStore = (document.getElementById('fdStore') || {}).value || '';
        ui.fd.results = await FP.food.searchOnline(q, ui.fdStore);
        ui.fd.msg = ui.fd.results.length ? '' : ui.fdStore ? `Bei ${ui.fdStore} nichts gefunden – versuch „Alle Supermärkte“ oder einen anderen Begriff.` : 'Nichts gefunden – versuch einen anderen Begriff oder gib es selbst ein.';
      } catch (e) { ui.fd.msg = e.message || 'Die Online-Suche ist gerade nicht erreichbar.'; }
      const box = document.getElementById('fdResults');
      if (box) box.innerHTML = fdResultsHtml();
    }
    else if (act === 'scan') openScanner();

    else if (act === 'planedit') { ui.planDraft = JSON.parse(JSON.stringify(activeDays(FP.computePlan(state.profile, state.log)))); render(); window.scrollTo(0, 0); }
    else if (act === 'plannew') { ui.planDraft = [{ day: 'Mo', title: 'Einheit 1', type: 'kraft', items: [{ name: '', info: '' }] }]; render(); window.scrollTo(0, 0); }
    else if (act === 'plancancel') { ui.planDraft = null; render(); }
    else if (act === 'planreset') { if (confirm('Eigenen Plan verwerfen und den berechneten Plan wiederherstellen?')) { state.customPlan = null; await persist(); render(); } }
    else if (act === 'peadditem') { ui.planDraft[el.dataset.d].items.push({ name: '', info: '' }); render(); }
    else if (act === 'pedelitem') { ui.planDraft[el.dataset.d].items.splice(Number(el.dataset.i), 1); render(); }
    else if (act === 'pedelday') { ui.planDraft.splice(Number(el.dataset.d), 1); render(); }
    else if (act === 'peaddday') {
      const used = ui.planDraft.map((d) => d.day);
      ui.planDraft.push({ day: WD.find((w) => !used.includes(w)) || 'Mo', title: `Einheit ${ui.planDraft.length + 1}`, type: 'kraft', items: [{ name: '', info: '' }] });
      render();
    }
    else if (act === 'plansave') {
      const days = ui.planDraft.map((d) => ({ day: d.day, title: (d.title || '').trim() || 'Training', type: d.type || 'kraft', items: d.items.filter((i) => (i.name || '').trim()).map((i) => ({ name: i.name.trim(), info: (i.info || '').trim() })) }))
        .sort((a, b) => WD.indexOf(a.day) - WD.indexOf(b.day));
      if (!days.length) return toast('Der Plan braucht mindestens einen Trainingstag.');
      state.customPlan = days; ui.planDraft = null;
      await persist(); toast('Dein Plan ist gespeichert.'); render(); window.scrollTo(0, 0);
    }
  });

  app.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.type === 'range') t.parentElement.querySelector('output').textContent = t.name === 'weeks' ? `${t.value} Wochen` : t.value;
    else if (t.id === 'wkSearch') {
      ui.wk.q = t.value; ui.wk.open = '';
      document.getElementById('wkList').innerHTML = wkListHtml();
      document.querySelectorAll('#wkCats .chip').forEach((b) => b.classList.toggle('on', !t.value && b.dataset.c === ui.wk.cat));
    }
    else if (t.dataset.calc) {
      ui.calc[t.dataset.calc] = t.value.replace(',', '.');
      const o = calcHtml();
      document.getElementById('calcBmi').innerHTML = o.bmi; document.getElementById('calcRm').innerHTML = o.rm;
    }
    else if (t.id === 'fdSearch') {
      ui.fd.q = t.value; ui.fd.results = FP.food.search(t.value);
      ui.fd.msg = t.value.trim().length >= 2 && !ui.fd.results.length ? 'Nicht in der eingebauten Liste – tippe auf „Produkte suchen“.' : '';
      document.getElementById('fdResults').innerHTML = fdResultsHtml();
    }
    else if (t.name === 'amount' && ui.fd.sel && t.form && t.form.dataset.form === 'fdadd') {
      const v = scale(ui.fd.sel, Number(String(t.value).replace(',', '.')) || 0);
      document.getElementById('fdPreview').textContent = `${nf(v.k)} kcal · ${nf(v.p)} g P · ${nf(v.c)} g KH · ${nf(v.f)} g F · ${nf(v.b, 1)} g Ballastst.`;
    }
  });
  app.addEventListener('change', (ev) => {
    if (['goals', 'lift', 'diet', 'bariatric', 'equip', 'fast'].includes(ev.target.name) && ui.draft && app.querySelector('form[data-form="wizard"]')) { readStep(); ui.err = ''; render(); }
  });

  app.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.target, kind = form.dataset.form;
    ui.err = '';
    const n = (v) => Number(String(v == null ? '' : v).replace(',', '.'));

    if (kind === 'wizard') {
      readStep();
      ui.err = validate(ui.step);
      if (ui.err) return render();
      if (ui.step < 4) { ui.step++; render(); window.scrollTo(0, 0); return; }
      const keepStart = ui.editing && state.profile;
      state.profile = Object.assign({}, ui.draft, { startDate: keepStart ? state.profile.startDate : FP.today() });
      if (!keepStart) { state.log = []; state.customPlan = null; }
      ui.editing = false; ui.draft = null; ui.step = 0; ui.tab = 'home'; ui.ffKey = '';
      await persist();
      render(); window.scrollTo(0, 0);
    }

    else if (kind === 'gyms') {
      const fd = new FormData(form);
      ui.gym.plz = String(fd.get('plz') || '').trim(); ui.gym.r = Number(fd.get('r')) || 10;
      await findGyms();
    }
    else if (kind === 'deals') {
      const q = String(new FormData(form).get('q') || '').trim();
      if (q.length < 2) return toast('Gib zuerst ein Produkt ein.');
      window.open('https://www.kaufda.de/search?query=' + encodeURIComponent(q), '_blank', 'noopener');
    }
    else if (kind === 'custom') {
      const fd = new FormData(form), c = {};
      ['kcal', 'protein', 'carbs', 'fat', 'water', 'glass', 'pace', 'act'].forEach((k) => { const x = n(fd.get('c_' + k)); if (x > 0) c[k] = x; });
      state.profile.custom = c; ui.ffKey = '';
      await persist(); render(); toast(Object.keys(c).length ? 'Eigene Werte gespeichert.' : 'Es gelten die berechneten Werte.');
    }

    else if (kind === 'fdadd' || kind === 'fdmanual') {
      const fd = new FormData(form), amount = n(fd.get('amount'));
      if (!(amount > 0)) return toast('Bitte gib eine Menge an.');
      const it = kind === 'fdadd' ? ui.fd.sel : { n: String(fd.get('n')).trim(), k: n(fd.get('k')), p: n(fd.get('p')) || 0, c: n(fd.get('c')) || 0, f: n(fd.get('f')) || 0, b: n(fd.get('b')) || 0, u: 'g' };
      if (!it || !it.n || !(it.k >= 0)) return toast('Bitte Name und Kalorien angeben.');
      const d = touch(FP.today());
      d.food = (d.food || []).concat(Object.assign({ n: it.n, a: amount, u: it.u }, scale(it, amount)));
      ui.fd = { q: '', results: [], sel: null, manual: false, msg: '' };
      render(); persistSoon(); toast('Eingetragen.');
    }

    else if (kind === 'checkin') {
      const fd = new FormData(form), p = state.profile, m = FP.metric(p);
      const e = { date: fd.get('date'), weight: n(fd.get('weight')) };
      if (!e.date || e.date < p.startDate || e.date > FP.today()) ui.err = 'Bitte wähle ein Datum zwischen Planstart und heute.';
      else if (!(e.weight >= 35 && e.weight <= 250)) ui.err = 'Bitte gib dein Gewicht an.';
      if (!ui.err && fd.get('lift')) {
        e.lift = n(fd.get('lift'));
        if (!(e.lift > 0)) ui.err = 'Bitte gib einen gültigen Kraftwert an.';
      }
      if (!ui.err && fd.get('run')) {
        e.run = FP.parseTime(fd.get('run'));
        if (!(e.run > 0)) ui.err = 'Bitte gib die Laufzeit als mm:ss an.';
      }
      if (!ui.err && fd.get('sessions') !== '' && fd.get('sessions') != null) e.sessions = Math.max(0, Math.min(7, Math.round(n(fd.get('sessions')))));
      if (ui.err) return render();
      state.log = state.log.filter((x) => x.date !== e.date).concat(e).sort((a, b) => a.date.localeCompare(b.date));
      await persist();
      toast('Gespeichert – Plan aktualisiert.');
      render();
    }

    else if (kind === 'auth') {
      const fd = new FormData(form), btn = form.querySelector('button.btn');
      btn.disabled = true;
      try {
        if (ui.authMode === 'register') {
          const r = await store.signUp(fd.get('email'), fd.get('password'));
          if (r.needsConfirm) { ui.authMode = 'login'; ui.authMsg = 'Fast geschafft: Bestätige den Link in deiner E-Mail und melde dich dann an.'; return render(); }
        } else {
          await store.signIn(fd.get('email'), fd.get('password'));
        }
        ui.authMsg = '';
        await loadData();
      } catch (e) { ui.err = e.message; }
      render();
    }
  });

  // Fasten-Anzeige läuft mit, ohne die Seite neu aufzubauen
  setInterval(() => {
    const box = document.getElementById('fastBox');
    if (box && state.profile) box.innerHTML = fastBox(state.profile);
  }, 30000);

  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); ui.installEvt = ev; if (state.profile && ui.tab === 'me') render(); });

  async function loadData() {
    const d = (await store.load()) || {};
    state = Object.assign(fresh(), {
      profile: d.profile ? Object.assign({}, DEFAULTS, d.profile) : null,
      log: Array.isArray(d.log) ? d.log : [],
      days: d.days && typeof d.days === 'object' ? d.days : {},
      customPlan: Array.isArray(d.customPlan) ? d.customPlan : null,
      best: d.best || 0,
      meals: Array.isArray(d.meals) ? d.meals : [],
    });
    // ältere Daten: ein einzelnes Ziel und ein gemeinsames Messwert-Feld
    const p = state.profile;
    if (p) {
      if (!Array.isArray(p.goals) || !p.goals.length) p.goals = [p.goal || 'fat'];
      state.log.forEach((e) => {
        if (e.metric && !e.lift && !e.run) { if (p.goal === 'strength') e.lift = e.metric; else if (p.goal === 'endurance') e.run = e.metric; }
      });
      p.goal = FP.primaryGoal(p.goals, p);
    }
  }

  (async function init() {
    try {
      await store.init();
      if (!store.cloud || store.user()) await loadData();
    } catch (e) { ui.fatal = e.message; }
    ui.loading = false;
    render();
  })();
})();
