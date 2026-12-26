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

// Footer links and a small terminal. Press ` or use the footer button.
document.addEventListener('DOMContentLoaded', function () {
  var main = document.querySelector('main');
  if (!main || !window.HTMLDialogElement) return;
  function make(tag, props) { return Object.assign(document.createElement(tag), props); }

  var foot = make('footer', {});
  var open = make('button', { type: 'button', textContent: 'Open terminal' });
  foot.append(make('a', { href: 'built.html', textContent: 'How this site is built' }), open);
  main.append(foot);

  var box = make('dialog', { id: 'term' });
  box.setAttribute('aria-label', 'Terminal');
  var out = make('div', { id: 'out' });
  out.setAttribute('aria-live', 'polite');
  var form = make('form', {});
  var input = make('input', { id: 'cmd', autocomplete: 'off', spellcheck: false, autocapitalize: 'off' });
  input.setAttribute('aria-label', 'Command');
  var close = make('button', { type: 'button', textContent: 'Close' });
  form.append(make('span', { textContent: '$' }), input, close);
  box.append(out, form);
  document.body.append(box);

  function print(text) { out.append(make('div', { textContent: text })); out.scrollTop = out.scrollHeight; }
  function go(page) { print('Opening ' + page + '...'); location.href = page; }
  var commands = {
    help: function () { print('about, skills, experience, projects, research, contact, theme, clear, exit'); },
    about: function () { print('Aruna Prabath. Software engineer in Auckland, looking for software engineering and DevOps/cloud roles.'); },
    skills: function () {
      print('Cloud and DevOps: AWS, Azure DevOps, CI/CD');
      print('Languages: C#, T-SQL, PL/SQL, JavaScript');
      print('Frameworks: .NET, ASP.NET, REST APIs');
      print('Databases: SQL Server, MySQL, PostgreSQL, Oracle');
    },
    experience: function () { go('experience.html'); },
    projects: function () { go('projects.html'); },
    research: function () { go('research.html'); },
    contact: function () { go('contact.html'); },
    theme: function () { var t = document.getElementById('theme'); if (t) t.click(); print('Theme switched.'); },
    clear: function () { out.textContent = ''; },
    exit: function () { box.close(); }
  };

  function show() {
    if (box.open) return;
    if (!out.childNodes.length) print('Type help to see the commands.');
    box.showModal();
    input.focus();
  }
  open.addEventListener('click', show);
  close.addEventListener('click', function () { box.close(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = input.value.trim().toLowerCase();
    input.value = '';
    if (!name) return;
    print('$ ' + name);
    if (Object.prototype.hasOwnProperty.call(commands, name)) commands[name]();
    else print('Command not found. Type help.');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '`' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); box.open ? box.close() : show(); }
  });
});
