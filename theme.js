(function () {
  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.dataset.theme = saved; } catch (e) {}
  function isDark() {
    return root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('theme');
    if (!b) return;
    function label() { b.setAttribute('aria-checked', isDark()); }
    label();
    b.addEventListener('click', function () {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      label();
    });
  });
})();

// Fade sections in as they are scrolled to. Without this script, everything stays visible.
document.addEventListener('DOMContentLoaded', function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('main > section').forEach(function (el) {
    if (el.getBoundingClientRect().top > innerHeight * 0.9) { el.classList.add('wait'); seen.observe(el); }
  });
});
