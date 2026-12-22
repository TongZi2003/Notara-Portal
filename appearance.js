// Inlined before the stylesheets on every portal page, including the lesson shell.
(() => {
  const key = 'notara.portal.appearance';
  const root = document.documentElement;
  // Use the site's warm accent, not the client's default violet Obsidian preset.
  root.dataset.themePreset = 'portal';
  const meta = document.querySelector('meta[name=theme-color]');

  function apply(mode) {
    const dark = mode === 'obsidian';
    root.dataset.appearance = dark ? 'obsidian' : 'techo';
    root.dataset.theme = root.dataset.colorMode = dark ? 'dark' : 'light';
    meta.content = dark ? '#101010' : '#f7f4ee';
    document.dispatchEvent(new Event('notara:appearance'));
  }

  function restore() {
    try {
      const mode = localStorage.getItem(key);
      if (mode !== root.dataset.appearance) apply(mode);
    } catch {
      // Storage disabled: the page still has a functional light switch.
    }
  }

  restore();
  document.addEventListener('click', event => {
    if (!event.target.closest('#themeBtn')) return;
    const mode = root.dataset.appearance === 'techo' ? 'obsidian' : 'techo';
    apply(mode);
    try { localStorage.setItem(key, mode); } catch {}
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
})();
