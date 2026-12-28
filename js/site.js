/* Small things every page does. Nothing here saves or sends anything about you. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var es = document.documentElement.lang === "es", loc = es ? "es-US" : "en-US", NY = "America/New_York";
  var root = document.querySelector("[data-m=page]"), night = root.classList.contains("rootn");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var box = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  // The date, and whether I'm at the desk: weekdays, 9 to 5, New York time.
  function clock() {
    var d = new Date(), p = {};
    $("today").textContent = d.toLocaleDateString(loc, { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: NY });
    new Intl.DateTimeFormat("en-US", { weekday: "short", hour: "numeric", hourCycle: "h23", timeZone: NY }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    var on = p.weekday !== "Sat" && p.weekday !== "Sun" && +p.hour >= 9 && +p.hour < 17;
    $("st").textContent = $("st").dataset[on ? "on" : "off"];
    root.classList.toggle("late", !on);
  }

  // Your time card.
  var t0 = box.get("in");
  if (!t0) { t0 = Date.now(); box.set("in", t0); }
  function punch() {
    var m = Math.floor((Date.now() - t0) / 60000), h = Math.floor(m / 60);
    $("punch").textContent = (es ? "Entrada " : "In ") + new Date(t0).toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" }) + ", " + (h ? h + " hr " : "") + m % 60 + " min";
    $("punch").hidden = false;
  }
  clock(); punch();
  setInterval(function () { clock(); punch(); }, 15000);

  // New York weather, from the National Weather Service.
  if ($("wx")) {
    var W = [[/thunder/i, "storming", "con tormenta"], [/snow/i, "snowing", "nevando"], [/sleet|ice|freezing|hail/i, "icy", "con hielo"], [/rain|drizzle|shower/i, "raining", "lloviendo"], [/fog|mist|haze/i, "foggy", "con neblina"], [/partly/i, "partly cloudy", "medio nublado"], [/cloud|overcast/i, "cloudy", "nublado"], [/clear|fair|sunny/i, "clear", "despejado"]];
    var show = function (w) {
      var s = "";
      W.some(function (r) { if (r[0].test(w.d)) { s = es ? " y " + r[2] : " and " + r[1]; return true; } });
      if ($("wxw")) $("wxw").hidden = false;
      $("wx").textContent = w.t + "\u00b0" + s;
    };
    var temp = null;
    var ask = function (list) {
      if (!list.length) return;
      fetch("https://api.weather.gov/stations/" + list[0] + "/observations/latest").then(function (r) { return r.json(); }).then(function (j) {
        var o = j.properties, c = o.temperature.value;
        if (c === null || Date.now() - Date.parse(o.timestamp) > 108e5) throw 0;
        var d = o.textDescription || "";
        if (temp === null) temp = Math.round(c * 9 / 5 + 32);
        var w = { t: temp, d: d, at: Date.now() };
        show(w);
        if (d) box.set("wx", w); else ask(list.slice(1)); // some stations leave the sky out
      }).catch(function () { ask(list.slice(1)); });
    };
    var w = box.get("wx");
    if (w && Date.now() - w.at < 18e5) show(w); else ask(["KNYC", "KLGA", "KJFK"]);
  }

  // Clocking out: lights off, then a very fake virus warning. Once per visit; after that just the lights.
  if (!night) {
    var go = function (h) { box.set("out", 1); location.href = h; };
    var clear = function () { document.querySelectorAll(".lo,.vx").forEach(function (d) { d.remove(); }); };
    var warn = function (h, back) {
      var d = document.createElement("dialog"), t, n = 0;
      d.className = "vx";
      d.setAttribute("aria-labelledby", "vxh");
      var mini = '<div class="vm" aria-hidden="true"><div class="vt">Warning!</div><div class="vb"><i class="vi">!</i> YOU HAVE A VIRUS!!!</div></div>';
      d.innerHTML = '<div class="vs">' + (calm ? "" : mini + mini + mini + mini) + '</div><div class="vw"><div class="vt"><span>Warning!</span><button type="button" class="vc" aria-label="Close">\u00d7</button></div><div class="vb"><i class="vi" aria-hidden="true">!</i><div><p class="x1" id="vxh">YOU HAVE A VIRUS!!!</p><p class="x2">Just kidding. You are now clocking out.</p><p>You\'re being redirected to <b>Emiliano 2.0</b></p></div><img class="vl" src="/images/site/dont-even-joke-lad.jpg" alt="A baby chick in a flat cap: don\'t even joke lad." width="358" height="297"></div><div class="vp" aria-hidden="true"><span></span></div><div class="vf"><button type="button" class="vk">OK</button><button type="button" class="vn">Cancel</button></div></div>';
      document.body.appendChild(d);
      var stop = function () { clearInterval(t); clear(); back.focus(); };
      d.querySelector(".vk").onclick = function () { clearInterval(t); go(h); };
      d.querySelector(".vc").onclick = d.querySelector(".vn").onclick = stop;
      d.addEventListener("cancel", function (e) { e.preventDefault(); stop(); });
      d.showModal();
      d.querySelector(".vk").focus();
      if (calm) return;
      var bar = d.querySelector(".vp span");
      t = setInterval(function () { bar.style.width = Math.min(100, ++n * 5) + "%"; if (n > 21) { clearInterval(t); go(h); } }, 200);
    };
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-m=go]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var seen = box.get("out");
      if (calm && seen) return;
      e.preventDefault();
      var d = document.createElement("div");
      d.className = "lo";
      document.body.appendChild(d);
      setTimeout(function () { if (seen || !window.HTMLDialogElement) go(a.href); else warn(a.href, a); }, calm ? 0 : seen ? 1400 : 900);
    });
    addEventListener("pageshow", clear);
    if (!box.get("out")) new Image().src = "/images/site/dont-even-joke-lad.jpg";
  }

  // The view counter: one per visit, real number.
  if ($("views") || !box.get("hit")) {
    fetch("https://abacus.jasoncameron.dev/" + (box.get("hit") ? "get" : "hit") + "/emilianocar.com/visits").then(function (r) { return r.json(); }).then(function (j) {
      if (typeof j.value !== "number") return;
      box.set("hit", 1);
      if ($("views")) { $("views").querySelector("span").textContent = j.value.toLocaleString("en-US"); $("views").hidden = false; }
    }).catch(function () {});
  }

  // Search.
  if ($("sr")) {
    var q = (new URLSearchParams(location.search).get("q") || "").trim(), found = 0;
    $("sq").textContent = q;
    document.querySelector(".zs input").value = q;
    document.querySelectorAll("#sr>div").forEach(function (d) { d.hidden = d.dataset.s.indexOf(q.toLowerCase()) < 0; if (!d.hidden) found++; });
    $("s0").hidden = found > 0;
  }

  // Say hi: opens an email with your message in it.
  if ($("hiform")) $("hiform").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target.elements;
    location.href = "mailto:emiliano.carrizosa@proton.me?subject=" + encodeURIComponent(f.v.value + ": " + document.title.split(" | ")[0]) + "&body=" + encodeURIComponent(f.m.value);
  });

  // Copy my email.
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    var was = b.textContent, t;
    b.hidden = !(navigator.clipboard && navigator.clipboard.writeText);
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(b.dataset.copy).then(function () {
        b.textContent = b.dataset.done;
        clearTimeout(t);
        t = setTimeout(function () { b.textContent = was; }, 2000);
      }, function () {});
    });
  });

  // "Last updated" on projects: the date of the last real edit on GitHub.
  document.querySelectorAll("[data-edited]").forEach(function (r) {
    var f = r.dataset.edited, put = function (s) {
      r.querySelector("dd").textContent = new Date(s).toLocaleDateString(loc, { month: "long", day: "numeric", year: "numeric", timeZone: NY });
      r.hidden = false;
    }, c = box.get(f);
    if (c) { put(c); return; }
    fetch("https://api.github.com/repos/emilianocarrizosa/blog/commits?per_page=1&path=" + encodeURIComponent(f)).then(function (x) { return x.json(); }).then(function (j) {
      if (j[0]) { var s = j[0].commit.author.date; box.set(f, s); put(s); }
    }).catch(function () {});
  });
})();
