// The engine's splash screen: the crescent forms, the name rises and the loading steps run, then it fades into the page.
// It plays on the first visit and on each reload. A click, a key or a scroll skips it.
(function () {
  var accent = "#86A9F4";
  var seen = false;
  try {
    seen = sessionStorage.getItem("moon-splash") === "1";
    sessionStorage.setItem("moon-splash", "1");
  } catch (error) {}
  var entry = performance.getEntriesByType("navigation")[0];
  var reloaded = entry && entry.type === "reload";
  if (!reloaded && (seen || location.hash.length > 1)) {
    return;
  }

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = [["Mounting engine content", 0.3], ["Reading project settings", 0.2], ["Registering assets", 0.9, 380], ["Preparing shaders", 0.5, 24], ["Loading scene Mine_01", 0.5], ["Opening the editor", 0.3]];
  var loadStart = 0.4;
  var loadTime = steps.reduce(function (sum, step) { return sum + step[1]; }, 0);
  var loadEnd = loadStart + loadTime;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { return 1 - Math.pow(1 - clamp(v), 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  var splash = document.createElement("div");
  splash.id = "moon-splash";
  splash.setAttribute("role", "img");
  splash.setAttribute("aria-label", "The splash screen of moon");
  var stars = "";
  for (var i = 0; i < 34; i++) {
    var size = i % 7 === 0 ? 3 : 1.5;
    stars += '<span class="star" style="left:' + ((i * 197.3) % 596) / 6 + "%;top:" + ((i * 83.7 + (i % 5) * 31) % 160) / 2.5 + "%;width:" + size + "px;height:" + size + 'px"></span>';
  }
  splash.innerHTML = stars +
    '<svg class="ridge" viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true"><defs>' +
    '<linearGradient id="moonRidgeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191D25"/><stop offset="1" stop-color="#121419"/></linearGradient>' +
    '<linearGradient id="moonRidgeRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86A9F4" stop-opacity="0"/><stop offset=".55" stop-color="#86A9F4"/><stop offset="1" stop-color="#86A9F4" stop-opacity=".6"/></linearGradient></defs>' +
    '<path d="M195 130C280 127 322 106 384 103S456 106 494 86S562 66 600 74L600 130Z" fill="url(#moonRidgeFill)" opacity=".9"/>' +
    '<path class="rim" d="M195 130C280 127 322 106 384 103S456 106 494 86S562 66 600 74" fill="none" stroke="url(#moonRidgeRim)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>' +
    '<span class="kind">OPENING PROJECT</span><span class="corner">0.1 · development · editor</span>' +
    '<div class="mark"><svg viewBox="3 3.5 18 18" aria-hidden="true"><defs><mask id="moonPhaseMask" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle class="shadow" fill="#000"/></mask></defs>' +
    '<circle class="earthshine" cx="11.82" cy="12.18" r="8.5" fill="' + accent + '"/><circle class="disc" cx="11.82" cy="12.18" r="8.5" fill="' + accent + '" mask="url(#moonPhaseMask)"/></svg>' +
    '<div class="word"><span>m</span><span>o</span><span>o</span><span>n</span></div></div>' +
    '<div class="foot"><div class="about"><div>Moon Miner<span> · in the editor</span></div><div class="status"></div></div><div class="percent"></div></div>' +
    '<div class="track"><div></div></div>';

  var root = document.documentElement;
  root.appendChild(splash);
  var find = function (name) { return splash.querySelector(name); };
  var parts = { shadow: find(".shadow"), disc: find(".disc"), earthshine: find(".earthshine"), moon: find(".mark svg"), rim: find(".rim"), foot: find(".foot"), status: find(".status"), percent: find(".percent"), bar: find(".track div") };
  var letters = splash.querySelectorAll(".word span");
  var starList = splash.querySelectorAll(".star");

  function draw(t) {
    var phase = ease((t - 0.15) / 0.9);
    parts.shadow.setAttribute("cx", lerp(11.82, 14.75, phase));
    parts.shadow.setAttribute("cy", lerp(12.18, 9.25, phase));
    parts.shadow.setAttribute("r", lerp(8.9, 7.425, phase));
    parts.disc.setAttribute("opacity", ease(t / 0.3));
    parts.earthshine.setAttribute("opacity", 0.07 * ease(t / 0.3));
    parts.rim.setAttribute("opacity", 0.07 + 0.18 * ease(t / 1.2));
    var pulse = t > 1.2 ? 0.5 + 0.5 * Math.sin((t - 1.2) * 2.2) : 0;
    parts.moon.style.filter = "drop-shadow(0 0 calc(var(--u) * " + (10 * phase + 4 * pulse).toFixed(2) + ") " + accent + ")";
    letters.forEach(function (letter, index) {
      var k = ease((t - 0.55 - index * 0.08) / 0.35);
      letter.style.opacity = k;
      letter.style.transform = "translateY(calc(var(--u) * " + (1 - k) * 10 + "))";
    });
    starList.forEach(function (star, index) {
      star.style.opacity = 0.12 + (index % 4) * 0.06 + 0.12 * Math.sin(t * (0.8 + (index % 3) * 0.5) + index);
    });
    parts.foot.style.opacity = ease((t - 0.35) / 0.4);

    var at = loadStart;
    var status = t >= loadEnd ? "Ready" : "Starting";
    steps.forEach(function (step) {
      if (t >= at && t < at + step[1]) {
        status = step[0] + (step[2] ? "  " + Math.floor(((t - at) / step[1]) * step[2]) + " / " + step[2] : "");
      }
      at += step[1];
    });
    parts.status.textContent = status;
    var percent = clamp((t - loadStart) / loadTime) * 100;
    parts.percent.textContent = Math.floor(percent) + " %";
    parts.bar.style.width = percent + "%";
    var fade = clamp((t - loadEnd - 0.15) / 0.4);
    splash.style.opacity = 1 - fade;
    splash.style.transform = "scale(" + (1 - 0.02 * fade) + ")";
    return fade >= 1;
  }

  var begin = performance.now();
  var ahead = still ? loadEnd - 1 : 0;
  function skip() {
    var now = (performance.now() - begin) / 1000 + ahead;
    ahead += Math.max(0, loadEnd + 0.15 - now);
  }
  function frame(now) {
    var t = Math.max(0, (now - begin) / 1000) + ahead;
    // Without motion, the last picture shows for a moment
    if (draw(still && t < loadEnd + 0.15 ? loadEnd : t)) {
      splash.remove();
      ["click", "keydown", "wheel", "touchmove"].forEach(function (name) { removeEventListener(name, skip); });
      return;
    }
    requestAnimationFrame(frame);
  }
  ["click", "keydown", "wheel", "touchmove"].forEach(function (name) { addEventListener(name, skip, { passive: true }); });
  draw(ahead);
  requestAnimationFrame(frame);
})();
