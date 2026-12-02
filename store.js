/* Speicherung: Supabase (Konto + Datenbank), wenn konfiguriert – sonst localStorage */
(function () {
  const FP = (window.FP = window.FP || {});
  const KEY = 'zielwerk.data.v1';
  const cfg = window.ZW_CONFIG || {};
  // ?local=1 erzwingt den Lokal-Modus (zum Ausprobieren ohne Konto; ohne Zugriff auf Kontodaten)
  const cloud = !!(cfg.supabaseUrl && cfg.supabaseKey) && !/[?&]local=1/.test(location.search);
  let client = null;
  let user = null;

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('Die Anmeldung konnte nicht geladen werden. Prüfe deine Internetverbindung.'));
      document.head.appendChild(s);
    });
  }

  const MSG = [
    [/invalid login credentials/i, 'E-Mail oder Passwort ist falsch.'],
    [/already registered|already exists/i, 'Für diese E-Mail gibt es schon ein Konto.'],
    [/email not confirmed/i, 'Bitte bestätige zuerst deine E-Mail-Adresse (Link im Postfach).'],
    [/at least 6|password should/i, 'Das Passwort muss mindestens 6 Zeichen haben.'],
    [/rate limit|too many/i, 'Zu viele Versuche – bitte kurz warten.'],
    [/invalid.*email|valid email/i, 'Bitte gib eine gültige E-Mail-Adresse ein.'],
    [/failed to fetch|network/i, 'Keine Verbindung zum Server.'],
  ];
  function nice(err) {
    const m = (err && err.message) || String(err);
    const hit = MSG.find(([re]) => re.test(m));
    return new Error(hit ? hit[1] : m);
  }

  FP.store = {
    cloud,
    user: () => user,

    async init() {
      if (!cloud) return;
      await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
      const { data } = await client.auth.getSession();
      user = (data.session && data.session.user) || null;
    },

    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw nice(error);
      user = data.user;
    },

    async signUp(email, password) {
      const { data, error } = await client.auth.signUp({
        email, password,
        options: { emailRedirectTo: location.origin + location.pathname },
      });
      if (error) throw nice(error);
      user = data.session ? data.user : null;
      return { needsConfirm: !data.session };
    },

    async signOut() {
      if (client) await client.auth.signOut();
      user = null;
    },

    async load() {
      if (cloud && user) {
        const { data, error } = await client.from('fitness_plans').select('data').eq('user_id', user.id).maybeSingle();
        if (error) throw nice(error);
        return data ? data.data : null;
      }
      try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
    },

    async save(d) {
      if (cloud && user) {
        const { error } = await client.from('fitness_plans')
          .upsert({ user_id: user.id, data: d, updated_at: new Date().toISOString() });
        if (error) throw nice(error);
      } else {
        localStorage.setItem(KEY, JSON.stringify(d));
      }
    },

    async clear() {
      if (cloud && user) {
        const { error } = await client.from('fitness_plans').delete().eq('user_id', user.id);
        if (error) throw nice(error);
      } else {
        localStorage.removeItem(KEY);
      }
    },
  };
})();
