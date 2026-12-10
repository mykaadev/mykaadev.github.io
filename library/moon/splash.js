// The engine's splash screen: the crescent forms, the name rises and the loading steps run.
// It plays once over a page that opens with it, and again and again in each element with data-moon-splash.
(function () {
  var accent = "#86A9F4";
  var opening = document.currentScript && document.currentScript.hasAttribute("data-opening");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = [["Mounting engine content", 0.3], ["Reading project settings", 0.2], ["Registering assets", 0.9, 380], ["Preparing shaders", 0.5, 24], ["Loading the scene", 0.5], ["Opening the editor", 0.3]];
  var loadStart = 0.4;
  var loadTime = steps.reduce(function (sum, step) { return sum + step[1]; }, 0);
  var loadEnd = loadStart + loadTime;
  var made = 0;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { return 1 - Math.pow(1 - clamp(v), 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function starsHtml() {
    var html = "";
    for (var i = 0; i < 34; i++) {
      var size = i % 7 === 0 ? 3 : 1.5;
      html += '<span class="star" style="left:' + ((i * 197.3) % 596) / 6 + "%;top:" + ((i * 83.7 + (i % 5) * 31) % 160) / 2.5 + "%;width:" + size + "px;height:" + size + 'px"></span>';
    }
    return html;
  }

  // Fills host with the splash. The result draws it: draw(t, away, burst), where t is seconds since the start, away is
  // how far it has closed again from 0 to 1, and burst is the seconds since the moonlight last flared
  function build(host) {
    var id = "moonSplash" + made++;
    host.innerHTML = '<span class="stage"><span class="sky">' + starsHtml() + '<span class="comet"></span></span>' +
      '<svg class="ridge" viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'Fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191D25"/><stop offset="1" stop-color="#121419"/></linearGradient>' +
      '<linearGradient id="' + id + 'Rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86A9F4" stop-opacity="0"/><stop offset=".55" stop-color="#86A9F4"/><stop offset="1" stop-color="#86A9F4" stop-opacity=".6"/></linearGradient></defs>' +
      '<path d="M195 130C280 127 322 106 384 103S456 106 494 86S562 66 600 74L600 130Z" fill="url(#' + id + 'Fill)" opacity=".9"/>' +
      '<path class="rim" d="M195 130C280 127 322 106 384 103S456 106 494 86S562 66 600 74" fill="none" stroke="url(#' + id + 'Rim)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>' +
      '<span class="kind">OPENING PROJECT</span><span class="corner">0.1 · development · editor</span>' +
      '<span class="mark"><svg viewBox="3 3.5 18 18" aria-hidden="true"><defs><mask id="' + id + 'Phase" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle class="shadow" fill="#000"/></mask>' +
      '<radialGradient id="' + id + 'Flare"><stop offset="0" stop-color="#86A9F4" stop-opacity=".55"/><stop offset="1" stop-color="#86A9F4" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="flare" cx="11.82" cy="12.18" fill="url(#' + id + 'Flare)"/><circle class="wave" cx="11.82" cy="12.18" fill="none" stroke="' + accent + '" stroke-width=".3"/>' +
      '<circle class="earthshine" cx="11.82" cy="12.18" r="8.5" fill="' + accent + '"/><circle class="disc" cx="11.82" cy="12.18" r="8.5" fill="' + accent + '" mask="url(#' + id + 'Phase)"/></svg>' +
      '<span class="word"><span>m</span><span>o</span><span>o</span><span>n</span></span></span>' +
      '<span class="foot"><span class="about"><b>MyGame<span> · in the editor</span></b><span class="status"></span></span><span class="percent"></span></span>' +
      '<span class="track"><span></span></span></span>';

    var find = function (name) { return host.querySelector(name); };
    var shadow = find(".shadow"), disc = find(".disc"), earthshine = find(".earthshine"), moon = find(".mark svg"), rim = find(".rim"), flare = find(".flare"), wave = find(".wave");
    var foot = find(".foot"), percentText = find(".percent"), track = find(".track"), bar = find(".track span"), comet = find(".comet");
    var statuses = [find(".status")];
    if (host.dataset.status) {
      statuses.push(host.parentNode.querySelector(host.dataset.status));
    }
    var letters = host.querySelectorAll(".word span");
    var stars = host.querySelectorAll(".star");
    var flares = host.hasAttribute("data-moon-splash");

    return function draw(t, away, burst) {
      var stay = 1 - ease(away);
      var phase = ease((t - 0.15) / 0.9) * stay;
      shadow.setAttribute("cx", lerp(11.82, 14.75, phase));
      shadow.setAttribute("cy", lerp(12.18, 9.25, phase));
      shadow.setAttribute("r", lerp(8.9, 7.425, phase));
      disc.setAttribute("opacity", ease(t / 0.3));
      earthshine.setAttribute("opacity", 0.07 * ease(t / 0.3));
      var lit = flares && burst >= 0 ? Math.exp(-burst * 1.8) * ease(burst / 0.12) : 0;
      rim.setAttribute("opacity", 0.07 + 0.18 * ease(t / 1.2) + 0.75 * lit);
      flare.setAttribute("r", 14 + 12 * ease(burst / 1.2));
      flare.setAttribute("opacity", lit);
      wave.setAttribute("r", 8.5 + 22 * ease(burst / 1.6));
      wave.setAttribute("opacity", flares && burst >= 0 ? 0.7 * (1 - ease(burst / 1.6)) : 0);
      var pulse = t > 1.2 ? 0.5 + 0.5 * Math.sin((t - 1.2) * 2.2) : 0;
      moon.style.filter = "drop-shadow(0 0 calc(var(--m) * " + (10 * phase + 4 * pulse * stay + 8 * lit).toFixed(2) + ") " + accent + ")";
      letters.forEach(function (letter, index) {
        var k = ease((t - 0.55 - index * 0.08) / 0.35) * (1 - ease(away * 1.6 - index * 0.2));
        letter.style.opacity = k;
        letter.style.transform = "translateY(calc(var(--m) * " + (1 - k) * 10 + "))";
      });
      stars.forEach(function (star, index) {
        star.style.opacity = 0.12 + (index % 4) * 0.06 + 0.12 * Math.sin(t * (0.8 + (index % 3) * 0.5) + index) + 0.4 * lit;
      });
      var fall = (t - loadEnd - 1.6) / 0.9;
      comet.style.opacity = flares && fall > 0 && fall < 1 ? Math.sin(fall * Math.PI) : 0;
      comet.style.transform = "translateX(" + -260 * clamp(fall) + "px)";
      foot.style.opacity = ease((t - 0.35) / 0.4);

      var at = loadStart;
      var status = t >= loadEnd ? "Ready" : "Starting";
      steps.forEach(function (step) {
        if (t >= at && t < at + step[1]) {
          status = step[0] + (step[2] ? "  " + Math.floor(((t - at) / step[1]) * step[2]) + " / " + step[2] : "");
        }
        at += step[1];
      });
      statuses.forEach(function (element) {
        if (element.textContent !== status) {
          element.textContent = status;
        }
      });
      var percent = clamp((t - loadStart) / loadTime) * 100;
      percentText.textContent = Math.floor(percent) + " %";
      bar.style.width = percent + "%";
      track.style.opacity = stay;
    };
  }

  // Over the whole window, once: on the first visit and on each reload. A click, a key or a scroll skips it
  function playOver() {
    var seen = false;
    try {
      seen = sessionStorage.getItem("moon-splash") === "1";
      sessionStorage.setItem("moon-splash", "1");
    } catch (error) {}
    var entry = performance.getEntriesByType("navigation")[0];
    if (!(entry && entry.type === "reload") && (seen || location.hash.length > 1)) {
      return;
    }
    var splash = document.createElement("div");
    splash.className = "moon-splash moon-splash-window";
    splash.setAttribute("role", "img");
    splash.setAttribute("aria-label", "The splash screen of moon");
    var draw = build(splash);
    document.documentElement.appendChild(splash);

    var begin = performance.now();
    var ahead = still ? loadEnd - 1 : 0;
    var events = ["click", "keydown", "wheel", "touchmove"];
    function skip() {
      var now = (performance.now() - begin) / 1000 + ahead;
      ahead += Math.max(0, loadEnd + 0.15 - now);
    }
    function frame(now) {
      var t = Math.max(0, (now - begin) / 1000) + ahead;
      // Without motion, the last picture shows for a moment
      draw(still ? loadEnd : t, 0, -1);
      var fade = clamp((t - loadEnd - 0.15) / 0.4);
      splash.style.opacity = 1 - fade;
      splash.style.transform = still ? "" : "scale(" + (1 - 0.02 * fade) + ")";
      if (fade >= 1) {
        splash.remove();
        events.forEach(function (name) { removeEventListener(name, skip); });
        return;
      }
      requestAnimationFrame(frame);
    }
    events.forEach(function (name) { addEventListener(name, skip, { passive: true }); });
    draw(still ? loadEnd : 0, 0, -1);
    requestAnimationFrame(frame);
  }

  // Inside host, again and again while it is on the screen: it loads, the moonlight flares, it rests, and the moon wanes.
  // The pointer moves the sky, and flares the moon again
  function playIn(host) {
    var draw = build(host);
    if (still) {
      draw(loadEnd + 9, 0, -1);
      return;
    }
    var rest = 6;
    var close = 0.9;
    var t = 0, last = 0, flaredAt = loadEnd, visible = false;
    // Under the opening splash it rests, so the two never load at once, and flares as that one goes
    var covered = document.querySelector(".moon-splash-window") !== null;
    if (covered) {
      t = loadEnd;
    }
    function frame(now) {
      if (!visible) {
        return;
      }
      if (covered) {
        covered = document.querySelector(".moon-splash-window") !== null;
        last = now;
        draw(t, 0, -1);
        requestAnimationFrame(frame);
        return;
      }
      t += Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (t > loadEnd + rest + close) {
        t = 0;
        flaredAt = loadEnd;
      }
      draw(t, clamp((t - loadEnd - rest) / close), t - flaredAt);
      requestAnimationFrame(frame);
    }
    draw(t, 0, -1);
    new IntersectionObserver(function (entries) {
      var now = entries[entries.length - 1].isIntersecting;
      if (now && !visible) {
        last = performance.now();
        visible = true;
        requestAnimationFrame(frame);
      } else if (!now) {
        visible = false;
      }
    }, { threshold: 0.15 }).observe(host);

    var area = host.closest("a") || host;
    area.addEventListener("pointerenter", function () {
      if (t > loadEnd + 0.8 && t < loadEnd + rest - 1) {
        flaredAt = t;
      }
    });
    area.addEventListener("pointermove", function (event) {
      var box = host.getBoundingClientRect();
      host.style.setProperty("--px", ((event.clientX - box.left) / box.width - 0.5).toFixed(3) * 2);
      host.style.setProperty("--py", ((event.clientY - box.top) / box.height - 0.5).toFixed(3) * 2);
    });
    area.addEventListener("pointerleave", function () {
      host.style.setProperty("--px", 0);
      host.style.setProperty("--py", 0);
    });
  }

  function playAll() {
    document.querySelectorAll("[data-moon-splash]").forEach(playIn);
  }

  if (opening) {
    playOver();
    document.addEventListener("DOMContentLoaded", playAll);
  } else {
    playAll();
  }
})();
