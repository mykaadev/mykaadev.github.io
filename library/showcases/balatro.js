// Balatro and the Skinner Box article showcases. Each figure keeps plain HTML that reads well without this file.
//   .bx-skinner  cumulative record of a pigeon on four schedules of reinforcement, with extinction
//   .bx-slot     slot machine with near misses and losses disguised as wins, casino or honest feedback
//   .bx-map      games placed by where the luck happens and what is at stake
//   .bx-hand     the same poker draw with output randomness or input randomness, scored chips times mult
(function () {
  "use strict";

  if (!window.NsShowcase) {
    return;
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function clamp(value, low, high) {
    return value < low ? low : (value > high ? high : value);
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function svg(tag, attributes, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attributes || {}).forEach(function (name) {
      node.setAttribute(name, attributes[name]);
    });
    if (parent) {
      parent.appendChild(node);
    }
    return node;
  }

  function svgText(text, attributes, parent) {
    var node = svg("text", attributes, parent);
    node.textContent = text;
    return node;
  }

  function makeButton(label, className) {
    var node = make("button", "bx-btn" + (className ? " " + className : ""), label);
    node.type = "button";
    return node;
  }

  // A row of buttons where one is pressed at a time
  function makeToggle(labelText, options, onPick) {
    var group = make("div", "bx-toggle");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", labelText);
    group.appendChild(make("span", "bx-toggle-label", labelText));
    var buttons = options.map(function (option) {
      var node = makeButton(option.label);
      node.setAttribute("aria-pressed", "false");
      node.addEventListener("click", function () {
        pick(option.value);
        onPick(option.value);
      });
      group.appendChild(node);
      return { node: node, value: option.value };
    });
    function pick(value) {
      buttons.forEach(function (button) {
        button.node.setAttribute("aria-pressed", button.value === value ? "true" : "false");
      });
    }
    return { node: group, pick: pick };
  }

  // Small seeded random generator, so one run can be drawn again in the same way
  function mulberry32(seed) {
    var state = seed >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newSeed() {
    return Math.floor(Math.random() * 4294967295);
  }

  function hideFallback(root) {
    var fallback = root.querySelector(".bx-fallback");
    if (fallback) {
      fallback.hidden = true;
    }
  }

  // Calls onVisible one time when the root comes into view, or now when that is not possible
  function whenVisible(root, onVisible) {
    if (window.IntersectionObserver && !reduceMotion) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          observer.disconnect();
          onVisible();
        }
      }, { threshold: 0.4 });
      observer.observe(root);
    } else {
      onVisible();
    }
  }

  // ---------------------------------------------------------------------------
  // .bx-skinner: cumulative record on four schedules of reinforcement
  // ---------------------------------------------------------------------------
  var SK_TICKS = 900;
  var SK_FOOD_END = 450;
  var SK_MAX = 640;
  var SK_TIME = 3200;
  var SK_LEFT = 46;
  var SK_TOP = 14;
  var SK_WIDTH = 460;
  var SK_HEIGHT = 250;

  // Peck chance for each tick, and how fast the habit fades when the food stops
  var SCHEDULES = {
    fr: { short: "FR 10", decay: 0.988 },
    fi: { short: "FI 30 s", decay: 0.99 },
    vr: { short: "VR 10", decay: 0.9985 },
    vi: { short: "VI 30 s", decay: 0.9975 }
  };

  function simulateSchedule(key, seed) {
    var random = mulberry32(seed);
    var pecks = 0;
    var since = 0;
    var count = 0;
    var strength = 1;
    var armed = false;
    var nextArm = -Math.log(1 - random()) * 60;
    var totals = [];
    var foods = [];
    for (var t = 0; t < SK_TICKS; t++) {
      var food = t < SK_FOOD_END;
      var chance;
      if (key === "fr") {
        chance = since < 14 ? 0 : 0.7;
      } else if (key === "fi") {
        chance = 0.78 * Math.pow(Math.min(1, since / 60), 2.5);
      } else if (key === "vr") {
        chance = 0.75;
      } else {
        chance = 0.4;
      }
      if (!food) {
        strength *= SCHEDULES[key].decay;
        chance *= strength;
      }
      since += 1;
      if (key === "vi" && t >= nextArm) {
        armed = true;
      }
      if (random() < chance) {
        pecks += 1;
        count += 1;
        if (food) {
          var reward = false;
          if (key === "fr") {
            reward = count >= 10;
          } else if (key === "fi") {
            reward = since >= 60;
          } else if (key === "vr") {
            reward = random() < 0.1;
          } else {
            reward = armed;
          }
          if (reward) {
            foods.push({ t: t, pecks: pecks });
            since = 0;
            count = 0;
            armed = false;
            nextArm = t + (-Math.log(1 - random()) * 60);
          }
        }
      }
      totals.push(pecks);
    }
    return { totals: totals, foods: foods };
  }

  function skX(tick) {
    return SK_LEFT + tick / SK_TICKS * SK_WIDTH;
  }

  function skY(pecks) {
    return SK_TOP + SK_HEIGHT - Math.min(pecks, SK_MAX) / SK_MAX * SK_HEIGHT;
  }

  window.NsShowcase.register(".bx-skinner", function (root) {
    var list = root.querySelector("ul");
    var items = list ? Array.prototype.slice.call(list.querySelectorAll("li[data-schedule]")) : [];
    if (items.length === 0) {
      throw new Error("no schedules");
    }
    var texts = {};
    var names = {};
    items.forEach(function (item) {
      var name = item.querySelector("b");
      names[item.dataset.schedule] = name ? name.textContent : item.dataset.schedule;
      texts[item.dataset.schedule] = item.textContent.replace(names[item.dataset.schedule], "").trim();
    });
    list.hidden = true;

    var board = make("div", "bx-skinner-board");
    var chart = svg("svg", { viewBox: "0 0 520 300", "class": "bx-skinner-svg", "aria-hidden": "true", focusable: "false" });
    board.appendChild(chart);

    svg("rect", { x: SK_LEFT, y: SK_TOP, width: SK_WIDTH, height: SK_HEIGHT, "class": "bx-chart-back" }, chart);
    svg("rect", { x: skX(SK_FOOD_END), y: SK_TOP, width: SK_WIDTH / 2, height: SK_HEIGHT, "class": "bx-skinner-dry" }, chart);
    [160, 320, 480].forEach(function (value) {
      svg("line", { x1: SK_LEFT, x2: SK_LEFT + SK_WIDTH, y1: skY(value), y2: skY(value), "class": "bx-grid" }, chart);
      svgText(String(value), { x: SK_LEFT - 6, y: skY(value) + 4, "text-anchor": "end", "class": "bx-axis-small" }, chart);
    });
    svg("line", { x1: skX(SK_FOOD_END), x2: skX(SK_FOOD_END), y1: SK_TOP, y2: SK_TOP + SK_HEIGHT, "class": "bx-skinner-stop" }, chart);
    svgText("Food", { x: skX(SK_FOOD_END / 2), y: SK_TOP + SK_HEIGHT + 18, "text-anchor": "middle", "class": "bx-axis" }, chart);
    svgText("No food", { x: skX(SK_FOOD_END * 1.5), y: SK_TOP + SK_HEIGHT + 18, "text-anchor": "middle", "class": "bx-axis" }, chart);
    svgText("Total pecks", { x: 0, y: 0, "text-anchor": "end", "class": "bx-axis", transform: "translate(12 " + SK_TOP + ") rotate(-90)" }, chart);

    var ghostLayer = svg("g", {}, chart);
    var ghosts = {};
    var line = svg("polyline", { "class": "bx-skinner-line", points: "" }, chart);
    var foodLayer = svg("g", {}, chart);
    var pen = svg("circle", { r: "4.5", "class": "bx-skinner-pen", cx: skX(0), cy: skY(0) }, chart);

    var side = make("div", "bx-side");
    var current = root.dataset.start && SCHEDULES[root.dataset.start] ? root.dataset.start : "fr";
    var toggle = makeToggle("Schedule", Object.keys(SCHEDULES).map(function (key) {
      return { label: names[key] || key, value: key };
    }), function (value) {
      current = value;
      play();
    });
    side.appendChild(toggle.node);
    var about = make("p", "bx-about");
    side.appendChild(about);
    var replay = makeButton("Run again");
    side.appendChild(replay);
    var readout = make("p", "bx-readout");
    readout.setAttribute("aria-live", "polite");
    side.appendChild(readout);
    var table = make("div", "bx-skinner-table");
    var rows = {};
    Object.keys(SCHEDULES).forEach(function (key) {
      var row = make("div", "bx-bar-row");
      row.appendChild(make("span", "bx-bar-name", SCHEDULES[key].short));
      var bar = make("span", "bx-bar");
      var fill = make("span");
      bar.appendChild(fill);
      row.appendChild(bar);
      var value = make("span", "bx-bar-value", "-");
      row.appendChild(value);
      table.appendChild(row);
      rows[key] = { row: row, fill: fill, value: value };
    });
    side.appendChild(make("p", "bx-hint", "Pecks after the food stopped, for each schedule you ran."));
    side.appendChild(table);
    board.appendChild(side);
    root.appendChild(board);

    var frame = 0;

    function pointsOf(totals, count) {
      var points = [];
      var step = 3;
      for (var i = 0; i <= count; i += step) {
        points.push(skX(i).toFixed(1) + "," + skY(totals[i]).toFixed(1));
      }
      points.push(skX(count).toFixed(1) + "," + skY(totals[count]).toFixed(1));
      return points.join(" ");
    }

    function draw(run, count) {
      line.setAttribute("points", pointsOf(run.totals, count));
      pen.setAttribute("cx", skX(count).toFixed(1));
      pen.setAttribute("cy", skY(run.totals[count]).toFixed(1));
      while (foodLayer.firstChild) {
        foodLayer.removeChild(foodLayer.firstChild);
      }
      run.foods.forEach(function (food) {
        if (food.t <= count) {
          var x = skX(food.t);
          var y = skY(food.pecks);
          svg("line", { x1: x, x2: x + 5, y1: y, y2: y + 6, "class": "bx-skinner-food" }, foodLayer);
        }
      });
      var during = run.totals[Math.min(count, SK_FOOD_END - 1)];
      if (count < SK_FOOD_END) {
        readout.textContent = "Food so far: " + run.foods.filter(function (food) { return food.t <= count; }).length + ". Pecks: " + run.totals[count] + ".";
      } else {
        readout.textContent = "Pecks with food: " + during + ". After the food stopped: " + (run.totals[count] - during) + ".";
      }
    }

    function finish(key, run) {
      var after = run.totals[SK_TICKS - 1] - run.totals[SK_FOOD_END - 1];
      rows[key].value.textContent = String(after);
      rows[key].fill.style.width = clamp(after / 320 * 100, 0, 100).toFixed(1) + "%";
      if (!ghosts[key]) {
        ghosts[key] = svg("polyline", { "class": "bx-skinner-ghost", points: "" }, ghostLayer);
      }
      ghosts[key].setAttribute("points", pointsOf(run.totals, SK_TICKS - 1));
    }

    function play() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      var key = current;
      toggle.pick(key);
      about.textContent = texts[key] || "";
      Object.keys(rows).forEach(function (other) {
        rows[other].row.classList.toggle("is-top", other === key);
      });
      Object.keys(ghosts).forEach(function (other) {
        ghosts[other].style.display = other === key ? "none" : "";
      });
      var run = simulateSchedule(key, newSeed());
      if (reduceMotion) {
        draw(run, SK_TICKS - 1);
        finish(key, run);
        return;
      }
      var begin = null;
      function tick(now) {
        if (begin === null) {
          begin = now;
        }
        var count = Math.min(SK_TICKS - 1, Math.floor((now - begin) / SK_TIME * SK_TICKS));
        draw(run, count);
        if (count < SK_TICKS - 1) {
          frame = requestAnimationFrame(tick);
        } else {
          frame = 0;
          finish(key, run);
        }
      }
      frame = requestAnimationFrame(tick);
    }

    replay.addEventListener("click", play);
    toggle.pick(current);
    about.textContent = texts[current] || "";
    whenVisible(root, play);
  });

  // ---------------------------------------------------------------------------
  // .bx-slot: slot machine, casino feedback against honest feedback
  // ---------------------------------------------------------------------------
  var SLOT_BET = 5;
  var SLOT_START = 100;
  var SLOT_SYMBOLS = ["7", "★", "◆", "♥", "♣", "●"];
  // Chance and payout of each result. The return to player is about 91%.
  var SLOT_TABLE = [
    { chance: 0.015, pay: 100, line: ["7", "7", "7"] },
    { chance: 0.04, pay: 25, line: ["★", "★", "★"] },
    { chance: 0.1, pay: 10, line: ["◆", "◆", "◆"] },
    { chance: 0.12, pay: 4, line: ["♥", "♥", null] },
    { chance: 0.28, pay: 2, line: ["♣", null, null] },
    { chance: 0.445, pay: 0, line: null }
  ];

  function slotOutcome(random) {
    var roll = random();
    for (var i = 0; i < SLOT_TABLE.length; i++) {
      roll -= SLOT_TABLE[i].chance;
      if (roll < 0) {
        return SLOT_TABLE[i];
      }
    }
    return SLOT_TABLE[SLOT_TABLE.length - 1];
  }

  function randomSymbol(random, avoid) {
    var symbol;
    do {
      symbol = SLOT_SYMBOLS[Math.floor(random() * SLOT_SYMBOLS.length)];
    } while (avoid.indexOf(symbol) >= 0);
    return symbol;
  }

  // Three rows for each reel: above the line, on the line, below the line
  function slotReels(outcome, random, nearMiss) {
    var middle;
    if (outcome.line) {
      middle = outcome.line.map(function (symbol, index) {
        return symbol || randomSymbol(random, [outcome.line[0], index === 2 ? "♥" : "♣"]);
      });
    } else if (nearMiss) {
      middle = ["7", "7", randomSymbol(random, ["7"])];
    } else {
      // A losing line: no clubs on the first reel, and no three of a kind
      var first = randomSymbol(random, ["♣"]);
      var second = randomSymbol(random, ["♣"]);
      var third = randomSymbol(random, first === second ? [first] : []);
      middle = [first, first === "♥" && second === "♥" ? "●" : second, third];
    }
    return middle.map(function (symbol, index) {
      var above = randomSymbol(random, []);
      var below = randomSymbol(random, []);
      if (nearMiss && !outcome.line && index === 2) {
        above = "7";
      }
      return [above, symbol, below];
    });
  }

  window.NsShowcase.register(".bx-slot", function (root) {
    hideFallback(root);
    var random = mulberry32(newSeed());
    var board = make("div", "bx-slot-board");

    var machine = make("div", "bx-slot-machine");
    var window_ = make("div", "bx-slot-window");
    var reelNodes = [0, 1, 2].map(function () {
      var reel = make("div", "bx-slot-reel");
      var cells = [0, 1, 2].map(function (row) {
        var cell = make("span", "bx-slot-cell" + (row === 1 ? " is-line" : ""), "7");
        reel.appendChild(cell);
        return cell;
      });
      window_.appendChild(reel);
      return cells;
    });
    machine.appendChild(window_);
    var banner = make("p", "bx-slot-banner", "Press spin");
    banner.setAttribute("aria-live", "polite");
    machine.appendChild(banner);
    var buttons = make("div", "bx-row");
    var spinButton = makeButton("Spin (5 credits)", "bx-btn-main");
    var autoButton = makeButton("Spin 50 times");
    var resetButton = makeButton("Reset", "bx-btn-quiet");
    buttons.appendChild(spinButton);
    buttons.appendChild(autoButton);
    buttons.appendChild(resetButton);
    machine.appendChild(buttons);
    board.appendChild(machine);

    var side = make("div", "bx-side");
    var mode = "casino";
    var toggle = makeToggle("Feedback", [{ label: "Casino", value: "casino" }, { label: "Honest", value: "honest" }], function (value) {
      mode = value;
      root.classList.toggle("is-honest", mode === "honest");
      banner.textContent = mode === "honest" ? "Honest mode: the real result of each spin" : "Casino mode: every payout is a win";
      banner.className = "bx-slot-banner";
    });
    side.appendChild(toggle.node);
    var stats = make("dl", "bx-stats");
    var statNodes = {};
    [["spins", "Spins"], ["party", "Celebrations"], ["wins", "Real wins"], ["near", "Near misses"], ["balance", "Balance"], ["rtp", "Returned"]].forEach(function (pair) {
      var wrap = make("div", "bx-stat is-" + pair[0]);
      wrap.appendChild(make("dt", "", pair[1]));
      var value = make("dd", "", "0");
      wrap.appendChild(value);
      stats.appendChild(wrap);
      statNodes[pair[0]] = value;
    });
    side.appendChild(stats);
    var spark = svg("svg", { viewBox: "0 0 240 70", "class": "bx-slot-spark", "aria-hidden": "true", focusable: "false" });
    svg("line", { x1: 0, x2: 240, y1: 35, y2: 35, "class": "bx-slot-start" }, spark);
    var sparkLine = svg("polyline", { points: "", "class": "bx-slot-line" }, spark);
    side.appendChild(make("p", "bx-toggle-label", "Balance over time"));
    side.appendChild(spark);
    side.appendChild(make("p", "bx-hint", "A real win pays more than the 5 credit bet. Count the celebrations, then look at the balance."));
    board.appendChild(side);
    root.appendChild(board);

    var state;
    var spinTimer = 0;

    function reset() {
      if (spinTimer) {
        clearInterval(spinTimer);
        spinTimer = 0;
        root.classList.remove("is-spinning");
      }
      state ={ spins: 0, party: 0, wins: 0, near: 0, balance: SLOT_START, paid: 0, history: [SLOT_START] };
      banner.textContent = "Press spin";
      banner.className = "bx-slot-banner";
      update();
    }

    function update() {
      statNodes.spins.textContent = String(state.spins);
      statNodes.party.textContent = String(state.party);
      statNodes.wins.textContent = String(state.wins);
      statNodes.near.textContent = String(state.near);
      statNodes.balance.textContent = String(state.balance);
      statNodes.rtp.textContent = state.spins ? Math.round(state.paid / (state.spins * SLOT_BET) * 100) + "%" : "-";
      var history = state.history;
      var low = Math.min.apply(null, history.concat([SLOT_START - 60]));
      var high = Math.max.apply(null, history.concat([SLOT_START + 60]));
      var span = Math.max(1, high - low);
      sparkLine.setAttribute("points", history.map(function (value, index) {
        var x = history.length > 1 ? index / (history.length - 1) * 240 : 0;
        return x.toFixed(1) + "," + (66 - (value - low) / span * 62).toFixed(1);
      }).join(" "));
      spark.querySelector(".bx-slot-start").setAttribute("y1", (66 - (SLOT_START - low) / span * 62).toFixed(1));
      spark.querySelector(".bx-slot-start").setAttribute("y2", (66 - (SLOT_START - low) / span * 62).toFixed(1));
    }

    function showReels(reels) {
      reels.forEach(function (rows, reelIndex) {
        rows.forEach(function (symbol, rowIndex) {
          var cell = reelNodes[reelIndex][rowIndex];
          cell.textContent = symbol;
          cell.classList.toggle("is-seven", symbol === "7");
        });
      });
    }

    function spinOnce() {
      if (state.balance < SLOT_BET) {
        banner.textContent = "Out of credits. That is the only stop signal a slot machine has.";
        banner.className = "bx-slot-banner is-empty";
        return null;
      }
      var outcome = slotOutcome(random);
      // Casino mode shows a near miss on a third of the losing spins
      var nearMiss = mode === "casino" && outcome.pay === 0 && random() < 0.35;
      state.spins += 1;
      state.balance += outcome.pay - SLOT_BET;
      state.paid += outcome.pay;
      if (outcome.pay > SLOT_BET) {
        state.wins += 1;
      }
      if (outcome.pay > 0 && mode === "casino") {
        state.party += 1;
      } else if (outcome.pay > SLOT_BET) {
        state.party += 1;
      }
      if (nearMiss) {
        state.near += 1;
      }
      state.history.push(state.balance);
      return { outcome: outcome, reels: slotReels(outcome, random, nearMiss), nearMiss: nearMiss };
    }

    function announce(result) {
      var pay = result.outcome.pay;
      var net = pay - SLOT_BET;
      var text;
      var className = "bx-slot-banner";
      if (mode === "casino") {
        if (pay >= 100) {
          text = "JACKPOT! +" + pay;
          className += " is-party is-big";
        } else if (pay > 0) {
          text = "WIN! +" + pay;
          className += " is-party";
        } else if (result.nearMiss) {
          text = "So close!";
          className += " is-near";
        } else {
          text = "Spin again!";
        }
      } else if (net > 0) {
        text = "Won " + net + " (paid " + pay + " on a bet of " + SLOT_BET + ")";
        className += " is-win";
      } else if (pay > 0) {
        text = "Lost " + (-net) + " (paid " + pay + " on a bet of " + SLOT_BET + ")";
        className += " is-loss";
      } else {
        text = "Lost " + SLOT_BET;
        className += " is-loss";
      }
      banner.textContent = text;
      banner.className = className;
    }

    function spin() {
      if (spinTimer) {
        return;
      }
      var result = spinOnce();
      if (!result) {
        return;
      }
      if (reduceMotion) {
        showReels(result.reels);
        announce(result);
        update();
        return;
      }
      root.classList.add("is-spinning");
      banner.textContent = "...";
      banner.className = "bx-slot-banner";
      var frames = 0;
      spinTimer = setInterval(function () {
        frames += 1;
        showReels(result.reels.map(function (rows, index) {
          return frames > 6 + index * 3 ? rows : [randomSymbol(random, []), randomSymbol(random, []), randomSymbol(random, [])];
        }));
        if (frames > 12) {
          clearInterval(spinTimer);
          spinTimer = 0;
          root.classList.remove("is-spinning");
          showReels(result.reels);
          announce(result);
          update();
        }
      }, 45);
    }

    function spinMany() {
      if (spinTimer) {
        return;
      }
      var last = null;
      for (var i = 0; i < 50; i++) {
        var result = spinOnce();
        if (!result) {
          break;
        }
        last = result;
      }
      if (last) {
        showReels(last.reels);
        announce(last);
      }
      update();
    }

    spinButton.addEventListener("click", spin);
    autoButton.addEventListener("click", spinMany);
    resetButton.addEventListener("click", reset);
    toggle.pick(mode);
    showReels([["♥", "7", "◆"], ["♣", "7", "★"], ["7", "●", "♥"]]);
    reset();
  });

  // ---------------------------------------------------------------------------
  // .bx-map: where the luck happens, and what is at stake
  // ---------------------------------------------------------------------------
  var MAP_SIZE = 300;
  var MAP_PAD = 30;

  window.NsShowcase.register(".bx-map", function (root) {
    var list = root.querySelector("ul");
    var items = list ? Array.prototype.slice.call(list.querySelectorAll("li[data-x]")) : [];
    if (items.length === 0) {
      throw new Error("no games");
    }
    list.hidden = true;

    var games = items.map(function (item) {
      var name = item.querySelector("b");
      var title = name ? name.textContent : "";
      return {
        id: item.dataset.id || title,
        title: title,
        text: item.textContent.replace(title, "").trim(),
        x: Number(item.dataset.x) || 0,
        y: Number(item.dataset.y) || 0
      };
    });

    function px(value) {
      return MAP_PAD + (value + 1) / 2 * MAP_SIZE;
    }
    function py(value) {
      return MAP_PAD + (1 - value) / 2 * MAP_SIZE;
    }

    var board = make("div", "bx-map-board");
    var chart = svg("svg", { viewBox: "0 0 " + (MAP_SIZE + MAP_PAD * 2) + " " + (MAP_SIZE + MAP_PAD * 2), "class": "bx-map-svg", role: "group", "aria-label": "Games placed by kind of randomness and stake" });
    board.appendChild(chart);
    svg("rect", { x: px(-1), y: py(1), width: MAP_SIZE, height: MAP_SIZE, "class": "bx-chart-back" }, chart);
    svg("rect", { x: px(-1), y: py(1), width: MAP_SIZE, height: MAP_SIZE / 2, "class": "bx-map-money" }, chart);
    svg("line", { x1: px(0), x2: px(0), y1: py(1), y2: py(-1), "class": "bx-grid" }, chart);
    svg("line", { x1: px(-1), x2: px(1), y1: py(0), y2: py(0), "class": "bx-grid" }, chart);
    svgText(root.dataset.xLow || "", { x: px(-1), y: py(-1) + 20, "class": "bx-axis-small" }, chart);
    svgText(root.dataset.xHigh || "", { x: px(1), y: py(-1) + 20, "text-anchor": "end", "class": "bx-axis-small" }, chart);
    svgText(root.dataset.yHigh || "", { x: px(-1), y: py(1) - 10, "class": "bx-axis-small" }, chart);
    svgText(root.dataset.yLow || "", { x: 0, y: 0, "text-anchor": "start", "class": "bx-axis-small", transform: "translate(" + (px(-1) - 10) + " " + py(-1) + ") rotate(-90)" }, chart);

    var side = make("div", "bx-side");
    var title = make("p", "bx-readout");
    title.setAttribute("aria-live", "polite");
    var about = make("p", "bx-about");
    side.appendChild(title);
    side.appendChild(about);
    var picker = make("div", "bx-map-list");
    side.appendChild(picker);
    side.appendChild(make("p", "bx-hint", "The top half has real money in it. Balatro and the slot machine wear the same look and sit in opposite corners."));
    board.appendChild(side);
    root.appendChild(board);

    var dots = {};
    var chips = {};
    games.forEach(function (game) {
      var group = svg("g", { "class": "bx-map-dot", tabindex: "0", role: "button", "aria-label": game.title }, chart);
      svg("circle", { cx: px(game.x), cy: py(game.y), r: "8" }, group);
      var right = game.x < 0.5;
      svgText(game.title, { x: px(game.x) + (right ? 13 : -13), y: py(game.y) + 4, "text-anchor": right ? "start" : "end" }, group);
      group.addEventListener("click", function () {
        select(game.id);
      });
      group.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select(game.id);
        }
      });
      dots[game.id] = group;
      var chip = makeButton(game.title);
      chip.setAttribute("aria-pressed", "false");
      chip.addEventListener("click", function () {
        select(game.id);
      });
      picker.appendChild(chip);
      chips[game.id] = chip;
    });

    function select(id) {
      games.forEach(function (game) {
        var on = game.id === id;
        dots[game.id].classList.toggle("is-on", on);
        chips[game.id].setAttribute("aria-pressed", on ? "true" : "false");
        if (on) {
          title.textContent = game.title;
          about.textContent = game.text;
          // Draw the chosen dot last, so it stays on top
          dots[game.id].parentNode.appendChild(dots[game.id]);
        }
      });
    }

    select(root.dataset.start && dots[root.dataset.start] ? root.dataset.start : games[0].id);
  });

  // ---------------------------------------------------------------------------
  // .bx-hand: one poker draw, output randomness against input randomness
  // ---------------------------------------------------------------------------
  var SUITS = [
    { mark: "♠", red: false },
    { mark: "♥", red: true },
    { mark: "♦", red: true },
    { mark: "♣", red: false }
  ];
  var RANK_NAMES = ["", "", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
  // Base chips and mult of each poker hand, from Balatro at level 1
  var HANDS = {
    straightFlush: { name: "Straight flush", chips: 100, mult: 8 },
    four: { name: "Four of a kind", chips: 60, mult: 7 },
    fullHouse: { name: "Full house", chips: 40, mult: 4 },
    flush: { name: "Flush", chips: 35, mult: 4 },
    straight: { name: "Straight", chips: 30, mult: 4 },
    three: { name: "Three of a kind", chips: 30, mult: 3 },
    twoPair: { name: "Two pair", chips: 20, mult: 2 },
    pair: { name: "Pair", chips: 10, mult: 2 },
    high: { name: "High card", chips: 5, mult: 1 }
  };
  var DRAW_SIZE = 8;
  var PLAY_SIZE = 5;

  function cardChips(card) {
    if (card.rank === 14) {
      return 11;
    }
    return card.rank > 10 ? 10 : card.rank;
  }

  function cardName(card) {
    return RANK_NAMES[card.rank] + SUITS[card.suit].mark;
  }

  // Finds the poker hand in the played cards, and the cards that score
  function evaluate(cards) {
    var byRank = {};
    cards.forEach(function (card) {
      (byRank[card.rank] = byRank[card.rank] || []).push(card);
    });
    var groups = Object.keys(byRank).map(function (rank) {
      return byRank[rank];
    }).sort(function (a, b) {
      return b.length - a.length || b[0].rank - a[0].rank;
    });
    var flush = cards.length === 5 && cards.every(function (card) {
      return card.suit === cards[0].suit;
    });
    var straight = false;
    if (cards.length === 5 && groups.length === 5) {
      var ranks = cards.map(function (card) {
        return card.rank;
      }).sort(function (a, b) {
        return a - b;
      });
      straight = ranks[4] - ranks[0] === 4 || ranks.join(",") === "2,3,4,5,14";
    }
    if (straight && flush) {
      return { hand: HANDS.straightFlush, scoring: cards };
    }
    if (groups[0].length === 4) {
      return { hand: HANDS.four, scoring: groups[0] };
    }
    if (groups[0].length === 3 && groups[1] && groups[1].length >= 2) {
      return { hand: HANDS.fullHouse, scoring: groups[0].concat(groups[1]) };
    }
    if (flush) {
      return { hand: HANDS.flush, scoring: cards };
    }
    if (straight) {
      return { hand: HANDS.straight, scoring: cards };
    }
    if (groups[0].length === 3) {
      return { hand: HANDS.three, scoring: groups[0] };
    }
    if (groups[0].length === 2 && groups[1] && groups[1].length === 2) {
      return { hand: HANDS.twoPair, scoring: groups[0].concat(groups[1]) };
    }
    if (groups[0].length === 2) {
      return { hand: HANDS.pair, scoring: groups[0] };
    }
    var top = cards.slice().sort(function (a, b) {
      return b.rank - a.rank;
    });
    return { hand: HANDS.high, scoring: [top[0]] };
  }

  function score(cards) {
    var result = evaluate(cards);
    var chips = result.hand.chips + result.scoring.reduce(function (sum, card) {
      return sum + cardChips(card);
    }, 0);
    result.chips = chips;
    result.total = chips * result.hand.mult;
    return result;
  }

  // Tries every set of one to five cards from the draw
  function bestPlay(draw) {
    var best = null;
    var count = draw.length;
    for (var mask = 1; mask < (1 << count); mask++) {
      var picked = [];
      for (var i = 0; i < count; i++) {
        if (mask & (1 << i)) {
          picked.push(draw[i]);
        }
      }
      if (picked.length > PLAY_SIZE) {
        continue;
      }
      var result = score(picked);
      if (!best || result.total > best.total) {
        best = result;
        best.cards = picked;
      }
    }
    return best;
  }

  function dealCards(random) {
    var deck = [];
    for (var suit = 0; suit < 4; suit++) {
      for (var rank = 2; rank <= 14; rank++) {
        deck.push({ rank: rank, suit: suit });
      }
    }
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var swap = deck[i];
      deck[i] = deck[j];
      deck[j] = swap;
    }
    return deck.slice(0, DRAW_SIZE).sort(function (a, b) {
      return b.rank - a.rank || a.suit - b.suit;
    });
  }

  window.NsShowcase.register(".bx-hand", function (root) {
    hideFallback(root);
    var random = mulberry32(newSeed());

    var board = make("div", "bx-hand-board");
    var table = make("div", "bx-hand-table");
    var cardRow = make("div", "bx-cards");
    cardRow.setAttribute("role", "group");
    cardRow.setAttribute("aria-label", "Your draw");
    table.appendChild(cardRow);

    var scoreBox = make("div", "bx-score");
    var handName = make("p", "bx-score-hand", "-");
    var line = make("p", "bx-score-line");
    var chipsNode = make("span", "bx-score-chips", "0");
    var multNode = make("span", "bx-score-mult", "0");
    line.appendChild(chipsNode);
    line.appendChild(make("span", "bx-score-times", "×"));
    line.appendChild(multNode);
    var totalNode = make("p", "bx-score-total", "0");
    totalNode.setAttribute("aria-live", "polite");
    scoreBox.appendChild(handName);
    scoreBox.appendChild(line);
    scoreBox.appendChild(totalNode);
    table.appendChild(scoreBox);

    var buttons = make("div", "bx-row");
    var playButton = makeButton("Play hand", "bx-btn-main");
    var dealButton = makeButton("New draw");
    buttons.appendChild(playButton);
    buttons.appendChild(dealButton);
    table.appendChild(buttons);
    var best = make("p", "bx-hand-best");
    table.appendChild(best);
    board.appendChild(table);

    var side = make("div", "bx-side");
    var mode = root.dataset.start === "input" ? "input" : "output";
    var toggle = makeToggle("Randomness", [{ label: "Output: the machine picks", value: "output" }, { label: "Input: you pick", value: "input" }], function (value) {
      mode = value;
      deal();
    });
    side.appendChild(toggle.node);
    var about = make("p", "bx-about");
    side.appendChild(about);
    var stats = make("dl", "bx-stats");
    var statNodes = {};
    [["output", "Machine average"], ["input", "Your average"], ["share", "Your share of best"]].forEach(function (pair) {
      var wrap = make("div", "bx-stat");
      wrap.appendChild(make("dt", "", pair[1]));
      var value = make("dd", "", "-");
      wrap.appendChild(value);
      stats.appendChild(wrap);
      statNodes[pair[0]] = value;
    });
    side.appendChild(stats);
    side.appendChild(make("p", "bx-hint", "Play a few hands in each mode. Watch how a missed hand feels different when the choice was yours."));
    board.appendChild(side);
    root.appendChild(board);

    var totals = { output: { sum: 0, plays: 0 }, input: { sum: 0, plays: 0, best: 0 } };
    var draw = [];
    var picked = [];
    var played = false;
    var timers = [];
    var cardNodes = [];

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function updateStats() {
      statNodes.output.textContent = totals.output.plays ? String(Math.round(totals.output.sum / totals.output.plays)) : "-";
      statNodes.input.textContent = totals.input.plays ? String(Math.round(totals.input.sum / totals.input.plays)) : "-";
      statNodes.share.textContent = totals.input.best ? Math.round(totals.input.sum / totals.input.best * 100) + "%" : "-";
    }

    function renderCards() {
      while (cardRow.firstChild) {
        cardRow.removeChild(cardRow.firstChild);
      }
      cardNodes = draw.map(function (card, index) {
        var node = make("button", "bx-card" + (SUITS[card.suit].red ? " is-red" : ""));
        node.type = "button";
        node.appendChild(make("span", "bx-card-rank", RANK_NAMES[card.rank]));
        node.appendChild(make("span", "bx-card-suit", SUITS[card.suit].mark));
        node.setAttribute("aria-label", cardName(card));
        node.setAttribute("aria-pressed", "false");
        node.disabled = mode === "output" || played;
        node.addEventListener("click", function () {
          togglePick(index);
        });
        cardRow.appendChild(node);
        return node;
      });
    }

    function markPicked() {
      cardNodes.forEach(function (node, index) {
        node.setAttribute("aria-pressed", picked.indexOf(index) >= 0 ? "true" : "false");
      });
      if (mode === "input" && !played) {
        playButton.disabled = picked.length === 0;
        if (picked.length) {
          var preview = score(picked.map(function (index) { return draw[index]; }));
          handName.textContent = preview.hand.name;
          chipsNode.textContent = String(preview.hand.chips);
          multNode.textContent = String(preview.hand.mult);
        } else {
          handName.textContent = "Pick up to " + PLAY_SIZE + " cards";
          chipsNode.textContent = "0";
          multNode.textContent = "0";
        }
      }
    }

    function togglePick(index) {
      if (mode !== "input" || played) {
        return;
      }
      var at = picked.indexOf(index);
      if (at >= 0) {
        picked.splice(at, 1);
      } else if (picked.length < PLAY_SIZE) {
        picked.push(index);
      }
      markPicked();
    }

    function deal() {
      clearTimers();
      toggle.pick(mode);
      draw = dealCards(random);
      picked = [];
      played = false;
      root.classList.remove("is-scored");
      best.textContent = "";
      totalNode.textContent = "0";
      about.textContent = mode === "output" ? "The machine draws 8 cards and plays 5 of them at random. Your only choice is to press the button." : "The machine draws 8 cards. You pick up to 5 and play them. Only the cards that make the hand score their chips.";
      playButton.textContent = mode === "output" ? "Pull" : "Play hand";
      playButton.disabled = false;
      dealButton.disabled = mode === "output";
      renderCards();
      handName.textContent = mode === "output" ? "Press pull" : "Pick up to " + PLAY_SIZE + " cards";
      chipsNode.textContent = "0";
      multNode.textContent = "0";
      markPicked();
    }

    function play() {
      if (played) {
        if (mode === "output") {
          deal();
          play();
        }
        return;
      }
      if (mode === "output") {
        var order = draw.map(function (card, index) { return index; });
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(random() * (i + 1));
          var swap = order[i];
          order[i] = order[j];
          order[j] = swap;
        }
        picked = order.slice(0, PLAY_SIZE);
        markPicked();
      }
      if (picked.length === 0) {
        return;
      }
      played = true;
      playButton.disabled = true;
      dealButton.disabled = mode === "output";
      cardNodes.forEach(function (node) {
        node.disabled = true;
      });
      var cards = picked.map(function (index) { return draw[index]; });
      var result = score(cards);
      var top = bestPlay(draw);
      totals[mode].sum += result.total;
      totals[mode].plays += 1;
      if (mode === "input") {
        totals.input.best += top.total;
      }

      handName.textContent = result.hand.name;
      multNode.textContent = String(result.hand.mult);
      var running = result.hand.chips;
      chipsNode.textContent = String(running);
      totalNode.textContent = "";

      function done() {
        chipsNode.textContent = String(result.chips);
        totalNode.textContent = result.total.toLocaleString("en-US");
        root.classList.add("is-scored");
        var bestText = top.cards.map(cardName).join(" ");
        if (top.total > result.total) {
          best.textContent = "Best from this draw: " + top.hand.name + " (" + bestText + ") for " + top.total.toLocaleString("en-US") + ".";
          best.className = "bx-hand-best is-missed";
        } else {
          best.textContent = "That is the best hand in this draw.";
          best.className = "bx-hand-best is-best";
        }
        if (mode === "output") {
          playButton.disabled = false;
        }
        updateStats();
      }

      if (reduceMotion) {
        done();
        return;
      }
      // Count the chips up one scoring card at a time, then multiply
      result.scoring.forEach(function (card, step) {
        timers.push(setTimeout(function () {
          running += cardChips(card);
          chipsNode.textContent = String(running);
          var node = cardNodes[draw.indexOf(card)];
          if (node) {
            node.classList.remove("is-pop");
            void node.offsetWidth;
            node.classList.add("is-pop");
          }
        }, 260 * (step + 1)));
      });
      timers.push(setTimeout(done, 260 * (result.scoring.length + 1) + 200));
    }

    playButton.addEventListener("click", play);
    dealButton.addEventListener("click", deal);
    deal();
    updateStats();
  });
})();
