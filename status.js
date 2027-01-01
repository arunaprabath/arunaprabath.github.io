// Live deployment panel. Everything shown comes from the GitHub Actions API and this page's own
// response headers. The card shows one row at a time and stays hidden if the pipeline data cannot be loaded.
document.addEventListener('DOMContentLoaded', function () {
  var panel = document.getElementById('status');
  if (!panel || !window.fetch) return;
  var api = 'https://api.github.com/repos/arunaprabath/arunaprabath.github.io/actions/workflows/deploy.yml/runs?branch=main&per_page=10';

  // Edge locations are named after airport codes. Unknown ones are shown as the code.
  var cities = {
    AKL: 'Auckland', CHC: 'Christchurch', WLG: 'Wellington', SYD: 'Sydney', MEL: 'Melbourne', BNE: 'Brisbane', PER: 'Perth', ADL: 'Adelaide',
    SIN: 'Singapore', KUL: 'Kuala Lumpur', BKK: 'Bangkok', CGK: 'Jakarta', MNL: 'Manila', HKG: 'Hong Kong', TPE: 'Taipei', NRT: 'Tokyo', HND: 'Tokyo', KIX: 'Osaka', ICN: 'Seoul',
    CMB: 'Colombo', BOM: 'Mumbai', DEL: 'Delhi', MAA: 'Chennai', BLR: 'Bengaluru', HYD: 'Hyderabad', DXB: 'Dubai',
    LHR: 'London', LCY: 'London', MAN: 'Manchester', DUB: 'Dublin', CDG: 'Paris', FRA: 'Frankfurt', AMS: 'Amsterdam', MAD: 'Madrid', MXP: 'Milan', ARN: 'Stockholm',
    LAX: 'Los Angeles', SFO: 'San Francisco', SEA: 'Seattle', DFW: 'Dallas', ORD: 'Chicago', IAD: 'Washington, D.C.', JFK: 'New York', EWR: 'Newark', ATL: 'Atlanta', MIA: 'Miami', YYZ: 'Toronto', YUL: 'Montreal', GRU: 'São Paulo'
  };

  function put(name, text, href) {
    var el = panel.querySelector('[data-status="' + name + '"]');
    el.textContent = text;
    if (href) el.href = href;
    el.closest('.row').hidden = false;
  }
  function ago(date) {
    var secs = Math.max(0, (Date.now() - new Date(date)) / 1000);
    var units = [['day', 86400], ['hour', 3600], ['minute', 60]];
    for (var i = 0; i < units.length; i++) {
      var n = Math.floor(secs / units[i][1]);
      if (n) return n + ' ' + units[i][0] + (n > 1 ? 's' : '') + ' ago';
    }
    return 'just now';
  }
  function took(run) {
    var secs = Math.round((new Date(run.updated_at) - new Date(run.run_started_at)) / 1000);
    return secs < 60 ? secs + 's' : Math.floor(secs / 60) + 'm ' + secs % 60 + 's';
  }
  // For a merged pull request, show its title instead of "Merge pull request #2 from ...".
  function message(run) {
    var lines = run.head_commit.message.split('\n').filter(Boolean);
    var text = /^Merge pull request/.test(lines[0]) && lines[1] || lines[0];
    // Keep it to two lines so the link arrow still fits in the card.
    return text.length > 48 ? text.slice(0, 48).replace(/\s+\S*$/, '') + '…' : text;
  }

  // Show the next row every few seconds. Hovering, keyboard focus or the button pauses it.
  // It starts paused for people who prefer reduced motion.
  function rotate() {
    var button = panel.querySelector('button');
    var paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function label() {
      button.classList.toggle('paused', paused);
      button.setAttribute('aria-label', paused ? 'Play rotation' : 'Pause rotation');
    }
    function next() {
      var rows = Array.from(panel.querySelectorAll('.row:not([hidden])'));
      var at = rows.findIndex(function (row) { return row.classList.contains('on'); });
      if (at >= 0) rows[at].classList.remove('on');
      rows[(at + 1) % rows.length].classList.add('on');
    }
    button.addEventListener('click', function () {
      paused = !paused;
      label();
      if (!paused) next();
    });
    label();
    next();
    setInterval(function () {
      if (!paused && !panel.matches(':hover') && !panel.querySelector(':focus-visible')) next();
    }, 4000);
  }

  fetch(api).then(function (r) {
    if (!r.ok) throw new Error('GitHub API: ' + r.status);
    return r.json();
  }).then(function (data) {
    var latest = data.workflow_runs[0];
    var live = data.workflow_runs.find(function (run) { return run.conclusion === 'success'; });
    if (!live) return;
    var state = latest.status !== 'completed' ? 'running' : latest.conclusion === 'success' ? 'passed' : 'failed';
    var text = { running: 'new deploy in progress', passed: 'passed in ' + took(latest), failed: 'latest run did not pass' }[state];
    panel.dataset.state = state;
    put('deployed', ago(live.updated_at));
    put('commit', message(live), 'https://github.com/arunaprabath/arunaprabath.github.io/commit/' + live.head_sha);
    put('pipeline', text, latest.html_url);
    panel.hidden = false;
    rotate();
  }).catch(function () {});

  // Ask for this page again to see which host and edge location answered.
  fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
    var aws = r.headers.get('x-amz-cf-pop');
    var pages = r.headers.get('x-served-by');
    var code = aws ? aws.slice(0, 3) : pages ? pages.trim().slice(-3) : '';
    if (code) put('edge', (aws ? 'CloudFront, ' : 'GitHub Pages, ') + (cities[code] || code));
  }).catch(function () {});
});
