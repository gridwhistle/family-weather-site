// Family Weather home page: the living two-sky window and the "Try it" comparison.
// Everything runs on this page. No weather feed, no network calls, no cookies, nothing stored.
// Temperatures are typical monthly highs (rounded US NOAA / national normals), not live weather.
(function () {
  "use strict";

  // Typical daily high by month, in °F, January first.
  var CITIES = [
    { id: "atlanta", name: "Atlanta", tz: "America/New_York", hi: [53, 57, 65, 73, 80, 86, 89, 88, 83, 74, 63, 55] },
    { id: "boston", name: "Boston", tz: "America/New_York", hi: [37, 39, 46, 57, 67, 77, 83, 81, 74, 62, 52, 42] },
    { id: "chicago", name: "Chicago", tz: "America/Chicago", hi: [32, 36, 47, 59, 70, 80, 84, 82, 75, 62, 48, 36] },
    { id: "dallas", name: "Dallas", tz: "America/Chicago", hi: [57, 61, 69, 77, 84, 92, 96, 97, 89, 79, 67, 58] },
    { id: "denver", name: "Denver", tz: "America/Denver", hi: [45, 46, 54, 61, 71, 82, 89, 87, 79, 65, 52, 44] },
    { id: "houston", name: "Houston", tz: "America/Chicago", hi: [63, 67, 74, 80, 87, 92, 95, 95, 90, 82, 72, 64] },
    { id: "la", name: "Los Angeles", tz: "America/Los_Angeles", hi: [68, 69, 70, 73, 74, 78, 83, 84, 83, 78, 73, 67] },
    { id: "miami", name: "Miami", tz: "America/New_York", hi: [76, 78, 80, 83, 87, 89, 91, 91, 89, 86, 82, 78] },
    { id: "minneapolis", name: "Minneapolis", tz: "America/Chicago", hi: [23, 28, 41, 56, 69, 79, 83, 80, 72, 58, 41, 27] },
    { id: "newyork", name: "New York", tz: "America/New_York", hi: [40, 42, 50, 62, 72, 80, 85, 84, 77, 65, 54, 44] },
    { id: "orlando", name: "Orlando", tz: "America/New_York", hi: [72, 75, 79, 84, 88, 91, 92, 92, 90, 86, 79, 74] },
    { id: "phoenix", name: "Phoenix", tz: "America/Phoenix", hi: [67, 71, 77, 85, 95, 104, 106, 105, 100, 89, 76, 66] },
    { id: "seattle", name: "Seattle", tz: "America/Los_Angeles", hi: [48, 50, 54, 59, 65, 70, 76, 77, 71, 60, 51, 46] },
    { id: "toronto", name: "Toronto", tz: "America/Toronto", hi: [30, 32, 40, 54, 66, 76, 81, 79, 72, 59, 47, 36] },
    { id: "vancouver", name: "Vancouver", tz: "America/Vancouver", hi: [44, 47, 51, 56, 62, 67, 72, 72, 66, 57, 49, 44] },
    { id: "mexicocity", name: "Mexico City", tz: "America/Mexico_City", hi: [71, 74, 78, 80, 80, 77, 74, 75, 73, 73, 72, 71] },
    { id: "london", name: "London", tz: "Europe/London", hi: [47, 48, 53, 58, 64, 70, 73, 73, 67, 60, 52, 47] }
  ];
  var byId = {};
  CITIES.forEach(function (c) { byId[c.id] = c; });

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---- small helpers -------------------------------------------------------------------------

  function $(root, f) { return root.querySelector('[data-f="' + f + '"]'); }
  function set(root, f, text) { var el = $(root, f); if (el) el.textContent = text; }
  function toC(f) { return (f - 32) * 5 / 9; }

  var unit = "F";
  try {
    var lang = (navigator.language || "en-US").toLowerCase();
    var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (!(lang === "en-us" || lang === "es-us" || /^America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Indiana|Boise)/.test(zone))) unit = "C";
  } catch (e) { /* keep °F */ }

  function shown(f) { return Math.round(unit === "F" ? f : toC(f)); }
  function deg(f) { return shown(f) + "°"; }

  // The wall clock in a time zone right now.
  function parts(tz, now) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true, month: "numeric", day: "numeric", year: "numeric" })
      .formatToParts(now).forEach(function (x) { p[x.type] = x.value; });
    var h24 = Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(now));
    return {
      text: p.hour + ":" + p.minute + " " + (p.dayPeriod || "").toUpperCase(),
      hour: h24 % 24,
      month: Number(p.month) - 1,
      day: Number(p.day),
      year: Number(p.year)
    };
  }

  // Minutes a zone is ahead of UTC right now.
  function offsetMinutes(tz, now) {
    var local = new Date(now.toLocaleString("en-US", { timeZone: tz }));
    var utc = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
    return Math.round((local - utc) / 60000 / 15) * 15;
  }

  function aheadText(them, me, now) {
    var diff = offsetMinutes(them.tz, now) - offsetMinutes(me.tz, now);
    if (diff === 0) return "same time zone";
    var h = Math.abs(diff) / 60;
    var words = (h % 1 === 0 ? h : h.toFixed(1)) + (h === 1 ? " hour " : " hours ");
    return words + (diff > 0 ? "ahead" : "behind");
  }

  function phase(hour) {
    if (hour >= 6 && hour < 8) return "dawn";
    if (hour >= 8 && hour < 17) return "day";
    if (hour >= 17 && hour < 20) return "dusk";
    return "night";
  }

  // ---- the app's own voice, ported from FamilyQuips.swift (temperature and hour only) ---------

  var LINES = {
    dangerHot: ["{temp} at {name}'s. That's real heat. Check that {name} is somewhere cool.", "{temp} at {name}'s. No jokes today: a quick call to check on {name}."],
    dangerCold: ["{temp} at {name}'s. Dangerous cold. A quick call to check on {name}?", "{temp} at {name}'s. Too cold to joke about. Check that {name} is warm."],
    asleep: ["Lights out at {name}'s. Text now, call tomorrow.", "{name} is probably asleep. Leave a sweet text for the morning.", "Night at {name}'s. Something nice to wake up to?"],
    freezing: ["{temp} at {name}'s. Even the snowman wants to come inside. Call {name}.", "{temp} at {name}'s. Hot cocoa weather. Ask {name} how many cups so far.", "{temp} at {name}'s. Brr. A warm call goes a long way."],
    cold: ["{temp} at {name}'s. Two-sweater weather up there. Call {name}.", "{temp} at {name}'s. Scarf season. Ask {name} which one.", "{temp} at {name}'s. Soup weather. Ask what's on the stove."],
    hot: ["{temp} at {name}'s. The sidewalk could cook breakfast. Tell {name} to stay cool.", "{temp} at {name}'s. Popsicle weather. Ask {name} what flavor.", "{temp} at {name}'s. Air conditioning is the star of the day."],
    lovely: ["{temp} and lovely at {name}'s. Somebody's showing off.", "{temp} at {name}'s. Brag-worthy. Let {name} brag.", "Perfect day at {name}'s. Ask for a picture of that sky."],
    mild: ["{temp} at {name}'s. Nothing dramatic. A good excuse to just say hi.", "{temp} at {name}'s. Sweater on, sweater off. Ask {name} which one won.", "{temp} at {name}'s. Easy weather, easy call."]
  };

  function moment(c, hour) {
    if (c >= 38) return "dangerHot";
    if (c <= -15) return "dangerCold";
    if (hour >= 22 || hour < 7) return "asleep";
    if (c < -3) return "freezing";
    if (c < 7) return "cold";
    if (c >= 31) return "hot";
    if (c >= 18 && c < 27) return "lovely";
    return "mild";
  }

  function quip(name, f, hour, dayNumber) {
    var pool = LINES[moment(toC(f), hour)];
    var seed = 7;
    for (var i = 0; i < name.length; i++) seed = (Math.imul(seed, 31) + name.charCodeAt(i)) >>> 0;
    var pick = ((dayNumber >>> 0) + seed) % pool.length;
    var who = name.trim() || "their place";
    return pool[pick].split("{temp}").join(deg(f)).split("{name}").join(who).split("their place's").join("their place");
  }

  function wear(f) {
    var c = toC(f);
    if (c >= 24) return "shorts";
    if (c >= 18) return "a T-shirt";
    if (c >= 10) return "a hoodie";
    if (c >= 0) return "a coat";
    return "the big coat";
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function dayNumber(now) { return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000); }

  // ---- W1: the living window --------------------------------------------------------------------

  var win = document.getElementById("skywin");
  var me = byId.chicago, them = byId.miami;
  try {
    var here = Intl.DateTimeFormat().resolvedOptions().timeZone;
    var match = CITIES.filter(function (c) { return c.tz === here; })[0];
    if (match) me = match;
    if (me === them) them = byId.seattle;
  } catch (e) { /* defaults */ }

  function paintWindow() {
    if (!win) return;
    var now = new Date();
    var panes = win.querySelectorAll(".pane");
    [me, them].forEach(function (city, i) {
      var p = parts(city.tz, now);
      var pane = panes[i];
      pane.setAttribute("data-phase", phase(p.hour));
      set(pane, "city", city.name);
      set(pane, "time", p.text);
      set(pane, "temp", deg(city.hi[p.month]));
    });
    var mp = parts(me.tz, now), tp = parts(them.tz, now);
    var a = me.hi[mp.month], b = them.hi[tp.month];
    var gap = Math.abs(shown(a) - shown(b));
    set(win, "gap", gap === 0 ? "Same temperature" : gap + "° apart");
    set(win, "quip", quip("Mom", b, tp.hour, dayNumber(now)));
    set(win, "note", "Typical " + MONTHS[tp.month] + " highs. The times are live.");
    win.setAttribute("aria-label", "Your sky in " + me.name + " at " + mp.text + " beside Mom's in " + them.name + " at " + tp.text + ".");
  }

  // Clouds drift only while the window is on screen, and never when motion is turned down.
  if (win && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { win.classList.toggle("is-off", !e.isIntersecting); });
    }).observe(win);
  }

  // ---- W2: try it -------------------------------------------------------------------------------

  var form = document.getElementById("tryform");
  var out = document.getElementById("tryout");
  var selMe = document.getElementById("try-me");
  var selThem = document.getElementById("try-them");
  var nameIn = document.getElementById("try-name");
  var status = document.getElementById("try-status");
  var sms = document.getElementById("try-sms");
  var lastText = "";

  function fill(sel, chosen) {
    CITIES.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.name;
      if (c === chosen) o.selected = true;
      sel.appendChild(o);
    });
  }

  function paintTry() {
    if (!out) return;
    var now = new Date();
    var a = byId[selMe.value] || me, b = byId[selThem.value] || them;
    var name = (nameIn.value || "").replace(/\s+/g, " ").trim().slice(0, 20) || "Mom";
    var mp = parts(a.tz, now), tp = parts(b.tz, now);
    var fa = a.hi[mp.month], fb = b.hi[tp.month];
    var sa = shown(fa), sb = shown(fb), gap = Math.abs(sa - sb);
    var u = "°" + unit;

    var head;
    if (a === b) head = "Same city, same sky. Lucky you.";
    else if (gap === 0) head = "Weather twins: same high in both places.";
    else if (sb > sa) head = name + "'s day looks warmer, by " + gap + "°.";
    else head = "Your day looks warmer, by " + gap + "°.";
    set(out, "head", head);
    set(out, "me", "You · " + a.name + " · " + sa + "° · " + mp.text);
    set(out, "them", name + " · " + b.name + " · " + sb + "° · " + tp.text);

    var awake = tp.hour >= 7 && tp.hour < 22;
    set(out, "call", (awake ? "Good time to call: it's " : "Probably asleep: it's ") + tp.text + " for " + name +
      (a === b ? "." : ", " + aheadText(b, a, now) + "."));
    set(out, "quip", quip(name, fb, tp.hour, dayNumber(now)));

    var text;
    if (a === b || gap === 0) {
      text = "Same high in " + a.name + (a === b ? "" : " and " + b.name) + " today: " + sa + u + ". Weather twins.";
    } else {
      var warmer = sb > sa ? b : a, cooler = sb > sa ? a : b;
      text = warmer.name + " is " + gap + u + " warmer than " + cooler.name + " today: " + sb + u + " there, " + sa + u + " here.";
      var wa = wear(fa), wb = wear(fb);
      if (wa !== wb) text += " " + cap(wa) + " on my end, " + wb + " on yours.";
    }
    lastText = text;
    set(out, "text", text);
    set(out, "note", "Typical " + MONTHS[tp.month] + " highs, not today's forecast. The app uses the real forecast for any city in the world.");
    if (sms) sms.href = "sms:&body=" + encodeURIComponent(text);
    if (status) status.textContent = "";
  }

  if (form && selMe && selThem) {
    fill(selMe, me);
    fill(selThem, them);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("input", paintTry);
    form.addEventListener("change", paintTry);
    if (sms && /iPhone|iPad|iPod|Android/.test(navigator.userAgent)) sms.hidden = false;
    var copy = document.getElementById("try-copy");
    if (copy) copy.addEventListener("click", function () {
      var done = function () { status.textContent = "Copied. Paste it to " + ((nameIn.value || "Mom").trim() || "Mom") + "."; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastText).then(done, function () { status.textContent = "Couldn't copy. Select the text above instead."; });
      } else {
        status.textContent = "Select the text above to copy it.";
      }
    });
  }

  // ---- units --------------------------------------------------------------------------------------

  var bF = document.getElementById("unit-f"), bC = document.getElementById("unit-c");
  function setUnit(u) {
    unit = u;
    if (bF) bF.setAttribute("aria-pressed", String(u === "F"));
    if (bC) bC.setAttribute("aria-pressed", String(u === "C"));
    paintWindow(); paintTry();
  }
  if (bF) bF.addEventListener("click", function () { setUnit("F"); });
  if (bC) bC.addEventListener("click", function () { setUnit("C"); });

  setUnit(unit);
  setInterval(function () { paintWindow(); if (document.activeElement !== nameIn) paintTry(); }, 30000);
})();
