/* ==========================================================================
   IAHITAV & KOMAL — INTERACTIVE WEDDING INVITATION ENGINE
   6-Scene Video-Matched Experience • Music • Auto-play • Countdown • .ics
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;

  const dustLayer = document.getElementById("dustLayer");
  const nightStars = document.getElementById("nightStars");
  const musicBtn = document.getElementById("musicBtn");
  const autoPlayBtn = document.getElementById("autoPlayBtn");
  const autoPlayLabel = document.getElementById("autoPlayLabel");
  const saveCalendarBtn = document.getElementById("saveCalendarBtn");
  const bgAudio = document.getElementById("bgAudio");

  const menuBtn = document.getElementById("menuBtn");
  const navSheet = document.getElementById("navSheet");
  const sheetBackdrop = document.getElementById("sheetBackdrop");
  const sheetClose = document.getElementById("sheetClose");
  const toastEl = document.getElementById("toast");

  const sceneIds = ["opening", "monogram", "invitation", "sagai", "wedding", "rsvp"];
  const progressDots = Array.from(document.querySelectorAll(".p-dot"));

  let autoPlayTimer = null;
  let currentSceneIdx = 0;

  // ------------------------------------------------------------------------
  // 1. BIND CONFIG DATA TO DOM
  // ------------------------------------------------------------------------
  function resolvePath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc != null ? acc[part] : ""), obj);
  }

  function applyConfig() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const value = resolvePath(CFG, el.dataset.bind);
      if (value !== undefined && value !== null && value !== "") el.textContent = value;
    });

    document.querySelectorAll("[data-bind-href]").forEach((el) => {
      const value = resolvePath(CFG, el.dataset.bindHref);
      if (value) el.setAttribute("href", value);
    });

    if (CFG.music.audioSrc) {
      bgAudio.src = CFG.music.audioSrc;
    }
  }

  // ------------------------------------------------------------------------
  // 2. AMBIENT GOLDEN DUST & MIDNIGHT TWINKLING STARS
  // ------------------------------------------------------------------------
  function spawnAmbientEffects() {
    if (dustLayer) {
      for (let i = 0; i < 16; i++) {
        const d = document.createElement("span");
        d.className = "dust-dot";
        d.style.left = `${6 + Math.random() * 88}%`;
        d.style.top = `${10 + Math.random() * 80}%`;
        d.style.setProperty("--sz", `${3 + Math.random() * 4}px`);
        d.style.setProperty("--dx", `${-24 + Math.random() * 48}px`);
        d.style.setProperty("--dur", `${7 + Math.random() * 6}s`);
        d.style.setProperty("--delay", `${Math.random() * 6}s`);
        dustLayer.appendChild(d);
      }
    }

    if (nightStars) {
      for (let i = 0; i < 36; i++) {
        const s = document.createElement("span");
        s.className = "star-twinkle";
        s.style.left = `${4 + Math.random() * 92}%`;
        s.style.top = `${10 + Math.random() * 54}%`;
        const sz = 1.5 + Math.random() * 2.5;
        s.style.width = `${sz}px`;
        s.style.height = `${sz}px`;
        s.style.setProperty("--td", `${2 + Math.random() * 3.5}s`);
        s.style.setProperty("--tl", `${Math.random() * 3}s`);
        nightStars.appendChild(s);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 3. GENTLE ROMANTIC AMBIENT WEDDING MELODY (Web Audio API + MP3 Hook)
  // ------------------------------------------------------------------------
  const musicEngine = (function () {
    let ctx = null;
    let masterGain = null;
    let timer = null;
    let playing = false;
    let idx = 0;

    // Warm Indian-inspired pentatonic phrasing
    const notes = [
      293.66, 329.63, 369.99, 440.00, 493.88, 440.00,
      369.99, 329.63, 293.66, 369.99, 440.00, 587.33,
      493.88, 440.00, 369.99, 329.63
    ];

    function setUI(on) {
      musicBtn.classList.toggle("is-playing", on);
      musicBtn.setAttribute("aria-pressed", String(on));
    }

    function pluck(freq) {
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const env = ctx.createGain();
      const og = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, now);
      og.gain.value = 0.04;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      osc.connect(env);
      overtone.connect(og);
      og.connect(env);
      env.connect(masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.2);
      overtone.stop(now + 2.2);
    }

    function play() {
      if (CFG.music.audioSrc) {
        bgAudio.play().then(() => { playing = true; setUI(true); }).catch(() => setUI(false));
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctx) {
          ctx = new AudioCtx();
          masterGain = ctx.createGain();
          masterGain.gain.value = 0.22;
          masterGain.connect(ctx.destination);
        }
        if (ctx.state === "suspended") ctx.resume();
        if (playing) return;
        playing = true;
        setUI(true);
        pluck(notes[idx++ % notes.length]);
        timer = setInterval(() => pluck(notes[idx++ % notes.length]), 780);
      } catch (e) {
        playing = false;
        setUI(false);
      }
    }

    function pause() {
      if (CFG.music.audioSrc) bgAudio.pause();
      if (timer) { clearInterval(timer); timer = null; }
      playing = false;
      setUI(false);
    }

    function toggle() {
      if (playing) pause();
      else play();
    }

    return { play, pause, toggle, isPlaying: () => playing };
  })();

  // ------------------------------------------------------------------------
  // 4. AUTO-PLAY STORY MODE (Glides smoothly through all 6 scenes like video)
  // ------------------------------------------------------------------------
  function startAutoPlay() {
    if (autoPlayTimer) return;
    if (!musicEngine.isPlaying()) musicEngine.play();
    autoPlayBtn.classList.add("is-active");
    autoPlayBtn.setAttribute("aria-pressed", "true");
    autoPlayLabel.textContent = "Pause";

    autoPlayTimer = setInterval(() => {
      currentSceneIdx = (currentSceneIdx + 1) % sceneIds.length;
      const target = document.getElementById(sceneIds[currentSceneIdx]);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 5200);
  }

  function stopAutoPlay() {
    if (!autoPlayTimer) return;
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    autoPlayBtn.classList.remove("is-active");
    autoPlayBtn.setAttribute("aria-pressed", "false");
    autoPlayLabel.textContent = "Auto-play";
  }

  function toggleAutoPlay() {
    if (autoPlayTimer) stopAutoPlay();
    else startAutoPlay();
  }

  // ------------------------------------------------------------------------
  // 5. LIVE COUNTDOWN TIMER TO 21 JANUARY 2027
  // ------------------------------------------------------------------------
  function updateCountdown() {
    const target = new Date(CFG.wedding.isoStart).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    document.getElementById("cdDays").textContent = String(d).padStart(2, "0");
    document.getElementById("cdHours").textContent = String(h).padStart(2, "0");
    document.getElementById("cdMins").textContent = String(m).padStart(2, "0");
    document.getElementById("cdSecs").textContent = String(s).padStart(2, "0");
  }

  // ------------------------------------------------------------------------
  // 6. DOWNLOAD REAL .ICS CALENDAR FILE
  // ------------------------------------------------------------------------
  function toCalUtc(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function downloadIcs() {
    const start = toCalUtc(new Date(CFG.wedding.isoStart));
    const end = toCalUtc(new Date(CFG.wedding.isoEnd));
    const now = toCalUtc(new Date());

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Iahitav & Komal Wedding//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:iahitav-komal-20270121@wedding-invite",
      `DTSTAMP:${now}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${CFG.groom.firstName} & ${CFG.bride.firstName}'s Wedding`,
      `LOCATION:${CFG.wedding.venueName}, ${CFG.wedding.venueAddress}`,
      `DESCRIPTION:Celebrating the wedding of ${CFG.groom.firstName} & ${CFG.bride.firstName} on 21 January 2027. Google Maps: ${CFG.wedding.mapsUrl}`,
      `URL:${CFG.wedding.mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Iahitav-and-Komal-Wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Saved! Wedding added to downloads (.ics)");
  }

  // ------------------------------------------------------------------------
  // 7. SCROLL REVEALS & PROGRESS DOTS
  // ------------------------------------------------------------------------
  function setupObservers() {
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-visible");
        });
      },
      { threshold: 0.14 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => revealIO.observe(el));

    const sceneIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const idx = sceneIds.indexOf(e.target.id);
          if (idx >= 0) {
            currentSceneIdx = idx;
            progressDots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));
          }
        });
      },
      { threshold: 0.45 }
    );
    sceneIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sceneIO.observe(el);
    });
  }

  // ------------------------------------------------------------------------
  // 8. MENU SHEET & TOAST
  // ------------------------------------------------------------------------
  function openSheet() {
    navSheet.classList.add("is-open");
    sheetBackdrop.classList.add("is-open");
    navSheet.setAttribute("aria-hidden", "false");
  }

  function closeSheet() {
    navSheet.classList.remove("is-open");
    sheetBackdrop.classList.remove("is-open");
    navSheet.setAttribute("aria-hidden", "true");
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3000);
  }

  // ------------------------------------------------------------------------
  // 9. INIT
  // ------------------------------------------------------------------------
  function init() {
    applyConfig();
    spawnAmbientEffects();
    setupObservers();
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Reveal first scene elements swiftly
    setTimeout(() => {
      document.querySelectorAll("#opening [data-reveal]").forEach((el) => el.classList.add("is-visible"));
    }, 180);

    musicBtn.addEventListener("click", () => musicEngine.toggle());
    autoPlayBtn.addEventListener("click", toggleAutoPlay);
    saveCalendarBtn.addEventListener("click", downloadIcs);
    menuBtn.addEventListener("click", openSheet);
    sheetClose.addEventListener("click", closeSheet);
    sheetBackdrop.addEventListener("click", closeSheet);
    navSheet.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeSheet));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
