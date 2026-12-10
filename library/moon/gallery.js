// The moon page's gallery: the large picture changes every data-seconds, and the two beside it are the ones that come
// next. It waits while pointed at, focused or zoomed, and for a while after the visitor picks a picture.
(function () {
  var gallery = document.querySelector(".moon-gallery");
  if (!gallery) {
    return;
  }
  var main = gallery.querySelector(".moon-gallery-main");
  var pictures = Array.prototype.slice.call(main.querySelectorAll("img"));
  var count = pictures.length;
  var current = 0;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seconds = Number(gallery.dataset.seconds) || 6;
  var changed = Date.now();
  var sides = [];
  var dots = [];

  function wrap(index) {
    return (index + count) % count;
  }

  function button(className, label, parent, onClick) {
    var made = document.createElement("button");
    made.type = "button";
    made.className = className;
    made.setAttribute("aria-label", label);
    made.addEventListener("click", function () {
      changed = Date.now() + seconds * 2000;
      onClick();
    });
    parent.appendChild(made);
    return made;
  }

  function show(index) {
    current = wrap(index);
    pictures.forEach(function (picture, at) {
      picture.classList.toggle("on", at === current);
    });
    dots.forEach(function (dot, at) {
      dot.setAttribute("aria-current", at === current);
    });
    sides.forEach(function (side, at) {
      var picture = pictures[wrap(current + at + 1)];
      side.firstChild.src = picture.src;
      side.setAttribute("aria-label", "Show: " + picture.alt);
    });
  }

  if (count < 2) {
    return;
  }

  [1, 2].forEach(function (step) {
    var side = button("moon-gallery-side", "", gallery, function () { show(current + step); });
    var picture = document.createElement("img");
    picture.alt = "";
    picture.className = "no-zoom";
    side.appendChild(picture);
    sides.push(side);
  });
  button("moon-gallery-arrow back", "Previous picture", main, function () { show(current - 1); }).textContent = "\u2039";
  button("moon-gallery-arrow next", "Next picture", main, function () { show(current + 1); }).textContent = "\u203a";
  var bar = document.createElement("div");
  bar.className = "moon-gallery-bar";
  main.appendChild(bar);
  pictures.forEach(function (picture, at) {
    dots.push(button("", picture.alt, bar, function () { show(at); }));
  });
  show(0);

  // A swipe moves to the next picture or the one before
  var startX = null;
  main.addEventListener("touchstart", function (event) { startX = event.touches[0].clientX; }, { passive: true });
  main.addEventListener("touchend", function (event) {
    var moved = event.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 40) {
      changed = Date.now() + seconds * 2000;
      show(current + (moved < 0 ? 1 : -1));
    }
  });

  setInterval(function () {
    var busy = document.hidden || gallery.matches(":hover") || gallery.querySelector(":focus-visible") ||
      document.body.classList.contains("media-zoom-open");
    if (!still && !busy && Date.now() - changed >= seconds * 1000) {
      changed = Date.now();
      show(current + 1);
    }
  }, 500);
})();
