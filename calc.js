/* Rechenlogik: Energiebedarf, Machbarkeit, Meilensteine, Trainingsplan */
(function () {
  const FP = (window.FP = window.FP || {});

  const ACT = { sitzend: 1.2, leicht: 1.35, aktiv: 1.5, sehr: 1.7 };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const roundTo = (v, s) => Math.round(v / s) * s;
  const nf = (v, d = 0) =>
    Number(v).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });

  FP.nf = nf;

  FP.LIFTS = {
    bench: { name: 'Bankdrücken', unit: 'kg' },
    squat: { name: 'Kniebeuge', unit: 'kg' },
    dead: { name: 'Kreuzheben', unit: 'kg' },
    ohp: { name: 'Schulterdrücken', unit: 'kg' },
    pushups: { name: 'Liegestütze (max. Wdh.)', unit: 'Wdh.', reps: true },
    pullups: { name: 'Klimmzüge (max. Wdh.)', unit: 'Wdh.', reps: true },
  };

  /* ---------- Zeit-Helfer (Minuten als Dezimalzahl <-> mm:ss) ---------- */
  FP.fmtTime = function (min) {
    let s = Math.round(min * 60);
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    const sec = String(s - m * 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };
  FP.parseTime = function (str) {
    const parts = String(str || '').trim().replace(',', '.').split(':').map(Number);
    if (!parts.length || parts.some((x) => !isFinite(x) || x < 0)) return NaN;
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return parts[0] + parts[1] / 60;
    if (parts.length === 3) return parts[0] * 60 + parts[1] + parts[2] / 60;
    return NaN;
  };

  /* ---------- Beschreibung der Zielgröße ---------- */
  FP.metric = function (p) {
    if (p.goal === 'strength') {
      const l = FP.LIFTS[p.lift] || FP.LIFTS.bench;
      return {
        label: l.name, unit: l.unit, lowerBetter: false, time: false,
        fmt: (v) => `${nf(v, l.reps ? 0 : 1)} ${l.unit}`,
      };
    }
    if (p.goal === 'endurance') {
      return {
        label: `${nf(p.runDist, p.runDist % 1 ? 1 : 0)} km Laufzeit`, unit: 'min', lowerBetter: true, time: true,
        fmt: (v) => FP.fmtTime(v),
      };
    }
    return {
      label: 'Gewicht', unit: 'kg', lowerBetter: p.goal === 'fat' || (p.targetWeight > 0 && p.targetWeight < p.weight), time: false,
      fmt: (v) => `${nf(v, 1)} kg`,
    };
  };

  FP.startMetric = (p) =>
    p.goal === 'strength' ? p.liftNow : p.goal === 'endurance' ? p.runNow : p.weight;
  FP.targetMetric = (p) =>
    p.goal === 'strength' ? p.liftTarget : p.goal === 'endurance' ? p.runTarget : p.targetWeight > 0 ? p.targetWeight : p.weight;

  /* ---------- Mehrere Ziele ---------- */
  FP.goalsOf = (p) => (Array.isArray(p.goals) && p.goals.length ? p.goals : [p.goal || 'fat']);
  // Hauptziel bestimmt Verlaufskurve und Fortschrittsanzeige
  FP.primaryGoal = function (gs, p) {
    if (gs.includes('fat')) return 'fat';
    if (gs.includes('muscle') && p.targetWeight > 0 && Math.abs(p.targetWeight - p.weight) >= 0.5) return 'muscle';
    return gs.includes('strength') ? 'strength' : gs.includes('endurance') ? 'endurance' : 'muscle';
  };

  /* ---------- Kernrechnung ---------- */
  function solve(p, o) {
    const weight = o.weight;
    const weeks = Math.max(1, o.weeks);
    const wkTxt = `${o.adapted ? 'den verbleibenden ' : ''}${nf(Math.ceil(weeks))} Wochen`;

    const bmr = 10 * weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    const gs = FP.goalsOf(p);
    const met = gs.includes('endurance') ? (gs.length > 1 ? 6.5 : 8.5) : 4.5;
    // Muskelaufbau: Gewicht darf steigen (bulk), gleich bleiben (hold) oder sinken (cut)
    const mMode = p.goal !== 'muscle' ? '' : !(p.targetWeight > 0) || Math.abs(p.targetWeight - p.weight) < 0.5 ? 'hold' : p.targetWeight < p.weight ? 'cut' : 'bulk';
    const gentle = mMode === 'cut' || (p.goal === 'fat' && gs.includes('muscle'));
    const trainKcal = (p.days * (met - 1) * weight * (p.minutes / 60)) / 7;
    const cu = p.custom || {};
    const actF = cu.act >= 1 && cu.act <= 2.5 ? Number(cu.act) : ACT[p.activity]; // eigener Aktivitätsfaktor geht vor
    const tdee = bmr * actF + trainKcal + (o.tdeeCorr || 0);
    // Untergrenze: nie unter ca. 80 % des Grundumsatzes – bei hohem Gewicht liegt sie dadurch deutlich höher
    const floor = Math.max(p.sex === 'm' ? 1500 : 1200, roundTo(bmr * 0.8, 10));

    let kcal = tdee, status = 'ok', verdict = '', rate = 0, rateSigned = 0, ownPace = false;
    let reachable, weeksNeeded = Math.ceil(weeks), value;
    const now = o.metricNow;

    if (p.goal === 'fat' || mMode === 'cut') {
      const diff = weight - p.targetWeight;
      if (diff <= 0.05) {
        status = 'done';
        verdict = 'Zielgewicht erreicht – der Plan steht jetzt auf Erhaltung.';
        reachable = weight; value = () => weight;
      } else {
        const req = diff / weeks;
        const comfy = (gentle ? 0.005 : 0.0075) * weight;
        // Defizit höchstens 30 % des Verbrauchs und nie unter die Untergrenze
        const hardMax = Math.min((gentle ? 0.0075 : 0.01) * weight, (Math.max(0, Math.min(tdee * 0.3, tdee - floor)) * 7) / 7700);
        rate = Math.min(req, hardMax);
        status = req <= Math.min(comfy, hardMax) ? 'ok' : req <= hardMax ? 'ambitious' : 'unrealistic';
        kcal = tdee - (rate * 7700) / 7;
        reachable = weight - rate * weeks;
        weeksNeeded = rate > 0 ? Math.ceil(diff / rate) : 999;
        rateSigned = -rate;
        value = (w) => weight - rate * w;
        if (status === 'ok') verdict = `Passt: ${nf(rate, 2)} kg pro Woche sind gut machbar, ohne dass Kraft und Muskeln leiden.`;
        else if (status === 'ambitious') verdict = `Machbar, aber fordernd: ${nf(rate, 2)} kg pro Woche liegen am oberen Rand dessen, was ohne Muskelverlust sinnvoll ist.`;
        else verdict = `In ${wkTxt} sind gesund etwa ${nf(reachable, 1)} kg erreichbar (max. ${nf(rate, 2)} kg pro Woche). Für ${nf(p.targetWeight, 1)} kg brauchst du rund ${nf(weeksNeeded)} Wochen. Der Plan fährt das maximal sichere Tempo.`;
        // eigenes Abnehmtempo: ersetzt die berechnete Rate, nur die absolute Untergrenze bleibt
        if (cu.pace > 0) {
          const minK = p.sex === 'm' ? 1500 : 1200;
          const want = Math.min(Number(cu.pace), 2);
          rate = Math.min(want, (Math.max(0, tdee - minK) * 7) / 7700);
          kcal = tdee - (rate * 7700) / 7;
          reachable = Math.max(p.targetWeight, weight - rate * weeks);
          weeksNeeded = rate > 0 ? Math.ceil(diff / rate) : 999;
          rateSigned = -rate;
          const r0 = rate, tw = p.targetWeight;
          value = (w) => Math.max(tw, weight - r0 * w);
          status = rate > hardMax + 0.01 ? 'ambitious' : weeksNeeded > Math.ceil(weeks) ? 'unrealistic' : 'ok';
          verdict = `Eigenes Tempo: ${nf(rate, 2)} kg pro Woche${rate < want - 0.01 ? ` (mehr geht nicht, ohne unter ${nf(minK)} kcal zu fallen)` : ''}. Damit erreichst du ${nf(tw, 1)} kg in rund ${nf(weeksNeeded)} Wochen.` +
            (rate > hardMax + 0.01 ? ` Das ist schneller als die empfohlene Obergrenze von ${nf(hardMax, 2)} kg pro Woche – das Risiko für Muskelverlust, Müdigkeit und Heißhunger steigt.` : '');
          ownPace = true;
        }
      }
    } else if (mMode === 'hold') {
      reachable = weight; value = () => p.weight;
      verdict = 'Muskelaufbau bei gleichem Gewicht: Du isst auf Erhaltung mit viel Protein, baust Muskeln auf und verlierst dabei langsam Fett. Das klappt am besten bei Einsteigern, nach Trainingspausen und mit etwas Fettreserve. Die Waage bleibt etwa gleich – deinen Fortschritt siehst du an Kraftwerten, Umfängen und im Spiegel.';
    } else if (p.goal === 'muscle') {
      const diff = p.targetWeight - weight;
      if (diff <= 0.05) {
        status = 'done';
        verdict = 'Zielgewicht erreicht – der Plan steht jetzt auf Erhaltung.';
        reachable = weight; value = () => weight;
      } else {
        const req = diff / weeks;
        const leanPct = { a: 1.0, f: 0.5, e: 0.25 }[p.exp] * (p.sex === 'w' ? 0.6 : 1);
        const lean = (weight * leanPct) / 100 / 4.33;
        const max = lean * 1.6;
        rate = Math.min(req, max);
        status = req <= lean * 1.1 ? 'ok' : req <= max ? 'ambitious' : 'unrealistic';
        kcal = tdee + clamp((rate * 7700) / 7, 150, 500);
        reachable = weight + rate * weeks;
        weeksNeeded = Math.ceil(diff / rate);
        rateSigned = rate;
        value = (w) => weight + rate * w;
        if (status === 'ok') verdict = `Passt: ${nf(rate, 2)} kg pro Woche entsprechen einem sauberen Aufbau mit wenig Fettzunahme.`;
        else if (status === 'ambitious') verdict = `Machbar, aber ein Teil der Zunahme wird Fett und Wasser sein: ${nf(rate, 2)} kg pro Woche liegen über dem reinen Muskelzuwachs für dein Trainingslevel.`;
        else verdict = `In ${wkTxt} sind sinnvoll etwa ${nf(reachable, 1)} kg erreichbar (max. ${nf(rate, 2)} kg pro Woche). Schneller zunehmen hieße vor allem Fett. Für ${nf(p.targetWeight, 1)} kg brauchst du rund ${nf(weeksNeeded)} Wochen.`;
      }
    } else if (p.goal === 'strength') {
      const m = FP.metric(p);
      const target = p.liftTarget;
      if (now >= target) {
        status = 'done';
        verdict = 'Kraftziel erreicht – stark! Setz dir im Profil ein neues Ziel.';
        reachable = now; value = () => now;
      } else {
        const base = { a: 0.012, f: 0.005, e: 0.002 }[p.exp] * (FP.LIFTS[p.lift].reps ? 2 : 1);
        const req = Math.pow(target / now, 1 / weeks) - 1;
        const r = Math.min(req, base * 1.5);
        status = req <= base ? 'ok' : req <= base * 1.5 ? 'ambitious' : 'unrealistic';
        reachable = now * Math.pow(1 + r, weeks);
        weeksNeeded = Math.ceil(Math.log(target / now) / Math.log(1 + r));
        value = (w) => now * Math.pow(1 + r, w);
        rate = r;
        if (status === 'ok') verdict = `Passt: rund ${nf(r * 100, 1)} % Steigerung pro Woche sind für dein Level realistisch.`;
        else if (status === 'ambitious') verdict = `Machbar, wenn Schlaf, Ernährung und Technik stimmen: ${nf(r * 100, 1)} % pro Woche sind sportlich.`;
        else verdict = `In ${wkTxt} sind realistisch etwa ${m.fmt(reachable)} drin. Für ${m.fmt(target)} brauchst du rund ${nf(weeksNeeded)} Wochen.`;
      }
      kcal = tdee + 100;
    } else {
      const target = p.runTarget;
      if (now <= target) {
        status = 'done';
        verdict = 'Zielzeit erreicht – stark! Setz dir im Profil ein neues Ziel.';
        reachable = now; value = () => now;
      } else {
        const base = { a: 0.01, f: 0.005, e: 0.0025 }[p.exp];
        const req = 1 - Math.pow(target / now, 1 / weeks);
        const r = Math.min(req, base * 1.5);
        status = req <= base ? 'ok' : req <= base * 1.5 ? 'ambitious' : 'unrealistic';
        reachable = now * Math.pow(1 - r, weeks);
        weeksNeeded = Math.ceil(Math.log(target / now) / Math.log(1 - r));
        value = (w) => now * Math.pow(1 - r, w);
        rate = r;
        if (status === 'ok') verdict = `Passt: rund ${nf(r * 100, 1)} % schneller pro Woche sind für dein Level realistisch.`;
        else if (status === 'ambitious') verdict = `Machbar, aber fordernd: ${nf(r * 100, 1)} % pro Woche verlangen konsequentes Training und gute Erholung.`;
        else verdict = `In ${wkTxt} ist realistisch etwa ${FP.fmtTime(reachable)} drin. Für ${FP.fmtTime(target)} brauchst du rund ${nf(weeksNeeded)} Wochen.`;
      }
    }

    if (gentle && status !== 'done') verdict += ' Weil du dabei Muskeln aufbauen willst, bleibt das Defizit moderat: viel Protein, schwer trainieren, nicht hungern.';
    kcal = Math.max(ownPace ? (p.sex === 'm' ? 1500 : 1200) : floor, roundTo(kcal, 10));
    if (has(p, 'pregnant') && kcal < tdee) {
      kcal = roundTo(tdee, 10);
      verdict += ' In der Schwangerschaft rechnet der Plan ohne Kaloriendefizit.';
    }

    // Magen-OP: Essmenge richtet sich nach der Phase, nicht nach der Defizit-Formel
    let bar = null;
    if (p.bariatric === 'yes') {
      const mo = Number(p.barMonths) || 0;
      const ph = mo < 1 ? [600, 800, '100–150 ml', 'Flüssig bis püriert', 6]
        : mo < 3 ? [800, 1000, 'ca. 150 ml', 'Püriert bis weich', 6]
        : mo < 6 ? [1000, 1200, '150–200 ml', 'Weiche bis normale Kost', 5]
        : mo < 12 ? [1200, 1500, '200–250 ml', 'Normale Kost in kleinen Portionen', 5] : null;
      kcal = ph ? (ph[0] + ph[1]) / 2 : Math.max(1200, kcal);
      bar = { months: mo, range: ph ? [ph[0], ph[1]] : null, portion: ph ? ph[2] : '250–300 ml', phase: ph ? ph[3] : 'Langzeitphase: normale Kost, kleine Portionen', meals: ph ? ph[4] : 4 };
      // eigene Vorgaben vom Behandlungsteam gehen vor
      if (p.barKcal > 0) { kcal = roundTo(p.barKcal, 10); bar.range = null; bar.own = true; }
      if (p.barPortion > 0) { bar.portion = `${nf(p.barPortion)} ml`; bar.own = true; }
      if (p.barMeals > 0) { bar.meals = Math.round(p.barMeals); bar.own = true; }
      if (ph && status !== 'done') {
        if (p.goal === 'fat') {
          status = 'ok';
          verdict = 'Nach einer Magen-OP gibt dein Behandlungsteam das Abnehmtempo vor – es liegt anfangs meist über den sonst üblichen Grenzen. Der Plan richtet Essmenge und Protein nach deiner Phase aus; die Linie im Verlauf ist nur eine grobe Orientierung.';
        } else verdict += ' Nach der Magen-OP richtet sich die Essmenge nach deiner Phase.';
      }
    }

    // Makros
    const bmi = weight / Math.pow(p.height / 100, 2);
    const refW = bmi > 30 ? 27 * Math.pow(p.height / 100, 2) : weight;
    const pPerKg = { fat: 2.0, muscle: 2.0, strength: 1.8, endurance: 1.6 }[p.goal];
    let protein = Math.round(refW * pPerKg);
    let fat = Math.round(Math.max(refW * 0.9, (kcal * 0.2) / 9));
    let carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
    if (bar) {
      protein = p.barProtein > 0 ? Math.round(p.barProtein) : clamp(Math.round(1.2 * 25 * Math.pow(p.height / 100, 2)), 60, 110);
      if (p.barProtein > 0) bar.own = true;
      fat = Math.round((kcal * 0.3) / 9);
      carbs = Math.max(30, Math.round((kcal - protein * 4 - fat * 9) / 4));
    }

    return {
      bar,
      bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs,
      water: bar ? 2 : Math.min(3.5, Math.round((weight * 35) / 100) / 10),
      status, verdict, rate, rateSigned, reachable, weeksNeeded, value, weeks, weight, metricNow: now, bmi,
    };
  }

  /* ---------- Übungen ---------- */
  const EX = {
    squat: { gym: 'Kniebeuge (Langhantel)', home: 'Goblet Squat', bw: 'Kniebeuge (langsam, 3 s runter)', c: 1 },
    hinge: { gym: 'Kreuzheben', home: 'Rumänisches Kreuzheben (Kurzhanteln)', bw: 'Einbeiniges Hüftheben', c: 1 },
    hpush: { gym: 'Bankdrücken', home: 'Kurzhantel-Bankdrücken / Floor Press', bw: 'Liegestütze', c: 1 },
    ipush: { gym: 'Schrägbankdrücken (Kurzhanteln)', home: 'Schrägbankdrücken / Floor Press eng', bw: 'Liegestütze, Füße erhöht', c: 1 },
    vpush: { gym: 'Schulterdrücken', home: 'Schulterdrücken (Kurzhanteln)', bw: 'Pike Push-ups', c: 1 },
    hpull: { gym: 'Langhantelrudern', home: 'Einarmiges Kurzhantelrudern', bw: 'Inverted Rows (Tisch / Stange)', c: 1 },
    vpull: { gym: 'Latzug oder Klimmzüge', home: 'Klimmzüge oder Kurzhantel-Überzüge', bw: 'Klimmzüge (oder Negative)', c: 1 },
    lunge: { gym: 'Bulgarian Split Squat', home: 'Ausfallschritte (Kurzhanteln)', bw: 'Ausfallschritte', c: 1 },
    legpress: { gym: 'Beinpresse', home: 'Step-ups (Kurzhanteln)', bw: 'Step-ups auf Stuhl' },
    hamcurl: { gym: 'Beinbeuger (Maschine)', home: 'Hip Thrust (Kurzhantel)', bw: 'Glute Bridge / Nordic Curl' },
    lateral: { gym: 'Seitheben', home: 'Seitheben (Kurzhanteln)', bw: 'Y-Raises in Bauchlage' },
    biceps: { gym: 'Bizepscurls (SZ-Stange)', home: 'Bizepscurls (Kurzhanteln)', bw: 'Chin-ups eng / Handtuch-Curls' },
    triceps: { gym: 'Trizepsdrücken am Kabel', home: 'Trizeps-Überkopfstrecken', bw: 'Enge Liegestütze / Stuhl-Dips' },
    chestfly: { gym: 'Butterfly / Kabel-Flys', home: 'Kurzhantel-Flys', bw: 'Breite Liegestütze' },
    facepull: { gym: 'Face Pulls', home: 'Reverse Flys (Kurzhanteln)', bw: 'Reverse Snow Angels' },
    calves: { gym: 'Wadenheben', home: 'Wadenheben einbeinig', bw: 'Wadenheben einbeinig' },
    core: { gym: 'Hängendes Beinheben / Cable Crunch', home: 'Plank + Beinheben', bw: 'Plank + Beinheben' },
  };

  /* Übungsvarianten je Bewegung: [Name, benötigte Geräte, belastet (knee/back/shoulder)] – erste passende gewinnt */
  const OPT = {
    squat: [['Kniebeuge (Langhantel)', ['bb', 'rack'], ['knee', 'back']], ['Goblet Squat (Kurzhantel)', ['db'], ['knee']], ['Goblet Squat (Kettlebell)', ['kb'], ['knee']], ['Beinpresse (schmerzfreier Bereich)', ['machine'], []], ['Kniebeuge (langsam, 3 s runter)', [], ['knee']], ['Box-Kniebeuge auf Stuhl (schmerzfrei)', [], []]],
    hinge: [['Kreuzheben', ['bb'], ['back']], ['Rumänisches Kreuzheben (Kurzhanteln)', ['db'], ['back']], ['Kettlebell Swing', ['kb'], ['back']], ['Hip Thrust (Maschine oder Langhantel)', ['machine'], []], ['Hüftheben mit Band', ['band'], []], ['Einbeiniges Hüftheben', [], []]],
    hpush: [['Bankdrücken', ['bb', 'bench', 'rack'], ['shoulder']], ['Kurzhantel-Bankdrücken', ['db', 'bench'], []], ['Floor Press (Kurzhanteln)', ['db'], []], ['Liegestütze mit Band', ['band'], []], ['Liegestütze', [], []]],
    ipush: [['Schrägbankdrücken (Kurzhanteln)', ['db', 'bench'], []], ['Floor Press eng (Kurzhanteln)', ['db'], []], ['Kettlebell Floor Press', ['kb'], []], ['Liegestütze, Füße erhöht', [], ['shoulder']], ['Liegestütze eng', [], []]],
    vpush: [['Schulterdrücken (Langhantel)', ['bb', 'rack'], ['shoulder', 'back']], ['Schulterdrücken (Kurzhanteln)', ['db'], ['shoulder']], ['Kettlebell-Drücken', ['kb'], ['shoulder']], ['Seitheben am Kabel', ['cable'], []], ['Schulterdrücken mit Band', ['band'], ['shoulder']], ['Pike Push-ups', [], ['shoulder']], ['Seitheben mit Band', ['band'], []], ['Wand-Slides / Y-Raises', [], []]],
    hpull: [['Langhantelrudern', ['bb'], ['back']], ['Rudern am Kabel (sitzend)', ['cable'], []], ['Einarmiges Kurzhantelrudern', ['db'], []], ['Kettlebell-Rudern', ['kb'], []], ['Rudern mit Band', ['band'], []], ['Inverted Rows (Tisch / Stange)', [], []]],
    vpull: [['Latzug', ['machine'], []], ['Klimmzüge (oder Negative)', ['bar'], []], ['Latzug mit Band', ['band'], []], ['Kurzhantel-Überzüge', ['db'], ['shoulder']], ['Handtuch-Rudern am Türrahmen', [], []]],
    lunge: [['Bulgarian Split Squat', ['db', 'bench'], ['knee']], ['Ausfallschritte (Kurzhanteln)', ['db'], ['knee']], ['Ausfallschritte (Kettlebell)', ['kb'], ['knee']], ['Ausfallschritte', [], ['knee']], ['Glute Bridge einbeinig', [], []]],
    legpress: [['Beinpresse', ['machine'], []], ['Step-ups (Kurzhanteln)', ['db'], ['knee']], ['Step-ups auf Stuhl', [], ['knee']], ['Wandsitzen (schmerzfreier Winkel)', [], []]],
    hamcurl: [['Beinbeuger (Maschine)', ['machine'], []], ['Hip Thrust (Kurzhantel)', ['db'], []], ['Beinbeuger mit Band', ['band'], []], ['Glute Bridge / Nordic Curl', [], []]],
    lateral: [['Seitheben (Kurzhanteln)', ['db'], []], ['Seitheben mit Band', ['band'], []], ['Y-Raises in Bauchlage', [], []]],
    biceps: [['Bizepscurls (Langhantel)', ['bb'], []], ['Bizepscurls (Kurzhanteln)', ['db'], []], ['Bizepscurls mit Band', ['band'], []], ['Chin-ups eng', ['bar'], []], ['Handtuch-Curls (isometrisch)', [], []]],
    triceps: [['Trizepsdrücken am Kabel', ['cable'], []], ['Trizeps-Überkopfstrecken (Kurzhantel)', ['db'], []], ['Trizepsdrücken mit Band', ['band'], []], ['Enge Liegestütze / Stuhl-Dips', [], []]],
    chestfly: [['Butterfly / Kabel-Flys', ['cable'], []], ['Kurzhantel-Flys', ['db', 'bench'], []], ['Flys mit Band', ['band'], []], ['Breite Liegestütze', [], []]],
    facepull: [['Face Pulls', ['cable'], []], ['Face Pulls mit Band', ['band'], []], ['Reverse Flys (Kurzhanteln)', ['db'], []], ['Reverse Snow Angels', [], []]],
    calves: [['Wadenheben (Maschine)', ['machine'], []], ['Wadenheben einbeinig', [], []]],
    core: [['Hängendes Beinheben', ['bar'], ['back', 'shoulder']], ['Plank + Beinheben', [], ['back']], ['Dead Bug + Seitstütz', [], []]],
  };
  const GYM = ['db', 'bb', 'rack', 'bench', 'bar', 'band', 'kb', 'machine', 'cable'];
  const has = (p, c) => Array.isArray(p.cond) && p.cond.includes(c);
  FP.gearOf = (p) => (p.equip === 'gym' ? GYM : p.equip === 'home' ? (Array.isArray(p.gear) ? p.gear : ['db']) : []);

  function pick(p, slot) {
    const gear = FP.gearOf(p);
    const usable = OPT[slot].filter((o) => o[1].every((g) => gear.includes(g)));
    const gentle = usable.find((o) => !o[2].some((c) => has(p, c)));
    return (gentle || usable[0] || OPT[slot][OPT[slot].length - 1])[0];
  }

  /* ---------- Fasten ---------- */
  FP.fastAllowed = (p) => p.bariatric !== 'yes' && !has(p, 'pregnant') && p.age >= 18;
  FP.fasting = function (p) {
    if (!p.fast || p.fast === 'off' || !FP.fastAllowed(p)) return null;
    const eatH = Number(p.fast.split(':')[1]);
    const [h, m] = String(p.fastStart || '12:00').split(':').map(Number);
    const s = (h || 0) * 60 + (m || 0), e = (s + eatH * 60) % 1440;
    const f = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
    return { label: p.fast, eatH, startMin: s, endMin: e, start: f(s), end: f(e) };
  };
  FP.fastState = function (p, now) {
    const fa = FP.fasting(p);
    if (!fa) return null;
    const cur = now.getHours() * 60 + now.getMinutes();
    const since = (cur - fa.startMin + 1440) % 1440;
    const eatLen = fa.eatH * 60, fastLen = 1440 - eatLen;
    const eating = since < eatLen;
    const left = eating ? eatLen - since : 1440 - since;
    const pct = eating ? since / eatLen : (since - eatLen) / fastLen;
    return { ...fa, eating, left, pct, leftTxt: `${Math.floor(left / 60)} h ${String(left % 60).padStart(2, '0')} min` };
  };

  /* ---------- Gesundheitshinweise ---------- */
  function healthNotes(p, cur) {
    const n = [];
    if (cur.bar) {
      n.push(['Nach Magen-OP', cur.bar.months < 2
        ? 'In den ersten Wochen nur Gehen und leichte Bewegung. Krafttraining erst nach Freigabe deines Behandlungsteams (meist nach 6–8 Wochen), dann leicht einsteigen.'
        : 'Krafttraining ist jetzt besonders wichtig, damit du Fett statt Muskeln verlierst. Langsam steigern und bei Schwindel sofort pausieren.']);
    }
    if (has(p, 'knee')) n.push(['Knie', 'Tiefe Kniebeugen, Ausfallschritte und Sprünge wurden durch kniefreundliche Übungen ersetzt. Nur im schmerzfreien Bereich arbeiten.' + (FP.goalsOf(p).includes('endurance') ? ' Läufe kannst du 1:1 durch Rad, Crosstrainer oder Schwimmen ersetzen.' : '')]);
    if (has(p, 'back')) n.push(['Rücken', 'Schweres Kreuzheben und vorgebeugtes Rudern wurden ersetzt. Rumpf anspannen, neutrale Wirbelsäule, kein Training in den Schmerz.']);
    if (has(p, 'shoulder')) n.push(['Schulter', 'Überkopfdrücken und Langhantel-Bankdrücken wurden ersetzt. Ellbogen beim Drücken etwa 45° am Körper, Bewegungsumfang schmerzfrei halten.']);
    if (has(p, 'bp')) n.push(['Bluthochdruck / Herz', 'Keine Maximalversuche und keine Pressatmung – gleichmäßig weiteratmen, mindestens 8 Wiederholungen pro Satz. Bitte Training vorab ärztlich freigeben lassen.']);
    if (has(p, 'diabetes')) n.push(['Diabetes', 'Blutzucker vor und nach dem Training prüfen, schnelle Kohlenhydrate dabeihaben. Kaloriendefizit, Fasten und Medikamente bitte mit deiner Praxis abstimmen.']);
    if (has(p, 'pregnant')) n.push(['Schwangerschaft', 'Der Plan rechnet ohne Kaloriendefizit. Moderat trainieren (du kannst dich noch unterhalten), keine Bauchlage und keine Übungen mit Sturzrisiko – in Absprache mit Ärztin oder Hebamme.']);
    if (p.healthNote) n.push(['Deine Notiz', `„${p.healthNote}“ – das kann der Plan nicht automatisch berücksichtigen. Lass betroffene Übungen aus oder tausche sie im Plan-Editor.`]);
    return n;
  }

  const TPL = {
    fullA: ['Ganzkörper A', ['squat', 'hpush', 'hpull', 'hamcurl', 'vpush', 'core', 'biceps', 'triceps']],
    fullB: ['Ganzkörper B', ['hinge', 'vpush', 'vpull', 'lunge', 'ipush', 'core', 'lateral', 'facepull']],
    fullC: ['Ganzkörper C', ['legpress', 'hpush', 'vpull', 'hamcurl', 'lateral', 'core', 'triceps', 'biceps']],
    upA: ['Oberkörper A', ['hpush', 'hpull', 'vpush', 'vpull', 'lateral', 'triceps', 'biceps', 'facepull']],
    upB: ['Oberkörper B', ['vpush', 'vpull', 'ipush', 'hpull', 'facepull', 'biceps', 'triceps', 'lateral']],
    loA: ['Unterkörper A', ['squat', 'hinge', 'lunge', 'hamcurl', 'calves', 'core', 'legpress']],
    loB: ['Unterkörper B', ['hinge', 'legpress', 'lunge', 'hamcurl', 'calves', 'core', 'squat']],
    push: ['Push (Brust, Schulter, Trizeps)', ['hpush', 'vpush', 'ipush', 'lateral', 'triceps', 'chestfly']],
    pull: ['Pull (Rücken, Bizeps)', ['vpull', 'hpull', 'facepull', 'biceps', 'hinge', 'core']],
    legs: ['Beine', ['squat', 'hinge', 'lunge', 'hamcurl', 'calves', 'core', 'legpress']],
  };

  const SPLITS = {
    2: ['Ganzkörper 2×', ['fullA', 'fullB']],
    3: ['Ganzkörper 3×', ['fullA', 'fullB', 'fullC']],
    4: ['Oberkörper / Unterkörper', ['upA', 'loA', 'upB', 'loB']],
    5: ['Push / Pull / Beine + Ober / Unter', ['push', 'pull', 'legs', 'upB', 'loB']],
    6: ['Push / Pull / Beine 2×', ['push', 'pull', 'legs', 'push', 'pull', 'legs']],
  };
  const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const DAYMAP = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };

  function scheme(p, compound, goalOverride) {
    const gs = FP.goalsOf(p), e = p.exp;
    const order = compound ? ['strength', 'muscle', 'fat', 'endurance'] : ['muscle', 'strength', 'fat', 'endurance'];
    const g = goalOverride || order.find((x) => gs.includes(x));
    let s;
    if (g === 'strength') s = compound ? [{ a: 3, f: 4, e: 5 }[e], '3–5', '3 min'] : [3, '8–10', '90 s'];
    else if (g === 'muscle') s = compound ? [{ a: 3, f: 4, e: 4 }[e], '6–10', '2 min'] : [{ a: 3, f: 3, e: 4 }[e], '10–15', '75 s'];
    else if (g === 'fat') s = compound ? [{ a: 3, f: 4, e: 4 }[e], '8–12', '90 s'] : [3, '12–15', '60 s'];
    else s = [{ a: 2, f: 3, e: 3 }[e], '10–15', '60 s'];
    if ((has(p, 'bp') || has(p, 'pregnant')) && s[1] === '3–5') s[1] = '8–10';
    if (p.equip === 'bw' && compound) s[1] = 'bis 2 Wdh. vor Schluss';
    return { sets: s[0], reps: s[1], rest: s[2] };
  }

  function strengthDay(p, key, goalOverride) {
    const [title, slots] = TPL[key];
    const n = { 30: 4, 45: 5, 60: 6, 90: 8 }[p.minutes] || 6;
    return {
      title, type: 'kraft',
      items: slots.slice(0, n).map((sl) => ({ name: pick(p, sl), ...scheme(p, !!EX[sl].c, goalOverride) })),
    };
  }

  function runDay(p, kind, pace) {
    const pc = (f) => `${FP.fmtTime(pace * f)}/km`;
    const e = p.exp;
    if (kind === 'interval') {
      const rep = { a: '6 × 400 m', f: '6 × 800 m', e: '5 × 1000 m' }[e];
      return { title: 'Intervalle', type: 'lauf', items: [
        { name: '10 min locker einlaufen', detail: pc(1.3) },
        { name: rep, detail: `@ ${pc(0.95)} · 2 min Trabpause` },
        { name: '10 min auslaufen', detail: 'ganz locker' },
      ] };
    }
    if (kind === 'tempo') {
      return { title: 'Tempolauf', type: 'lauf', items: [
        { name: '10 min einlaufen', detail: pc(1.3) },
        { name: `${{ a: 15, f: 20, e: 30 }[e]} min zügig`, detail: `@ ${pc(1.06)} – „angenehm hart“` },
        { name: '5–10 min auslaufen', detail: 'ganz locker' },
      ] };
    }
    if (kind === 'long') {
      const dur = Math.min(roundTo(p.minutes * 1.4, 5), 150);
      return { title: 'Langer Lauf', type: 'lauf', items: [
        { name: `${dur} min ruhig`, detail: `@ ${pc(1.3)}–${pc(1.4)} · jede 2. Woche +5 min` },
      ] };
    }
    return { title: 'Lockerer Dauerlauf', type: 'lauf', items: [
      { name: `${Math.max(20, p.minutes - 10)} min locker`, detail: `@ ${pc(1.25)}–${pc(1.35)} · du kannst dich unterhalten` },
    ] };
  }

  function buildTraining(p, runNow) {
    const idx = DAYMAP[p.days];
    const gs = FP.goalsOf(p), endu = gs.includes('endurance'), mixed = endu && gs.length > 1;
    const lifting = gs.includes('muscle') || gs.includes('strength');
    let days, split;
    if (endu) {
      const pace = runNow / p.runDist;
      const seq = mixed ? {
        2: ['S', 'long'], 3: lifting ? ['S', 'interval', 'S'] : ['interval', 'S', 'long'],
        4: ['S', 'interval', 'S', 'long'], 5: ['S', 'interval', 'S', 'easy', 'long'],
        6: ['S', 'interval', 'S', 'tempo', 'S', 'long'],
      }[p.days] : {
        2: ['interval', 'long'], 3: ['interval', 'easy', 'long'],
        4: ['interval', 'S', 'easy', 'long'], 5: ['interval', 'S', 'easy', 'tempo', 'long'],
        6: ['interval', 'S', 'easy', 'tempo', 'S', 'long'],
      }[p.days];
      let s = 0;
      days = seq.map((k) => (k === 'S' ? strengthDay(p, ['fullA', 'fullB', 'fullC'][s++ % 3]) : runDay(p, k, pace)));
      const runs = seq.filter((k) => k !== 'S').length;
      split = `${runs} Läufe${p.days - runs ? ` + ${p.days - runs}× Kraft` : ''}`;
    } else {
      const [name, keys] = SPLITS[p.days];
      split = name;
      days = keys.map((k) => strengthDay(p, k));
      if (gs.includes('fat') && p.minutes >= 45) {
        days.forEach((d) => d.items.push({ name: 'Cardio-Finisher', detail: '10–15 min zügig gehen (Steigung), Rad oder Rudern' }));
      }
    }
    days.forEach((d, i) => (d.day = WEEKDAYS[idx[i]]));

    const rules = [];
    if (endu) {
      rules.push('80 % der Laufzeit wirklich locker – die Tempo-Angaben sind Obergrenzen, keine Mindestwerte.');
      rules.push('Wochenumfang höchstens um 10 % steigern. Jede 4. Woche Umfang um ein Drittel kürzen.');
      rules.push('Die Zeiten passen sich an, sobald du im Fortschritt eine neue Testzeit einträgst.');
    }
    if (!endu || mixed) {
      rules.push('Doppelte Progression: Schaffst du in allen Sätzen das obere Wiederholungsende, erhöhe beim nächsten Mal das Gewicht um 2,5–5 %.');
      rules.push('Jeder Satz endet 1–2 saubere Wiederholungen vor dem Muskelversagen.');
      rules.push(p.exp === 'a' ? 'Erste 2 Wochen bewusst leicht starten und Technik lernen.' : 'Jede 4.–6. Woche Entlastung: gleiche Übungen, halbe Satzzahl.');
      if (p.equip === 'bw') rules.push('Ohne Gewichte steigerst du über langsameres Tempo, Pausen am tiefsten Punkt und schwerere Varianten.');
    }
    if (gs.includes('fat')) rules.push('Zusätzlich täglich 8.000–10.000 Schritte – das bringt mehr als jede Extra-Cardioeinheit.');
    rules.push('7–9 Stunden Schlaf. An freien Tagen spazieren oder mobilisieren.');

    return { split, days, rules };
  }

  const PHASES = {
    fat: [['Einstieg', 'Technik festigen, Defizit etablieren, Schritte hochfahren.'], ['Hauptphase', 'Gewichte halten oder steigern, Defizit konsequent durchziehen.'], ['Endspurt', 'Kraft erhalten, in der letzten Woche langsam Richtung Erhaltung.']],
    muscle: [['Grundlage', 'Saubere Technik, Volumen aufbauen, Überschuss einpendeln.'], ['Aufbau', 'Jede Woche mehr Gewicht oder Wiederholungen – hier passiert der Zuwachs.'], ['Intensivierung', 'Schwerer und etwas weniger Volumen, dann eine Entlastungswoche.']],
    strength: [['Volumen', 'Etwas höhere Wiederholungen, Technik und Muskelbasis.'], ['Kraft', 'Schwere Sätze mit 3–5 Wiederholungen, lange Pausen.'], ['Peak & Test', 'Wenig Volumen, hohe Last – in der letzten Woche Maximaltest.']],
    endurance: [['Grundlage', 'Viel lockeres Laufen, Umfang behutsam steigern.'], ['Aufbau', 'Intervalle und Tempoläufe werden länger und schneller.'], ['Tapering & Test', 'Umfang reduzieren, frisch bleiben – am Ende der Testlauf.']],
  };

  function buildPhases(p) {
    const w = p.weeks;
    const a = Math.max(1, Math.round(w * 0.3));
    const b = Math.max(a + 1, Math.round(w * 0.8));
    return [[1, a], [a + 1, Math.min(b, w)], [b + 1, w]]
      .map(([from, to], i) => ({ from, to, name: PHASES[p.goal][i][0], text: PHASES[p.goal][i][1] }))
      .filter((x) => x.from <= x.to);
  }

  const dayDiff = (a, b) => (new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 86400000;

  /* ---------- Gesamtplan inkl. Anpassung an echten Fortschritt ---------- */
  FP.computePlan = function (p, log) {
    const gs = FP.goalsOf(p);
    const kinds = [];
    if (gs.includes('fat')) kinds.push('fat'); else if (gs.includes('muscle')) kinds.push('muscle');
    if (gs.includes('strength')) kinds.push('strength');
    if (gs.includes('endurance')) kinds.push('endurance');
    const prim = FP.primaryGoal(gs, p);
    kinds.sort((a, b) => (b === prim) - (a === prim));
    const parts = kinds.map((g) => { const pg = { ...p, goal: g, goals: gs }; return { g, pg, plan: single(pg, log) }; });
    const main = parts[0].plan;
    const src = (parts.find((x) => x.g === 'fat' || x.g === 'muscle') || parts[0]).plan; // gibt die Kalorien vor
    const style = p.style || [];
    let protein = src.bar ? src.protein : Math.max(...parts.map((x) => x.plan.protein));
    if (style.includes('protein')) protein = Math.round(protein * 1.15); // eiweißreich: 15 % mehr Protein
    const carbs = src.bar && !style.includes('protein') ? src.carbs : Math.max(src.bar ? 30 : 50, Math.round((src.kcal - protein * 4 - src.fat * 9) / 4));
    const fiber = style.includes('fiber') ? Math.max(35, Math.round((src.kcal / 1000) * 16)) : 30;
    const endu = parts.find((x) => x.g === 'endurance');
    // Eigene Werte aus dem Profil überschreiben die berechneten
    const auto = { kcal: src.kcal, protein, fat: src.fat, carbs, water: src.water };
    const c = p.custom || {}, own = (k) => Number(c[k]) > 0;
    const v = { ...auto };
    ['kcal', 'protein', 'fat', 'carbs', 'water'].forEach((k) => { if (own(k)) v[k] = Number(c[k]); });
    if (!own('carbs') && (own('kcal') || own('protein') || own('fat'))) v.carbs = Math.max(0, Math.round((v.kcal - v.protein * 4 - v.fat * 9) / 4));
    if (!own('kcal') && own('carbs')) v.kcal = roundTo(v.protein * 4 + v.carbs * 4 + v.fat * 9, 10);
    const customized = ['kcal', 'protein', 'fat', 'carbs', 'water'].filter(own);
    return {
      ...main, ...v, auto, customized, actAuto: ACT[p.activity], fiber: src.bar ? Math.min(fiber, 25) : fiber, tdee: src.tdee, bmr: src.bmr, bar: src.bar,
      parts: parts.map((x) => ({ g: x.g, pg: x.pg, status: x.plan.status, verdict: x.plan.verdict, weekTarget: x.plan.weekTarget })),
      training: buildTraining(p, endu ? endu.plan.metricNow : 0),
    };
  };

  function single(p, log) {
    const start = solve(p, { weight: p.weight, weeks: p.weeks, metricNow: FP.startMetric(p) });
    const milestones = [];
    for (let w = 0; w <= p.weeks; w++) milestones.push(start.value(w));

    const entries = (log || []).map((e) => ({ ...e, metric: p.goal === 'strength' ? e.lift : p.goal === 'endurance' ? e.run : undefined })).sort((x, y) => x.date.localeCompare(y.date));
    const last = entries[entries.length - 1];
    let cur = start, adjust = null;
    const byWeight = p.goal === 'fat' || p.goal === 'muscle';
    const m = FP.metric(p);

    if (last) {
      const elapsed = Math.max(0, dayDiff(last.date, p.startDate) / 7);
      const weightNow = last.weight || p.weight;
      const lastMetric = entries.slice().reverse().find((e) => e.metric);
      const metricNow = byWeight ? weightNow : lastMetric ? lastMetric.metric : FP.startMetric(p);
      let tdeeCorr = 0;
      if (byWeight && elapsed >= 2 && last.weight) {
        const actual = (last.weight - p.weight) / elapsed;
        tdeeCorr = clamp(roundTo(-(actual - start.rateSigned) * 1100, 25), -250, 250);
      }
      cur = solve(p, { weight: weightNow, weeks: Math.max(1, p.weeks - elapsed), tdeeCorr, metricNow, adapted: true });

      const planned = start.value(Math.min(elapsed, p.weeks));
      const ahead = m.lowerBetter ? metricNow <= planned : metricNow >= planned;
      const gap = Math.abs(metricNow - planned);
      const gapTxt = m.time ? FP.fmtTime(gap) + ' min' : m.fmt(gap);
      const small = gap < Math.max(Math.abs(FP.targetMetric(p) - FP.startMetric(p)) * 0.03, byWeight ? 0.4 : 0);
      let text;
      if (cur.status === 'done') text = 'Ziel erreicht!';
      else if (small) text = 'Du liegst genau im Plan.';
      else text = ahead ? `Du liegst ${gapTxt} vor dem Plan.` : `Du liegst ${gapTxt} hinter dem Plan.`;
      if (byWeight && tdeeCorr && cur.status !== 'done') {
        text += ` Dein tatsächlicher Verbrauch liegt offenbar ${tdeeCorr < 0 ? 'niedriger' : 'höher'} als geschätzt – die Kalorien wurden von ${nf(start.kcal)} auf ${nf(cur.kcal)} kcal neu berechnet.`;
      } else if (byWeight && elapsed < 2) {
        text += ' Ab zwei Wochen Daten passt sich die Kalorienmenge automatisch an.';
      } else if (!byWeight && cur.status !== 'done') {
        text += ' Wochenziele und Trainingsvorgaben wurden auf deinen aktuellen Stand umgerechnet.';
      }
      adjust = { text, ahead: ahead || small, tdeeCorr };

      const withSessions = entries.filter((e) => e.sessions != null && e.sessions !== '');
      if (withSessions.length >= 2) {
        const avg = withSessions.reduce((s, e) => s + Number(e.sessions), 0) / withSessions.length;
        if (avg < p.days * 0.7) {
          adjust.adherence = `Du schaffst im Schnitt ${nf(avg, 1)} von ${p.days} geplanten Einheiten. Stell im Profil lieber auf ${Math.max(2, Math.round(avg))} Tage um – ein Plan, den du durchziehst, schlägt jeden perfekten.`;
        }
      }
    }

    const daysIn = Math.max(0, dayDiff(FP.today(), p.startDate));
    const currentWeek = clamp(Math.floor(daysIn / 7) + 1, 1, p.weeks);
    const end = new Date(p.startDate + 'T00:00:00');
    end.setDate(end.getDate() + p.weeks * 7);

    return {
      ...cur, start, milestones, adjust, currentWeek,
      endDate: end.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      weekTarget: start.value(currentWeek),
      health: healthNotes(p, cur),
      fasting: FP.fasting(p),
      phases: buildPhases(p),
      entries,
    };
  };

  FP.today = function () {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };
})();
