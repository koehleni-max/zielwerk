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

  FP.food = {
    ITEMS,
    buildDay,
    ranking(scope) {
      return ITEMS.filter((i) => i.t === 'main' && (scope === 'all' || i.src === "McDonald's"))
        .map((i) => ({ ...i, dens: (i.p / i.k) * 100 }))
        .sort((a, b) => b.dens - a.dens);
    },
  };
})();
