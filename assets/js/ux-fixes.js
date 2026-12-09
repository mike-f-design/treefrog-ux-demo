/* UX audit fixes – December 2026 */
(function () {
  // #12 Skip link target: <main> where present, otherwise the first heading
  var link = document.querySelector('.ux-skip-link');
  if (link && !document.getElementById('theme-main')) {
    var t = document.querySelector('main') || document.querySelector('h1');
    if (t) { if (!t.id) t.id = 'theme-main'; t.setAttribute('tabindex', '-1'); }
  }
  // #5 Contact form: phone keypad on mobile + autofill (Ninja Forms renders the fields with JS)
  function patchForm() {
    var map = { 'nf-field-5': ['name', 'text'], 'nf-field-6': ['email', 'email'], 'nf-field-7': ['tel', 'tel'], 'nf-field-8': ['organization', 'text'] };
    var done = 0;
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.setAttribute('autocomplete', map[id][0]); el.setAttribute('type', map[id][1]); done++; }
    });
    // Required fields carry no asterisk; optional ones say "(optional)" in a smaller, quieter style
    document.querySelectorAll('.nf-form-content label, .nf-form-content legend, .nf-form-content .nf-field-label span').forEach(function (l) {
      if (l.querySelector('.ux-optional')) return;
      l.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.indexOf('(optional)') > -1) {
          var parts = n.textContent.split('(optional)'), s = document.createElement('span');
          s.className = 'ux-optional'; s.textContent = '(optional)';
          n.textContent = parts[0];
          n.parentNode.insertBefore(s, n.nextSibling);
          if (parts[1].trim()) n.parentNode.insertBefore(document.createTextNode(parts[1]), s.nextSibling);
        }
      });
    });
    return done === 4;
  }
  if (document.querySelector('.nf-form-cont')) {
    var tries = 0, iv = setInterval(function () { if (patchForm() || ++tries > 40) clearInterval(iv); }, 250);
  }
})();
