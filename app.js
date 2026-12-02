/* Oberfläche */
(function () {
  const FP = window.FP, store = FP.store, nf = FP.nf;
  const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let state = { profile: null, log: [] };
  const ui = { loading: true, tab: 'home', step: 0, draft: null, editing: false, err: '', authMode: 'login', authMsg: '', ff: null, ffKey: '' };

  const GOALS = { fat: 'Abnehmen', muscle: 'Muskelaufbau', strength: 'Kraft steigern', endurance: 'Ausdauer' };
  const EXP = { a: 'Anfänger', f: 'Fortgeschritten', e: 'Erfahren' };
  const EQUIP = { gym: 'Fitnessstudio', home: 'Zuhause mit Hanteln', bw: 'Nur Körpergewicht' };
  const DIET = { normal: 'Normal', mixed: 'Gemischt', fastfood: 'Nur Fast Food' };
  const STATUS = { ok: ['Realistisch', 'ok'], ambitious: ['Ambitioniert', 'warn'], unrealistic: ['Zeitraum zu knapp', 'bad'], done: ['Ziel erreicht', 'ok'] };
  const NUM = ['age', 'height', 'weight', 'days', 'minutes', 'weeks', 'targetWeight', 'liftNow', 'liftTarget', 'runDist'];
  const DEFAULTS = { sex: 'm', activity: 'leicht', exp: 'a', days: 3, minutes: 60, equip: 'gym', goal: 'fat', weeks: 12, diet: 'normal', ffScope: 'mcd', lift: 'bench', runDist: 5 };

  const ICON = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    train: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
    food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 2-3 4-3 7h3v11"/>',
    track: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  };
  const TABS = [['home', 'Übersicht'], ['train', 'Training'], ['food', 'Ernährung'], ['track', 'Fortschritt'], ['me', 'Profil']];

  /* ---------- Helfer ---------- */
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }
  async function persist() {
    try { await store.save(state); } catch (e) { toast('Speichern fehlgeschlagen: ' + e.message); }
  }
  const seg = (name, opts, val, cls) =>
    `<div class="seg ${cls || ''}">` + opts.map(([v, l, sub]) =>
      `<label><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? 'checked' : ''}><span><b>${l}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`).join('') + '</div>';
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
    return `${nf(p.weight, 1)} → ${nf(p.targetWeight, 1)} kg`;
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
    const d = ui.draft, s = ui.step;
    const titles = ['Über dich', 'Dein Training', 'Dein Ziel', 'Deine Ernährung'];
    let body = '';

    if (s === 0) {
      body = `<div><span class="label">Geschlecht</span>${seg('sex', [['m', 'Männlich'], ['w', 'Weiblich']], d.sex)}</div>
        <div class="grid2">${num('age', 'Alter', d.age, 'Jahre', 'min="16" max="90"')}${num('height', 'Größe', d.height, 'cm', 'min="130" max="220"')}</div>
        ${num('weight', 'Aktuelles Gewicht', d.weight, 'kg', 'min="35" max="250" step="0.1"')}
        <div><span class="label">Alltag (ohne Sport)</span>${seg('activity', [
          ['sitzend', 'Sitzend', 'Büro, wenig Bewegung'], ['leicht', 'Leicht aktiv', 'viel zu Fuß'],
          ['aktiv', 'Aktiv', 'stehender Beruf'], ['sehr', 'Sehr aktiv', 'körperliche Arbeit']], d.activity, 'big')}</div>`;
    } else if (s === 1) {
      body = `<div><span class="label">Trainingserfahrung</span>${seg('exp', [
          ['a', 'Anfänger', 'unter 1 Jahr'], ['f', 'Fortgeschritten', '1–3 Jahre'], ['e', 'Erfahren', 'über 3 Jahre']], d.exp)}</div>
        <div><span class="label">Trainingstage pro Woche</span>
          <div class="row"><input type="range" name="days" min="2" max="6" step="1" value="${d.days}" style="flex:1"><output>${d.days}</output></div></div>
        <div><span class="label">Zeit pro Einheit</span>${seg('minutes', [[30, '30 min'], [45, '45 min'], [60, '60 min'], [90, '90 min']], d.minutes)}</div>
        <div><span class="label">Wo trainierst du?</span>${seg('equip', [
          ['gym', 'Fitnessstudio', 'Geräte & Langhantel'], ['home', 'Zuhause', 'Kurzhanteln'], ['bw', 'Körpergewicht', 'ohne Geräte']], d.equip)}</div>`;
    } else if (s === 2) {
      let f = '';
      if (d.goal === 'fat' || d.goal === 'muscle') {
        f = num('targetWeight', 'Zielgewicht', d.targetWeight, 'kg', 'min="35" max="250" step="0.1"');
      } else if (d.goal === 'strength') {
        const u = FP.LIFTS[d.lift].unit;
        f = `<label class="field"><span>Übung</span><select name="lift">${Object.entries(FP.LIFTS).map(([k, l]) =>
            `<option value="${k}" ${d.lift === k ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
          <div class="grid2">${num('liftNow', 'Aktuell', d.liftNow, u, 'min="1" max="500" step="0.5"')}${num('liftTarget', 'Ziel', d.liftTarget, u, 'min="1" max="600" step="0.5"')}</div>
          <small>${FP.LIFTS[d.lift].reps ? 'Maximale saubere Wiederholungen am Stück.' : 'Gewicht, das du für 1 saubere Wiederholung schaffst (geschätzt reicht).'}</small>`;
      } else {
        f = `<div><span class="label">Distanz</span>${seg('runDist', [[5, '5 km'], [10, '10 km'], [21.1, 'Halbmarathon']], d.runDist)}</div>
          <div class="grid2">${txt('runNowStr', 'Aktuelle Zeit', d.runNowStr, 'z. B. 32:00')}${txt('runTargetStr', 'Zielzeit', d.runTargetStr, 'z. B. 27:30')}</div>
          <small>Format mm:ss oder h:mm:ss. Noch nie gelaufen? Schätze deine aktuelle Zeit vorsichtig.</small>`;
      }
      body = `<div><span class="label">Was willst du erreichen?</span>${seg('goal', [
          ['fat', 'Abnehmen', 'Fett runter, Muskeln halten'], ['muscle', 'Muskelaufbau', 'Masse sauber zulegen'],
          ['strength', 'Kraft steigern', 'mehr Gewicht bewegen'], ['endurance', 'Ausdauer', 'schneller laufen']], d.goal, 'big')}</div>
        ${f}
        <div><span class="label">In welchem Zeitraum?</span>
          <div class="row"><input type="range" name="weeks" min="4" max="52" step="1" value="${d.weeks}" style="flex:1"><output>${d.weeks} Wochen</output></div></div>`;
    } else {
      body = `<div><span class="label">Wie willst du essen?</span>${seg('diet', [
          ['normal', 'Normal', 'selbst kochen, flexibel'], ['mixed', 'Gemischt', 'eine Fast-Food-Mahlzeit am Tag'],
          ['fastfood', 'Nur Fast Food', 'der Plan rechnet komplett mit Fast Food']], d.diet)}</div>
        ${d.diet !== 'normal' ? `<div><span class="label">Welches Fast Food?</span>${seg('ffScope', [
          ['mcd', "Nur McDonald's"], ['all', 'Alles', 'Burger, Döner, Subway, Pizza, Asia']], d.ffScope)}</div>` : ''}
        <div class="note"><p>Abnehmen oder Aufbauen entscheidet sich über Kalorien und Protein – das geht auch mit Fast Food. Der Plan zeigt dir, was reinpasst und wo du ergänzen solltest.</p></div>`;
    }

    app.innerHTML = `${header()}<div class="wizard">
      <div class="eyebrow">Schritt ${s + 1} von 4</div>
      <h1>${titles[s]}</h1>
      <div class="steps">${[0, 1, 2, 3].map((i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>
      <form data-form="wizard" novalidate>
        ${body}
        ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
        <div class="row between">
          ${s > 0 ? '<button type="button" class="btn ghost" data-act="back">Zurück</button>' : ui.editing ? '<button type="button" class="btn ghost" data-act="cancel">Abbrechen</button>' : '<span></span>'}
          <button class="btn">${s === 3 ? 'Plan berechnen' : 'Weiter'}</button>
        </div>
      </form>
    </div>`;
  }

  function readStep() {
    const form = app.querySelector('form[data-form="wizard"]');
    if (!form) return;
    new FormData(form).forEach((v, k) => {
      ui.draft[k] = NUM.includes(k) ? (v === '' ? '' : Number(String(v).replace(',', '.'))) : v;
    });
  }

  function validate(step) {
    const d = ui.draft;
    const bad = (v, lo, hi) => !(typeof v === 'number' && isFinite(v) && v >= lo && v <= hi);
    if (step === 0) {
      if (bad(d.age, 16, 90)) return 'Bitte gib dein Alter an (16–90 Jahre).';
      if (bad(d.height, 130, 220)) return 'Bitte gib deine Größe in cm an (130–220).';
      if (bad(d.weight, 35, 250)) return 'Bitte gib dein Gewicht in kg an (35–250).';
    }
    if (step === 2) {
      if (d.goal === 'fat' || d.goal === 'muscle') {
        if (bad(d.targetWeight, 35, 250)) return 'Bitte gib dein Zielgewicht an.';
        if (d.goal === 'fat' && d.targetWeight >= d.weight) return 'Zum Abnehmen muss das Zielgewicht unter deinem aktuellen Gewicht liegen.';
        if (d.goal === 'muscle' && d.targetWeight <= d.weight) return 'Zum Aufbauen muss das Zielgewicht über deinem aktuellen Gewicht liegen.';
        const bmi = d.targetWeight / Math.pow(d.height / 100, 2);
        if (d.goal === 'fat' && bmi < 18.5) return `Dieses Zielgewicht läge im Untergewicht (BMI ${nf(bmi, 1)}). Bitte wähle mindestens ${nf(Math.ceil(18.5 * Math.pow(d.height / 100, 2) * 10) / 10, 1)} kg.`;
      } else if (d.goal === 'strength') {
        if (bad(d.liftNow, 1, 500)) return 'Bitte gib deinen aktuellen Wert an.';
        if (bad(d.liftTarget, 1, 600) || d.liftTarget <= d.liftNow) return 'Der Zielwert muss über deinem aktuellen Wert liegen.';
      } else {
        d.runNow = FP.parseTime(d.runNowStr);
        d.runTarget = FP.parseTime(d.runTargetStr);
        if (!(d.runNow > 0)) return 'Bitte gib deine aktuelle Zeit an, z. B. 32:00.';
        if (!(d.runTarget > 0) || d.runTarget >= d.runNow) return 'Die Zielzeit muss schneller sein als deine aktuelle Zeit.';
        if (d.runNow / d.runDist < 2.5 || d.runNow / d.runDist > 15) return 'Diese Zeit passt nicht zur Distanz – bitte prüfe das Format (mm:ss).';
      }
    }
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

  /* ---------- Ansichten ---------- */
  function adjustBox(plan) {
    if (!plan.adjust) return '';
    return `<div class="note ${plan.adjust.ahead ? 'good' : 'warn'}"><p><b>Plan-Anpassung:</b> ${esc(plan.adjust.text)}</p>${plan.adjust.adherence ? `<p>${esc(plan.adjust.adherence)}</p>` : ''}</div>`;
  }

  function viewHome(p, plan, m) {
    const st = STATUS[plan.status];
    const s0 = FP.startMetric(p), tg = FP.targetMetric(p);
    const curV = p.goal === 'fat' || p.goal === 'muscle' ? plan.weight : plan.metricNow;
    const pct = Math.round(Math.min(1, Math.max(0, (curV - s0) / (tg - s0))) * 100);
    const ph = plan.phases.find((x) => plan.currentWeek >= x.from && plan.currentWeek <= x.to) || plan.phases[0];
    return `<section class="card hero">
        <div class="eyebrow">Dein Ziel · ${GOALS[p.goal]}</div>
        <h1>${goalLine(p)}</h1>
        <div class="hero-meta"><span class="badge ${st[1]}">${st[0]}</span><span>bis ${plan.endDate} · Woche ${plan.currentWeek} von ${p.weeks}</span></div>
        <div class="progress" title="${pct} % geschafft"><i style="width:${pct}%"></i></div>
        <p>${esc(plan.verdict)}</p>
      </section>
      ${adjustBox(plan)}
      <section class="tiles">
        <div class="tile"><span>Kalorien / Tag</span><b>${nf(plan.kcal)}<em>kcal</em></b><small>Verbrauch ca. ${nf(plan.tdee)}</small></div>
        <div class="tile"><span>Protein / Tag</span><b>${nf(plan.protein)}<em>g</em></b><small>${nf(plan.carbs)} g KH · ${nf(plan.fat)} g Fett</small></div>
        <div class="tile"><span>Training</span><b>${p.days}×<em>${p.minutes} min</em></b><small>${esc(plan.training.split)}</small></div>
        <div class="tile"><span>Ziel diese Woche</span><b>${m.fmt(plan.weekTarget)}</b><small>Phase: ${esc(ph.name)}</small></div>
      </section>
      <section class="card"><h2>Verlauf</h2>${chart(p, plan)}</section>
      <section class="card"><h2>Deine Phasen</h2>
        ${plan.phases.map((x) => `<div class="phase ${x === ph ? 'now' : ''}"><span>Woche ${x.from}${x.to > x.from ? '–' + x.to : ''}</span><div><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p></div></div>`).join('')}
      </section>
      <div class="row"><button class="btn" data-act="tab" data-tab="track">Fortschritt eintragen</button><button class="btn ghost" data-act="tab" data-tab="train">Zum Trainingsplan</button></div>`;
  }

  function viewTrain(p, plan) {
    const tr = plan.training;
    return `<section class="card hero"><div class="eyebrow">Trainingsplan · ${EQUIP[p.equip]}</div><h1>${esc(tr.split)}</h1>
        <p style="margin-top:12px" class="muted">${p.days} Einheiten pro Woche à ${p.minutes} Minuten, abgestimmt auf „${GOALS[p.goal]}“ und dein Level (${EXP[p.exp]}).</p></section>
      <section class="days">${tr.days.map((d) => `<article class="day">
          <header class="${d.type}"><b>${d.day}</b><h3>${esc(d.title)}</h3></header>
          <ul>${d.items.map((i) => `<li><span>${esc(i.name)}</span><em>${i.sets ? `${i.sets} × ${esc(i.reps)} · ${esc(i.rest)} Pause` : esc(i.detail)}</em></li>`).join('')}</ul>
        </article>`).join('')}</section>
      <section class="card"><h2>So steigerst du dich</h2><ul class="bullets">${tr.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>`;
  }

  const MEALS = [
    ['Frühstück', 0.25, 'Haferflocken mit Skyr und Beeren · Rührei auf Vollkornbrot · Magerquark mit Banane'],
    ['Mittagessen', 0.35, 'Hähnchen oder Tofu mit Reis und Gemüse · Nudeln mit Hackfleisch-Tomatensoße · Kartoffeln mit Lachs'],
    ['Abendessen', 0.3, 'Vollkornbrot mit Putenbrust und Hüttenkäse · Thunfisch-Wrap · Linsen-Curry'],
    ['Snack', 0.1, 'Proteinshake · Skyr · Obst und eine Handvoll Nüsse'],
  ];

  function mealCard(title, meal) {
    return `<div class="meal"><div class="row"><h3>${title}</h3><b>${nf(meal.k)} kcal · ${nf(meal.p)} g Protein</b></div>
      <small class="muted">${meal.items.map((i) => esc(i.n) + (i.src !== "McDonald's" ? ` (${esc(i.src)})` : '')).join(' + ')} + Wasser oder Zero-Getränk</small></div>`;
  }

  function viewFood(p, plan) {
    const scope = p.ffScope === 'all' ? 'all' : 'mcd';
    const full = p.diet === 'fastfood';
    const share = full ? 1 : 0.35;
    const key = [plan.kcal, plan.protein, scope, p.diet].join('|');
    if (ui.ffKey !== key) {
      let ff = FP.food.buildDay(plan.kcal * share, plan.protein * share, scope, full ? 3 : 1);
      if (ff) ff.shakes = 0;
      // Reicht das Protein mit Fast Food allein nicht, Platz für Shakes (ca. 110 kcal / 24 g) einplanen
      if (ff && full && ff.gapP > 15) {
        const n = Math.min(3, Math.ceil(ff.gapP / 30));
        const again = FP.food.buildDay(plan.kcal - n * 110, plan.protein - n * 24, scope, 3);
        if (again) { ff = again; ff.shakes = n; ff.tot = { k: ff.tot.k + n * 110, p: ff.tot.p + n * 24, c: ff.tot.c + n * 3, f: ff.tot.f + n }; ff.gapP = Math.max(0, Math.round(plan.protein - ff.tot.p)); }
      }
      ui.ff = ff; ui.ffKey = key;
    }
    const ff = ui.ff;
    const kp = plan.protein * 4, kc = plan.carbs * 4, kf = plan.fat * 9, tot = kp + kc + kf;
    const diffTxt = plan.kcal < plan.tdee - 30 ? `${nf(plan.tdee - plan.kcal)} kcal Defizit` : plan.kcal > plan.tdee + 30 ? `${nf(plan.kcal - plan.tdee)} kcal Überschuss` : 'Erhaltung';

    let ffHtml = '';
    if (ff) {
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
        ${full && ff.gapP > 15 ? `<div class="note warn" style="margin-top:14px"><p><b>Es fehlen noch ca. ${nf(ff.gapP)} g Protein.</b> Mehr ist mit dieser Auswahl bei deinen Kalorien nicht drin. Für den Muskelerhalt reicht das knapp – wähle bevorzugt die Gerichte oben aus der Protein-Tabelle.</p></div>` : ''}
        ${full ? '<div class="note" style="margin-top:10px"><p>Ehrlich gesagt: Dein Gewichtsziel erreichst du so. Es fehlen aber Ballaststoffe und Vitamine, und Salz ist reichlich dabei. Nimm täglich Salat, Apfeltüte oder Obst dazu und trink viel Wasser.</p></div>' : ''}
      </section>
      <section class="card"><h2>Beste Wahl: Protein pro Kalorie</h2><div class="scroll"><table>
        <tr><th>Gericht</th><th class="n">kcal</th><th class="n">Protein</th><th class="n">g / 100 kcal</th></tr>
        ${FP.food.ranking(scope).map((i) => `<tr><td>${esc(i.n)}${scope === 'all' ? ` <small>· ${esc(i.src)}</small>` : ''}</td><td class="n">${nf(i.k)}</td><td class="n">${nf(i.p)} g</td><td class="n">${nf(i.dens, 1)}</td></tr>`).join('')}
        </table></div>
        <p class="muted" style="margin:12px 0 0;font-size:.82rem">Circa-Werte pro Portion. Rezepturen ändern sich – im Zweifel gilt die Nährwerttabelle des Restaurants.</p>
      </section>`;
    }

    const normal = `<section class="card"><h2>${p.diet === 'mixed' ? 'Deine übrigen Mahlzeiten' : 'So verteilst du den Tag'}</h2>
        ${MEALS.map(([n, sh, ideas]) => `<div class="meal"><div class="row"><h3>${n}</h3><b>ca. ${nf(Math.round((plan.kcal * sh) / 10) * 10)} kcal · ${nf(plan.protein * sh)} g Protein</b></div><small class="muted">${ideas}</small></div>`).join('')}
      </section>`;

    return `<section class="card hero"><div class="eyebrow">Ernährung · ${DIET[p.diet]}</div><h1>${nf(plan.kcal)} kcal pro Tag</h1>
        <p style="margin:12px 0 14px" class="muted">Dein Verbrauch liegt bei etwa ${nf(plan.tdee)} kcal (Grundumsatz ${nf(plan.bmr)}) → ${diffTxt}.</p>
        <div class="macrobar"><i style="width:${(kp / tot) * 100}%"></i><i style="width:${(kc / tot) * 100}%"></i><i style="width:${(kf / tot) * 100}%"></i></div>
        <div class="legend"><span><i style="background:var(--accent)"></i>${nf(plan.protein)} g Protein</span><span><i style="background:#6fd3ff"></i>${nf(plan.carbs)} g Kohlenhydrate</span><span><i style="background:var(--warn)"></i>${nf(plan.fat)} g Fett</span><span>${nf(plan.water, 1)} l Wasser</span></div>
      </section>
      ${plan.adjust && plan.adjust.tdeeCorr ? adjustBox(plan) : ''}
      ${full ? ffHtml : p.diet === 'mixed' ? ffHtml + normal : normal + ffHtml}`;
  }

  function viewTrack(p, plan, m) {
    const byWeight = p.goal === 'fat' || p.goal === 'muscle';
    const metricField = byWeight ? '' : m.time
      ? txt('metric', `${m.label} (Testlauf)`, '', 'z. B. 30:45')
      : num('metric', m.label, '', m.unit, 'min="1" step="0.5"');
    const rows = plan.entries.slice().reverse();
    return `<section class="card"><h2>Check-in</h2>
        <form data-form="checkin" style="display:grid;gap:14px">
          <div class="grid2">
            <label class="field"><span>Datum</span><input type="date" name="date" value="${FP.today()}" min="${p.startDate}" max="${FP.today()}" required></label>
            ${num('weight', 'Gewicht', '', 'kg', 'min="35" max="250" step="0.1" required')}
          </div>
          <div class="grid2">${metricField}${num('sessions', 'Einheiten diese Woche', '', `von ${p.days}`, 'min="0" max="7" step="1"')}</div>
          ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
          <div class="row"><button class="btn">Speichern</button><small>Am besten 1× pro Woche, morgens nüchtern wiegen.</small></div>
        </form></section>
      ${adjustBox(plan)}
      <section class="card"><h2>Plan gegen Wirklichkeit</h2>${chart(p, plan)}</section>
      <section class="card"><h2>Deine Einträge</h2>
        ${rows.length ? `<div class="scroll"><table><tr><th>Datum</th><th class="n">Gewicht</th>${byWeight ? '' : `<th class="n">${esc(m.label.replace(' (max. Wdh.)', ''))}</th>`}<th class="n">Einheiten</th><th></th></tr>
          ${rows.map((e) => `<tr><td>${new Date(e.date + 'T00:00:00').toLocaleDateString('de-DE')}</td><td class="n">${nf(e.weight, 1)} kg</td>${byWeight ? '' : `<td class="n">${e.metric ? m.fmt(e.metric) : '–'}</td>`}<td class="n">${e.sessions == null ? '–' : e.sessions}</td><td class="n"><button class="link" data-act="dellog" data-date="${e.date}" aria-label="Eintrag löschen">löschen</button></td></tr>`).join('')}
          </table></div>` : '<p class="muted" style="margin:0">Noch keine Einträge. Mit deinem ersten Check-in beginnt der Plan, sich an dich anzupassen.</p>'}
      </section>`;
  }

  function viewMe(p) {
    const rows = [
      ['Ziel', `${GOALS[p.goal]} · ${goalLine(p)}`], ['Zeitraum', `${p.weeks} Wochen ab ${new Date(p.startDate + 'T00:00:00').toLocaleDateString('de-DE')}`],
      ['Körper', `${p.sex === 'm' ? 'Männlich' : 'Weiblich'}, ${p.age} Jahre, ${p.height} cm, Start ${nf(p.weight, 1)} kg`],
      ['Training', `${p.days}× pro Woche, ${p.minutes} min, ${EQUIP[p.equip]}`], ['Erfahrung', EXP[p.exp]], ['Ernährung', DIET[p.diet]],
    ];
    return `<section class="card"><h2>Deine Angaben</h2><ul class="list">${rows.map(([a, b]) => `<li><span>${a}</span><em>${esc(b)}</em></li>`).join('')}</ul>
        <div class="row" style="margin-top:18px"><button class="btn" data-act="edit">Angaben ändern</button><button class="btn danger" data-act="reset">Neuen Plan starten</button></div></section>
      <section class="card"><h2>Konto</h2>
        ${store.cloud ? `<p>Angemeldet als <b>${esc(store.user().email)}</b>. Dein Plan wird in deinem Konto gespeichert und ist auf jedem Gerät verfügbar.</p><button class="btn ghost" data-act="logout">Abmelden</button>`
          : '<p class="muted" style="margin:0">Lokal-Modus: Dein Plan liegt nur in diesem Browser. Sobald die Cloud-Anbindung eingerichtet ist, kannst du dich mit einem Konto anmelden.</p>'}
      </section>`;
  }

  function renderMain() {
    const p = state.profile, plan = FP.computePlan(p, state.log), m = FP.metric(p);
    const view = { home: viewHome, train: viewTrain, food: viewFood, track: viewTrack, me: viewMe }[ui.tab](p, plan, m);
    app.innerHTML = `${header()}
      <nav class="tabs" aria-label="Bereiche">${TABS.map(([k, l]) => `<button data-act="tab" data-tab="${k}" class="${ui.tab === k ? 'on' : ''}" ${ui.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}</button>`).join('')}</nav>
      <main class="wrap">${view}<p class="disclaimer">Zielwerk rechnet mit anerkannten Faustformeln und ersetzt keine ärztliche oder ernährungsmedizinische Beratung.</p></main>`;
  }

  /* ---------- Ereignisse ---------- */
  app.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    ui.err = '';
    if (act === 'tab') { ui.tab = el.dataset.tab; render(); window.scrollTo(0, 0); }
    else if (act === 'back') { readStep(); ui.step--; render(); }
    else if (act === 'cancel') { ui.editing = false; ui.draft = null; ui.step = 0; render(); }
    else if (act === 'authmode') { ui.authMode = ui.authMode === 'login' ? 'register' : 'login'; ui.authMsg = ''; render(); }
    else if (act === 'reroll') { ui.ffKey = ''; render(); }
    else if (act === 'edit') { ui.editing = true; ui.draft = null; ui.step = 0; render(); window.scrollTo(0, 0); }
    else if (act === 'reset') {
      if (!confirm('Neuen Plan starten? Dein bisheriger Plan und alle Einträge werden gelöscht.')) return;
      state = { profile: null, log: [] }; ui.draft = null; ui.step = 0; ui.tab = 'home';
      try { await store.clear(); } catch (e) { toast(e.message); }
      render();
    }
    else if (act === 'dellog') { state.log = state.log.filter((e) => e.date !== el.dataset.date); await persist(); render(); }
    else if (act === 'logout') { await store.signOut(); state = { profile: null, log: [] }; ui.tab = 'home'; render(); }
  });

  app.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.type === 'range') t.parentElement.querySelector('output').textContent = t.name === 'weeks' ? `${t.value} Wochen` : t.value;
  });
  app.addEventListener('change', (ev) => {
    if (['goal', 'lift', 'diet'].includes(ev.target.name) && ui.draft) { readStep(); ui.err = ''; render(); }
  });

  app.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.target, kind = form.dataset.form;
    ui.err = '';

    if (kind === 'wizard') {
      readStep();
      ui.err = validate(ui.step);
      if (ui.err) return render();
      if (ui.step < 3) { ui.step++; render(); window.scrollTo(0, 0); return; }
      const keepStart = ui.editing && state.profile;
      state.profile = Object.assign({}, ui.draft, { startDate: keepStart ? state.profile.startDate : FP.today() });
      if (!keepStart) state.log = [];
      ui.editing = false; ui.draft = null; ui.step = 0; ui.tab = 'home'; ui.ffKey = '';
      await persist();
      render(); window.scrollTo(0, 0);
    }

    else if (kind === 'checkin') {
      const fd = new FormData(form), p = state.profile, m = FP.metric(p);
      const e = { date: fd.get('date'), weight: Number(String(fd.get('weight')).replace(',', '.')) };
      if (!e.date || e.date < p.startDate || e.date > FP.today()) ui.err = 'Bitte wähle ein Datum zwischen Planstart und heute.';
      else if (!(e.weight >= 35 && e.weight <= 250)) ui.err = 'Bitte gib dein Gewicht an.';
      if (!ui.err && fd.get('metric')) {
        e.metric = m.time ? FP.parseTime(fd.get('metric')) : Number(String(fd.get('metric')).replace(',', '.'));
        if (!(e.metric > 0)) ui.err = m.time ? 'Bitte gib die Zeit als mm:ss an.' : 'Bitte gib einen gültigen Wert an.';
      }
      if (!ui.err && fd.get('sessions') !== '' && fd.get('sessions') != null) e.sessions = Math.max(0, Math.min(7, Math.round(Number(fd.get('sessions')))));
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

  async function loadData() {
    const d = await store.load();
    state = { profile: (d && d.profile) || null, log: d && Array.isArray(d.log) ? d.log : [] };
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
