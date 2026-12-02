/* Fast-Food-Daten (Circa-Werte pro Portion) und Tagesplaner */
(function () {
  const FP = (window.FP = window.FP || {});

  // n = Name, k = kcal, p = Protein g, c = Kohlenhydrate g, f = Fett g
  // t: main | side | sweet   ·   src: Restaurant
  const ITEMS = [
    { n: 'Hamburger', k: 255, p: 13, c: 30, f: 9, t: 'main', src: "McDonald's" },
    { n: 'Cheeseburger', k: 300, p: 16, c: 30, f: 13, t: 'main', src: "McDonald's" },
    { n: 'Double Cheeseburger', k: 440, p: 26, c: 31, f: 23, t: 'main', src: "McDonald's" },
    { n: 'McDouble', k: 395, p: 23, c: 31, f: 19, t: 'main', src: "McDonald's" },
    { n: 'Big Mac', k: 505, p: 26, c: 41, f: 25, t: 'main', src: "McDonald's" },
    { n: 'Hamburger Royal Käse', k: 520, p: 31, c: 37, f: 27, t: 'main', src: "McDonald's" },
    { n: 'McChicken Classic', k: 420, p: 19, c: 43, f: 19, t: 'main', src: "McDonald's" },
    { n: 'McCrispy', k: 480, p: 26, c: 46, f: 21, t: 'main', src: "McDonald's" },
    { n: 'Filet-o-Fish', k: 330, p: 15, c: 36, f: 13, t: 'main', src: "McDonald's" },
    { n: 'McRib', k: 490, p: 24, c: 45, f: 23, t: 'main', src: "McDonald's" },
    { n: 'Big Tasty Bacon', k: 890, p: 46, c: 50, f: 56, t: 'main', src: "McDonald's" },
    { n: 'McPlant', k: 430, p: 19, c: 40, f: 20, t: 'main', src: "McDonald's" },
    { n: 'Chicken McNuggets (6)', k: 260, p: 16, c: 16, f: 14, t: 'main', src: "McDonald's" },
    { n: 'Chicken McNuggets (9)', k: 390, p: 24, c: 24, f: 21, t: 'main', src: "McDonald's" },
    { n: 'Chicken McNuggets (20)', k: 870, p: 53, c: 54, f: 48, t: 'main', src: "McDonald's" },
    { n: 'McMuffin Bacon & Egg', k: 300, p: 17, c: 26, f: 13, t: 'main', src: "McDonald's" },
    { n: 'Pommes klein', k: 230, p: 3, c: 29, f: 11, t: 'side', src: "McDonald's" },
    { n: 'Pommes mittel', k: 330, p: 4, c: 42, f: 16, t: 'side', src: "McDonald's" },
    { n: 'Pommes groß', k: 440, p: 5, c: 55, f: 21, t: 'side', src: "McDonald's" },
    { n: 'Snack Salat (ohne Dressing)', k: 20, p: 1, c: 3, f: 0, t: 'side', src: "McDonald's" },
    { n: 'Apfeltüte', k: 40, p: 0, c: 9, f: 0, t: 'side', src: "McDonald's" },
    { n: 'Softeis in der Waffel', k: 150, p: 4, c: 24, f: 4, t: 'sweet', src: "McDonald's" },
    { n: 'McFlurry', k: 290, p: 6, c: 43, f: 10, t: 'sweet', src: "McDonald's" },

    { n: 'Whopper', k: 635, p: 28, c: 51, f: 35, t: 'main', src: 'Burger King' },
    { n: 'Hamburger', k: 255, p: 13, c: 30, f: 9, t: 'main', src: 'Burger King' },
    { n: 'Chicken Nuggets (9)', k: 400, p: 22, c: 27, f: 22, t: 'main', src: 'Burger King' },
    { n: 'Chicken Teriyaki Sub (15 cm)', k: 340, p: 24, c: 46, f: 5, t: 'main', src: 'Subway' },
    { n: 'Turkey Sub (15 cm)', k: 280, p: 18, c: 44, f: 4, t: 'main', src: 'Subway' },
    { n: 'Chicken Breast Sub (30 cm)', k: 620, p: 46, c: 88, f: 9, t: 'main', src: 'Subway' },
    { n: 'Döner Kebab (Kalb/Rind)', k: 650, p: 35, c: 60, f: 28, t: 'main', src: 'Imbiss' },
    { n: 'Hähnchen-Döner', k: 580, p: 38, c: 58, f: 20, t: 'main', src: 'Imbiss' },
    { n: 'Dürüm', k: 720, p: 38, c: 72, f: 30, t: 'main', src: 'Imbiss' },
    { n: 'Dönerteller mit Salat (ohne Pommes)', k: 550, p: 42, c: 15, f: 35, t: 'main', src: 'Imbiss' },
    { n: 'Currywurst mit Pommes', k: 900, p: 25, c: 75, f: 55, t: 'main', src: 'Imbiss' },
    { n: 'Pizza Margherita (ganz)', k: 850, p: 35, c: 105, f: 30, t: 'main', src: 'Pizzeria' },
    { n: 'Pizza Salami (ganz)', k: 1000, p: 42, c: 105, f: 45, t: 'main', src: 'Pizzeria' },
    { n: 'Sushi-Box (8 Stück, gemischt)', k: 360, p: 15, c: 62, f: 5, t: 'main', src: 'Asia' },
    { n: 'Gebratene Nudeln mit Hähnchen', k: 750, p: 35, c: 90, f: 26, t: 'main', src: 'Asia' },
  ];

  const sum = (items) =>
    items.reduce((a, i) => ({ k: a.k + i.k, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { k: 0, p: 0, c: 0, f: 0 });

  function candidates(scope) {
    const list = ITEMS.filter((i) => scope === 'all' || i.src === "McDonald's");
    const mains = list.filter((i) => i.t === 'main');
    const out = [];
    for (const m of mains) {
      out.push([m]);
      const sides = list.filter((i) => i.t === 'side' && i.src === m.src);
      for (const s of sides) out.push([m, s]);
      for (const m2 of mains) {
        if (m2.src === m.src && m.k <= 450 && m2.k <= 450 && m.n <= m2.n) {
          out.push([m, m2]);
          const salad = sides.find((s) => s.k < 50);
          if (salad) out.push([m, m2, salad]);
        }
      }
    }
    return out.map((items) => ({ items, ...sum(items) }));
  }

  /* Sucht per Zufallsstichprobe die Kombination, die Kalorien trifft und möglichst viel Protein liefert. */
  function buildDay(kcal, protein, scope, mealCount) {
    const cands = candidates(scope).filter((c) => c.k <= kcal * (mealCount === 1 ? 1.08 : 0.7));
    if (!cands.length) return null;
    let best = null;
    for (let t = 0; t < 4000; t++) {
      const meals = [];
      for (let i = 0; i < mealCount; i++) meals.push(cands[Math.floor(Math.random() * cands.length)]);
      const tot = sum(meals);
      const names = meals.flatMap((m) => m.items.filter((i) => i.t === 'main').map((i) => i.src + i.n));
      const dup = names.length - new Set(names).size;
      const over = tot.k > kcal ? 2 : 1;
      const score =
        (Math.abs(tot.k - kcal) / kcal) * 5 * over +
        Math.max(0, (protein - tot.p) / protein) +
        dup * 0.15 + Math.random() * 0.04;
      if (!best || score < best.score) best = { meals, tot, score };
    }
    best.gapP = Math.max(0, Math.round(protein - best.tot.p));
    best.gapK = Math.round(kcal - best.tot.k);
    return best;
  }

  /* Ballaststoffe in g je 100 g (Durchschnittswerte); nicht gelistet = 0 */
  const FIB = {
    'Haferflocken': 10, 'Reis (gekocht)': 0.4, 'Reis (roh)': 1.4, 'Nudeln (gekocht)': 1.8, 'Nudeln (roh)': 3, 'Kartoffeln (gekocht)': 1.8, 'Süßkartoffel': 3,
    'Couscous (gekocht)': 1.4, 'Quinoa (gekocht)': 2.8, 'Vollkornbrot': 7, 'Toastbrot': 3, 'Brötchen': 3, 'Wrap / Tortilla': 3, 'Müsli': 8, 'Cornflakes': 3, 'Reiswaffel': 3,
    'Erdnussbutter': 7, 'Mandeln': 11, 'Walnüsse': 6, 'Banane': 2, 'Apfel': 2.2, 'Orange': 2, 'Erdbeeren': 2, 'Blaubeeren': 2.4, 'Weintrauben': 1, 'Avocado': 6.5,
    'Brokkoli': 3, 'Tomate': 1.2, 'Gurke': 0.5, 'Paprika': 2, 'Karotte': 3, 'Spinat': 2.2, 'Blattsalat': 1.5, 'Linsen (gekocht)': 8, 'Kidneybohnen (Dose)': 6.5,
    'Kichererbsen (Dose)': 6, 'Tofu': 1, 'Proteinriegel': 8, 'Marmelade': 1, 'Nuss-Nougat-Creme': 3, 'Vollmilchschokolade': 2, 'Chips': 4.5, 'Kekse (Butterkeks)': 2.5,
    'Tiefkühlpizza Salami': 2, 'Pommes frites': 3.5, 'Mehl': 3, 'Orangensaft': 0.2,
  };

  /* Grundnahrungsmittel: Name | kcal | Protein | Kohlenhydrate | Fett je 100 g | übliche Portion in g */
  const DB = `Haferflocken|370|13|59|7|50
Reis (gekocht)|130|2.7|28|0.3|180
Reis (roh)|350|7|78|0.6|75
Nudeln (gekocht)|150|5|30|1|200
Nudeln (roh)|355|12|71|1.5|100
Kartoffeln (gekocht)|75|2|16|0.1|250
Süßkartoffel|86|1.6|20|0.1|200
Couscous (gekocht)|112|3.8|23|0.2|180
Quinoa (gekocht)|120|4.4|21|1.9|180
Vollkornbrot|220|8|40|1.5|50
Toastbrot|265|8|49|3.5|25
Brötchen|270|9|54|1.5|60
Wrap / Tortilla|300|8|50|7|60
Müsli|370|10|62|8|60
Cornflakes|375|7|84|1|40
Reiswaffel|385|8|81|3|8
Hähnchenbrust|110|23|0|1.5|150
Putenbrust|107|24|0|1|150
Rinderhackfleisch|250|18|0|20|125
Rinderhack mager|150|21|0|7|125
Rindersteak|160|22|0|8|200
Schweineschnitzel (natur)|110|22|0|2|150
Bratwurst|290|13|1|26|100
Salami|370|20|1|32|30
Kochschinken|110|20|1|3|30
Putenbrust-Aufschnitt|105|21|1|2|30
Lachs|200|20|0|13|125
Thunfisch (Dose, eigener Saft)|110|25|0|1|130
Ei|150|13|1|11|55
Magerquark|67|12|4|0.3|250
Skyr|63|11|4|0.2|200
Hüttenkäse|100|12|3|4.5|200
Joghurt natur 3,5 %|65|3.5|4.5|3.5|150
Griechischer Joghurt|130|3.5|4|10|150
Milch 1,5 %|47|3.4|4.9|1.5|250
Milch 3,5 %|65|3.4|4.8|3.6|250
Haferdrink|45|0.5|7|1.5|250
Gouda|350|24|0|28|30
Mozzarella|250|18|1|19|125
Feta|265|16|1|22|50
Frischkäse|250|5.5|3|24|30
Butter|740|0.7|0.6|82|10
Olivenöl|885|0|0|100|10
Sahne|300|2.4|3|32|30
Erdnussbutter|600|25|12|50|20
Mandeln|590|21|5|52|25
Walnüsse|670|15|7|63|25
Banane|90|1|20|0.3|120
Apfel|52|0.3|12|0.2|150
Orange|47|1|10|0.1|150
Erdbeeren|33|0.7|6|0.4|150
Blaubeeren|45|0.7|9|0.4|100
Weintrauben|70|0.7|16|0.2|100
Avocado|160|2|4|15|100
Brokkoli|34|3|4|0.4|200
Tomate|18|1|3|0.2|100
Gurke|14|0.7|2|0.1|100
Paprika|28|1|5|0.3|150
Karotte|40|1|8|0.2|100
Spinat|23|2.9|1|0.4|150
Blattsalat|15|1.3|2|0.2|80
Linsen (gekocht)|115|9|17|0.4|200
Kidneybohnen (Dose)|105|7|15|0.6|125
Kichererbsen (Dose)|130|7|18|2.5|125
Tofu|125|13|2|7|150
Proteinpulver (Whey)|380|78|6|5|30
Proteinriegel|370|33|30|12|50
Honig|305|0.3|76|0|15
Marmelade|250|0.3|60|0|20
Nuss-Nougat-Creme|540|6|57|31|20
Vollmilchschokolade|535|7|57|30|25
Chips|535|6|50|34|50
Gummibärchen|345|7|77|0.5|50
Kekse (Butterkeks)|440|8|73|12|25
Tiefkühlpizza Salami|250|10|28|11|320
Pommes frites|300|3.5|38|15|150
Zucker|400|0|100|0|5
Mehl|345|10|72|1|100
Cola|42|0|10.6|0|330
Orangensaft|45|0.7|9|0.2|200
Apfelschorle|24|0|6|0|330
Bier|42|0.5|3|0|500
Wein|75|0.1|2.5|0|200`.split('\n').map((l) => {
    const [n, k, p, c, f, por] = l.split('|');
    return { n, k: +k, p: +p, c: +c, f: +f, b: FIB[n] || 0, por: +por, u: 'g' };
  }).concat(ITEMS.map((i) => ({ n: `${i.n} (${i.src})`, k: i.k, p: i.p, c: i.c, f: i.f, b: i.t === 'main' ? 3 : 0, por: 1, u: 'Portion' }))); // Fast Food: Ballaststoffe grob geschätzt

  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function search(q) {
    const t = norm(q).split(/\s+/).filter(Boolean);
    if (!t.length) return [];
    return DB.filter((i) => t.every((x) => norm(i.n).includes(x)))
      .sort((a, b) => norm(a.n).indexOf(t[0]) - norm(b.n).indexOf(t[0])).slice(0, 8);
  }

  // Open Food Facts (freie Produktdatenbank): Werte je 100 g
  function fromOFF(pr) {
    const nu = pr.nutriments || {};
    const k = nu['energy-kcal_100g'] != null ? nu['energy-kcal_100g'] : nu.energy_100g != null ? nu.energy_100g / 4.184 : null;
    if (!pr.product_name || k == null) return null;
    const r = (v) => Math.round((Number(v) || 0) * 10) / 10;
    const brand = String(Array.isArray(pr.brands) ? pr.brands[0] || '' : pr.brands || '').split(',')[0].replace(/^[a-z]{2}:/, '').trim();
    return { n: pr.product_name + (brand ? ` · ${brand}` : ''), k: Math.round(k), p: r(nu.proteins_100g), c: r(nu.carbohydrates_100g), f: r(nu.fat_100g), b: r(nu.fiber_100g), por: 100, u: 'g' };
  }
  async function searchOnline(q, store) {
    const run = async (query) => {
      const res = await fetch('https://search.openfoodfacts.org/search?page_size=15&langs=de&q=' + encodeURIComponent(query));
      if (!res.ok) throw new Error('Die Online-Suche ist gerade nicht erreichbar.');
      const seen = new Set();
      // Treffer ohne Nährwerte im Suchindex werden beim Antippen über den Barcode nachgeladen
      return ((await res.json()).hits || []).map((h) => fromOFF(h) || (h.product_name && h.code ? { n: h.product_name + (Array.isArray(h.brands) && h.brands[0] ? ` · ${String(h.brands[0]).replace(/^[a-z]{2}:/, '')}` : ''), code: h.code, lazy: true, u: 'g' } : null))
        .filter((x) => x && !seen.has(x.n.toLowerCase()) && seen.add(x.n.toLowerCase())).slice(0, 10);
    };
    // zuerst Produkte aus Deutschland, sonst weltweit
    let out = [];
    if (store) q = `${q} stores:"${store}"`; // nur Produkte, die es in diesem Markt gibt
    try { out = await run(`${q} countries:"en:germany"`); } catch (e) { /* zweiter Versuch unten */ }
    return out.length ? out : run(q);
  }
  const STORES = ['Aldi', 'Lidl', 'Rewe', 'Edeka', 'Penny', 'Netto', 'Kaufland', 'Norma', 'Globus', 'tegut', 'dm', 'Rossmann'];
  async function barcode(code) {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments`);
    if (!res.ok) return null;
    const j = await res.json();
    return j.status === 1 ? fromOFF(j.product) : null;
  }

  FP.food = {
    ITEMS, STORES,
    search, searchOnline, barcode,
    buildDay,
    ranking(scope) {
      return ITEMS.filter((i) => i.t === 'main' && (scope === 'all' || i.src === "McDonald's"))
        .map((i) => ({ ...i, dens: (i.p / i.k) * 100 }))
        .sort((a, b) => b.dens - a.dens);
    },
  };
})();
