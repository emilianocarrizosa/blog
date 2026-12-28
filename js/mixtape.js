/* The display at the top of the mixtape: shows whichever song is playing. */
(function () {
  "use strict";
  var F = {A:"01110100011000111111100011000110001",B:"11110100011000111110100011000111110",C:"01111100001000010000100001000001111",D:"11110100011000110001100011000111110",E:"11111100001000011110100001000011111",F:"11111100001000011110100001000010000",G:"01111100001000010011100011000101111",H:"10001100011000111111100011000110001",I:"01110001000010000100001000010001110",J:"00111000100001000010000101001001100",K:"10001100101010011000101001001010001",L:"10000100001000010000100001000011111",M:"10001110111010110101100011000110001",N:"10001110011010110101100111000110001",O:"01110100011000110001100011000101110",P:"11110100011000111110100001000010000",Q:"01110100011000110001101011001001101",R:"11110100011000111110101001001010001",S:"01111100001000001110000010000111110",T:"11111001000010000100001000010000100",U:"10001100011000110001100011000101110",V:"10001100011000110001100010101000100",W:"10001100011000110001101011101110001",X:"10001100010101000100010101000110001",Y:"10001100010101000100001000010000100",Z:"11111000010001000100010001000011111",0:"01110100011001110101110011000101110",1:"00100011000010000100001000010001110",2:"01110100010000100010001000100011111",3:"11110000010000101110000010000111110",4:"00010001100101010010111110001000010",5:"11111100001111000001000011000101110",6:"01110100001000011110100011000101110",7:"11111000010001000100010000100001000",8:"01110100011000101110100011000101110",9:"01110100011000101111000010000101110","?":"01110100010000100110001000000000100","!":"00100001000010000100001000000000100",".":"00000000000000000000000000000000100",",":"00000000000000000000001000010001000","'":"00100001000100000000000000000000000","-":"00000000000000011111000000000000000","&":"01100100101010001000101011001001101","(":"00010001000100001000010000010000010",")":"01000001000001000010000100010001000",":":"00000001000000000000001000000000000","/":"00001000010001000100010001000010000","+":"00000001000010011111001000010000000"};
  var $ = function (id) { return document.getElementById(id); };
  var info = $("np"), cover = $("np-img"), label = $("np-on"), text = $("np-song"), sign = $("np-sign"), btn = $("np-play"), word = $("np-word"), hello = $("np-hello");
  if (!info) return;
  var hf = hello.querySelector("iframe"), songs = [], now = null;

  function draw(s) {
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'").toUpperCase();
    var x = 0, d = "";
    do {
      for (var c of s) {
        var g = F[c];
        if (g) for (var i = 0; i < 35; i++) if (g[i] === "1") d += "M" + (x + i % 5 * 4) + " " + (i / 5 | 0) * 4 + "h3.28v3.28h-3.28z";
        x += c === " " ? 16 : 24;
      }
      x += 64;
    } while (x < 740);
    var v = '<svg viewBox="0 0 ' + x + ' 28" width="' + x + '" height="28" style="display:block;flex:none"><path fill="#d9fff3" d="' + d + '"/></svg>';
    sign.innerHTML = v + v;
    sign.style.width = 2 * x + "px";
    sign.style.setProperty("--w", -x + "px");
    sign.style.animation = "none";
    void sign.offsetWidth;
    sign.style.animation = "np " + x / 60 + "s steps(" + x / 4 + ") infinite";
  }
  function playing(on) {
    $("np-eq").classList.toggle("on", on);
    label.style.visibility = on ? "visible" : "hidden";
    word.textContent = on ? "Pause" : "Play";
    btn.querySelector("path").setAttribute("d", on ? "M0 0h3.5v12h-3.5zM6.5 0h3.5v12h-3.5z" : "M0 0l10 6-10 6z");
  }
  function show(s) {
    if (now === s) return;
    now = s;
    songs.forEach(function (o) { if (o !== s && o.p && o.p.pauseVideo) o.p.pauseVideo(); });
    if (s.f !== hf) hello.hidden = true;
    cover.src = "https://i.ytimg.com/vi/" + s.id + "/mqdefault.jpg";
    text.textContent = '"' + s.title + '" by ' + s.artist;
    draw(s.title + "    " + s.artist);
  }
  function wire(s) {
    if (s.p || !window.YT || !YT.Player) return;
    s.p = new YT.Player(s.f, { events: { onStateChange: function (e) {
      if (e.data === 1 || e.data === 3) show(s);
      if (now === s && e.data !== 3) playing(e.data === 1);
    } } });
  }
  function add(f, id) {
    var s = { f: f, id: id, title: f.dataset.title, artist: f.dataset.artist, p: null };
    songs.push(s);
    return s;
  }
  var h = add(hf, hf.dataset.id);
  now = h;
  document.querySelectorAll(".mx iframe").forEach(function (f) { add(f, f.dataset.id); });

  btn.addEventListener("click", function () {
    if (now === h && !hf.src) {
      hello.hidden = false;
      hf.src = hf.dataset.src;
      wire(h);
      return;
    }
    if (now === h) hello.hidden = false;
    if (!now.p || !now.p.getPlayerState) return;
    if (now.p.getPlayerState() === 1) now.p.pauseVideo(); else now.p.playVideo();
  });

  // Liner notes: flip the song over.
  document.querySelectorAll(".flip").forEach(function (b) {
    var c = b.closest(".yc").querySelector(".fp"), was = b.textContent;
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", on);
      b.textContent = on ? "Flip back" : was;
      c.classList.add("turn");
      setTimeout(function () { c.classList.toggle("back", on); c.classList.remove("turn"); }, 180);
    });
  });

  window.onYouTubeIframeAPIReady = function () {
    songs.forEach(function (s) { if (s.f.src) wire(s); });
  };
  var t = document.createElement("script");
  t.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(t);
})();
