/* Página de asignatura abierta suelta (desde Google o un enlace), fuera de la web:
   se leen los apuntes completos y una franja lleva a la web, donde están los tests, los visores a pantalla completa y el progreso.
   POH y SOP no son públicos: pasan directamente a la web, que pide la cuenta. */
(function () {
  if (window.parent !== window) return;
  var k = (/\/s\/(\w+?)(?:\.html)?\/?$/.exec(location.pathname) || [])[1]; if (!k) return;
  var go = "/#s" + k;
  if (k === "poh" || k === "sop") { location.replace("/"); return; }
  function ini() {
    var st = document.createElement("style");
    st.textContent = '.f0solo{display:flex;align-items:center;justify-content:space-between;gap:12px;box-sizing:border-box;max-width:1440px;margin:0 auto;padding:10px 16px;font:600 15px/1.25 Barlow,system-ui,sans-serif;color:#14304A}.f0solo a{color:inherit;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.f0solo .go{padding:0 18px;border-radius:8px;background:#1D6AAE;color:#fff;white-space:nowrap}.f0solo .go:hover{background:#2274BC}.f0solo a:focus-visible{outline:2px solid #1D6AAE;outline-offset:2px}html[lang="en"] .f0solo .es,html:not([lang="en"]) .f0solo .en{display:none}';
    document.head.appendChild(st);
    var b = document.createElement("div"); b.className = "f0solo"; b.setAttribute("data-noi18n", "");
    b.innerHTML = '<a href="/">Study Before Flight</a><a class="go" href="' + go + '"><span class="es">Tests y progreso</span><span class="en">Tests and progress</span></a>';
    document.body.insertBefore(b, document.body.firstChild);
    /* los tests se hacen en la web: aquí no se guardaría el resultado */
    document.addEventListener("click", function (e) { var x = e.target.closest && e.target.closest('[data-tab="test"],[data-tab="hist"],[data-t="test"],[data-t="hist"],#tab-test,#tab-hist'); if (x) { e.preventDefault(); e.stopImmediatePropagation(); location.href = go; } }, true);
  }
  if (document.body) ini(); else document.addEventListener("DOMContentLoaded", ini);
})();
