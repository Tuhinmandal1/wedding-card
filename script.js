/* ==========================================================================
   KOMAL & IAHITAV — INTERACTIVE WEDDING INVITATION ENGINE
   Pull/Tap bow to untie curtain • Falling petals • Unfolding royal card •
   Animated calendar heart marker • .ics download • Live countdown • Music
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;

  // DOM References
  const body = document.body;
  const curtainOverlay = document.getElementById("curtainOverlay");
  const curtainSparkles = document.getElementById("curtainSparkles");
  const bowTrigger = document.getElementById("bowTrigger");
  const skipOpeningBtn = document.getElementById("skipOpeningBtn");
  const pearlGroup = document.getElementById("pearlGroup");

  const heroSection = document.getElementById("hero");
  const petalLayer = document.getElementById("petalLayer");
  const floatingControls = document.getElementById("floatingControls");
  const scrollCtaBtn = document.getElementById("scrollCtaBtn");
  const replayBtn = document.getElementById("replayBtn");
  const menuBtn = document.getElementById("menuBtn");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const bgAudio = document.getElementById("bgAudio");

  const foldingCardStage = document.getElementById("foldingCardStage");
  const calendarCard = document.getElementById("calendarCard");
  const calGrid = document.getElementById("calGrid");
  const calHeartMarker = document.getElementById("calHeartMarker");
  const calMonthTitle = document.getElementById("calMonthTitle");
  const calSelectedCaption = document.getElementById("calSelectedCaption");
  const monogramText = document.getElementById("monogramText");
  const addToCalendarBtn = document.getElementById("addToCalendarBtn");
  const googleCalendarLink = document.getElementById("googleCalendarLink");

  const navSheet = document.getElementById("navSheet");
  const navSheetBackdrop = document.getElementById("navSheetBackdrop");
  const navSheetClose = document.getElementById("navSheetClose");
  const toastEl = document.getElementById("toast");

  let curtainOpened = false;
  let petalTimer = null;
  let heartAnimStarted = false;

  // ------------------------------------------------------------------------
  // 1. BIND CONFIG DATA TO DOM
  // ------------------------------------------------------------------------
  function resolvePath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc != null ? acc[part] : ""), obj);
  }

  function applyConfig() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const value = resolvePath(CFG, el.dataset.bind);
      if (value !== undefined && value !== null) {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-bind-href]").forEach((el) => {
      const value = resolvePath(CFG, el.dataset.bindHref);
      if (value) {
        el.setAttribute("href", value);
      }
    });

    if (monogramText) {
      monogramText.textContent = `${CFG.bride.initial} & ${CFG.groom.initial}`;
    }

    if (calMonthTitle) {
      calMonthTitle.textContent = `${CFG.date.monthName} ${CFG.date.year}`;
    }

    if (calSelectedCaption) {
      calSelectedCaption.textContent = CFG.date.fullDisplay;
    }

    // Build Google Calendar URL
    if (googleCalendarLink) {
      const start = formatUtcForCalendar(new Date(CFG.date.isoStart));
      const end = formatUtcForCalendar(new Date(CFG.date.isoEnd));
      const title = encodeURIComponent(`${CFG.bride.firstName} & ${CFG.groom.firstName}'s Wedding`);
      const details = encodeURIComponent(
        `Celebrating the wedding of ${CFG.bride.firstName} & ${CFG.groom.firstName}!\nVenue: ${CFG.venue.name}\nGoogle Maps: ${CFG.venue.mapsUrl}`
      );
      const location = encodeURIComponent(`${CFG.venue.name} (${CFG.venue.mapsUrl})`);
      googleCalendarLink.href =
        `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
    }

    // Optional user MP3 song
    if (CFG.music.audioSrc) {
      bgAudio.src = CFG.music.audioSrc;
    }
  }

  function formatUtcForCalendar(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  // ------------------------------------------------------------------------
  // 2. CURTAIN SPARKLES & DRAPED PEARL BEAD SWAGS
  // ------------------------------------------------------------------------
  function generateSparkles() {
    if (!curtainSparkles) return;
    curtainSparkles.innerHTML = "";
    const count = 20;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement("span");
      sp.className = "sparkle";
      sp.style.left = `${8 + Math.random() * 84}%`;
      sp.style.top = `${14 + Math.random() * 68}%`;
      sp.style.setProperty("--dur", `${2.4 + Math.random() * 3}s`);
      sp.style.setProperty("--delay", `${Math.random() * 3}s`);
      curtainSparkles.appendChild(sp);
    }
  }

  function generatePearlSwags() {
    if (!pearlGroup) return;
    const svgNS = "http://www.w3.org/2000/svg";
    pearlGroup.innerHTML = "";

    function drawBeadArc(x0, y0, cx, cy, x1, y1, count, radius) {
      const line = document.createElementNS(svgNS, "path");
      line.setAttribute("d", `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", "rgba(188, 148, 128, 0.5)");
      line.setAttribute("stroke-width", "1");
      pearlGroup.appendChild(line);

      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        const c = document.createElementNS(svgNS, "circle");
        c.setAttribute("cx", x.toFixed(1));
        c.setAttribute("cy", y.toFixed(1));
        c.setAttribute("r", radius);
        c.setAttribute("fill", "url(#pearlGrad)");
        pearlGroup.appendChild(c);
      }
    }

    // Left outer & inner delicate draped pearl swags
    drawBeadArc(0, 14, 110, 74, 212, 16, 22, 3.3);
    drawBeadArc(18, 22, 112, 92, 206, 24, 18, 2.5);

    // Right inner & outer delicate draped pearl swags
    drawBeadArc(268, 16, 370, 74, 480, 14, 22, 3.3);
    drawBeadArc(274, 24, 368, 92, 462, 22, 18, 2.5);
  }

  // ------------------------------------------------------------------------
  // 3. INTERACTIVE BOW PULL / TAP & CURTAIN REVEAL
  // ------------------------------------------------------------------------
  let dragStartY = null;
  let isDragging = false;

  function openCurtain(withMusicAttempt = true) {
    if (curtainOpened) return;
    curtainOpened = true;

    curtainOverlay.classList.add("is-open");
    spawnPetalBurst(14);

    if (withMusicAttempt && CFG.music.enabledByDefault && !musicEngine.isPlaying()) {
      musicEngine.play();
    }

    setTimeout(() => {
      heroSection.classList.add("in-view");
      floatingControls.classList.add("is-visible");
    }, 680);

    setTimeout(() => {
      curtainOverlay.classList.add("is-hidden");
      body.classList.remove("curtain-locked");
      startAmbientPetals();
    }, 1650);
  }

  function replayOpening() {
    closeNavSheet();
    window.scrollTo({ top: 0, behavior: "instant" });
    curtainOpened = false;
    stopAmbientPetals();

    bowTrigger.style.transform = "";
    curtainOverlay.classList.remove("is-hidden");
    curtainOverlay.classList.remove("is-open");
    floatingControls.classList.remove("is-visible");
    heroSection.classList.remove("in-view");
    body.classList.add("curtain-locked");

    // Reset card so guests can enjoy the full experience again
    foldingCardStage.classList.remove("is-open");
    foldingCardStage.setAttribute("aria-expanded", "false");
    heartAnimStarted = false;
  }

  function setupBowInteraction() {
    if (!bowTrigger) return;

    bowTrigger.addEventListener("pointerdown", (e) => {
      if (curtainOpened) return;
      isDragging = true;
      dragStartY = e.clientY;
      bowTrigger.setPointerCapture(e.pointerId);
    });

    bowTrigger.addEventListener("pointermove", (e) => {
      if (!isDragging || dragStartY === null || curtainOpened) return;
      const dy = Math.max(0, Math.min(72, e.clientY - dragStartY));
      bowTrigger.style.transition = "none";
      bowTrigger.style.transform = `translateY(${dy}px) scale(${1 - dy * 0.002})`;
      if (dy > 44) {
        isDragging = false;
        dragStartY = null;
        bowTrigger.style.transition = "";
        openCurtain(true);
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      dragStartY = null;
      bowTrigger.style.transition = "";
      bowTrigger.style.transform = "";
      openCurtain(true);
    };

    bowTrigger.addEventListener("pointerup", endDrag);
    bowTrigger.addEventListener("pointercancel", () => {
      isDragging = false;
      dragStartY = null;
      bowTrigger.style.transition = "";
      bowTrigger.style.transform = "";
    });

    // Keyboard accessibility
    bowTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCurtain(true);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 4. FALLING ROSE PETALS
  // ------------------------------------------------------------------------
  function createPetal(initialY = -20) {
    if (!petalLayer) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    const size = 8 + Math.random() * 9;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.25}px`;
    petal.style.left = `${Math.random() * 96}%`;
    petal.style.top = `${initialY}px`;
    const drift = -70 + Math.random() * 140;
    const spin = 180 + Math.random() * 340;
    const dur = 6.5 + Math.random() * 4.5;
    petal.style.setProperty("--drift-x", `${drift}px`);
    petal.style.setProperty("--spin", `${spin}deg`);
    petal.style.setProperty("--fall-dur", `${dur}s`);
    petalLayer.appendChild(petal);

    setTimeout(() => petal.remove(), dur * 1000 + 200);
  }

  function spawnPetalBurst(count) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => createPetal(-12 - Math.random() * 40), i * 95);
    }
  }

  function startAmbientPetals() {
    if (petalTimer) return;
    petalTimer = setInterval(() => {
      if (!document.hidden && curtainOpened) {
        createPetal(-18);
      }
    }, 1150);
  }

  function stopAmbientPetals() {
    if (petalTimer) {
      clearInterval(petalTimer);
      petalTimer = null;
    }
  }

  // ------------------------------------------------------------------------
  // 5. GENTLE BUILT-IN AMBIENT WEDDING MELODY (Web Audio API) + MP3 Support
  // ------------------------------------------------------------------------
  const musicEngine = (function () {
    let ctx = null;
    let masterGain = null;
    let timer = null;
    let playing = false;
    let noteIdx = 0;

    // Gentle romantic pentatonic notes inspired by Indian Raag Bhupali / Yaman warmth
    const melody = [
      261.63, 293.66, 329.63, 392.00, 440.00, 392.00,
      329.63, 293.66, 329.63, 440.00, 523.25, 440.00,
      392.00, 329.63, 293.66, 261.63
    ];

    function updateUI(active) {
      musicToggleBtn.classList.toggle("is-playing", active);
      musicToggleBtn.setAttribute("aria-pressed", String(active));
    }

    function playPluck(freq) {
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      harm.type = "sine";
      harm.frequency.setValueAtTime(freq * 2, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.14, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      osc.connect(env);
      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.04, now);
      harm.connect(harmGain);
      harmGain.connect(env);
      env.connect(masterGain);

      osc.start(now);
      harm.start(now);
      osc.stop(now + 2.0);
      harm.stop(now + 2.0);
    }

    function play() {
      if (CFG.music.audioSrc) {
        bgAudio.play().then(() => {
          playing = true;
          updateUI(true);
        }).catch(() => {
          playing = false;
          updateUI(false);
        });
        return;
      }

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctx) {
          ctx = new AudioCtx();
          masterGain = ctx.createGain();
          masterGain.gain.value = 0.24;
          masterGain.connect(ctx.destination);
        }
        if (ctx.state === "suspended") {
          ctx.resume();
        }
        if (playing) return;
        playing = true;
        updateUI(true);
        playPluck(melody[noteIdx % melody.length]);
        noteIdx++;
        timer = setInterval(() => {
          playPluck(melody[noteIdx % melody.length]);
          noteIdx++;
        }, 760);
      } catch (err) {
        playing = false;
        updateUI(false);
      }
    }

    function pause() {
      if (CFG.music.audioSrc) {
        bgAudio.pause();
      }
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playing = false;
      updateUI(false);
    }

    function toggle() {
      if (playing) pause();
      else play();
    }

    return {
      play,
      pause,
      toggle,
      isPlaying: () => playing
    };
  })();

  // ------------------------------------------------------------------------
  // 6. UNFOLDING INVITATION CARD (Auto-opens on scroll OR tap)
  // ------------------------------------------------------------------------
  function toggleFoldingCard(forceState) {
    const next = typeof forceState === "boolean"
      ? forceState
      : !foldingCardStage.classList.contains("is-open");
    foldingCardStage.classList.toggle("is-open", next);
    foldingCardStage.setAttribute("aria-expanded", String(next));
  }

  function setupFoldingCard() {
    if (!foldingCardStage) return;

    foldingCardStage.addEventListener("click", (e) => {
      // Allow clicking the Evaya Resort link inside the open card without collapsing it
      if (e.target.closest("a")) return;
      toggleFoldingCard();
    });

    foldingCardStage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFoldingCard();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 7. ACCURATE CALENDAR + SIGNATURE GLIDING HEART ANIMATION
  // ------------------------------------------------------------------------
  function buildCalendar() {
    if (!calGrid) return;
    calGrid.innerHTML = "";

    const { year, monthIndex, day: weddingDay } = CFG.date;
    const firstDayWeekday = new Date(year, monthIndex, 1).getDay(); // 0=Su .. 6=Sa
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();

    for (let b = 0; b < firstDayWeekday; b++) {
      const empty = document.createElement("span");
      empty.className = "cal-day is-empty";
      empty.setAttribute("aria-hidden", "true");
      calGrid.appendChild(empty);
    }

    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement("span");
      cell.className = "cal-day";
      cell.textContent = d;
      cell.dataset.day = String(d);
      cell.setAttribute("role", "gridcell");
      if (d === weddingDay) {
        cell.classList.add("is-wedding-day");
        cell.setAttribute("aria-label", `${CFG.date.fullDisplay} ${year} — Wedding Day`);
      }
      calGrid.appendChild(cell);
    }
  }

  function moveHeartToDay(dayNum) {
    const cell = calGrid.querySelector(`[data-day="${dayNum}"]`);
    if (!cell || !calHeartMarker) return;
    const gridRect = calGrid.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const x = cellRect.left - gridRect.left + (cellRect.width - 38) / 2;
    const y = cellRect.top - gridRect.top + (cellRect.height - 36) / 2;
    calHeartMarker.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  function playCalendarHeartSequence() {
    if (heartAnimStarted) return;
    heartAnimStarted = true;

    const weddingDay = CFG.date.day;
    // Playful path mimicking demo video before settling lovingly on the wedding date
    const path = [2, 6, 11, 18, 25, 29, 24, weddingDay];

    calHeartMarker.classList.remove("is-settled");
    calHeartMarker.classList.add("is-visible");
    calSelectedCaption.classList.remove("is-visible");

    path.forEach((d, idx) => {
      setTimeout(() => {
        moveHeartToDay(d);
        if (idx === path.length - 1) {
          setTimeout(() => {
            calHeartMarker.classList.add("is-settled");
            calSelectedCaption.classList.add("is-visible");
          }, 360);
        }
      }, idx * 340);
    });
  }

  // Re-align heart cleanly on resize
  window.addEventListener("resize", () => {
    if (heartAnimStarted) {
      moveHeartToDay(CFG.date.day);
    }
  });

  // ------------------------------------------------------------------------
  // 8. DOWNLOAD REAL .ICS CALENDAR FILE
  // ------------------------------------------------------------------------
  function downloadIcsFile() {
    const start = formatUtcForCalendar(new Date(CFG.date.isoStart));
    const end = formatUtcForCalendar(new Date(CFG.date.isoEnd));
    const now = formatUtcForCalendar(new Date());

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Komal & Iahitav Wedding//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:komal-iahitav-20270121@wedding-invite`,
      `DTSTAMP:${now}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${CFG.bride.firstName} & ${CFG.groom.firstName}'s Wedding`,
      `LOCATION:${CFG.venue.name}`,
      `DESCRIPTION:We warmly invite you to celebrate the wedding of ${CFG.bride.firstName} and ${CFG.groom.firstName} at ${CFG.venue.name}. Directions: ${CFG.venue.mapsUrl}`,
      `URL:${CFG.venue.mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Komal-and-Iahitav-Wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast("Saved! Komal & Iahitav wedding added to downloads.");
  }

  // ------------------------------------------------------------------------
  // 9. LIVE COUNTDOWN TIMER
  // ------------------------------------------------------------------------
  function updateCountdown() {
    const target = new Date(CFG.date.isoStart).getTime();
    const diff = Math.max(0, target - Date.now());

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("cdDays").textContent = String(days).padStart(2, "0");
    document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");
  }

  // ------------------------------------------------------------------------
  // 10. SCROLL OBSERVERS & BOTTOM BAR MORPH (Demo Video 00:09 vs 00:12+)
  // ------------------------------------------------------------------------
  function setupObservers() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");

          if (el === foldingCardStage) {
            setTimeout(() => toggleFoldingCard(true), 420);
          }

          if (el === calendarCard) {
            setTimeout(() => playCalendarHeartSequence(), 360);
          }
        });
      },
      { threshold: 0.25 }
    );

    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    // Swap replay button for menu button once scrolled past hero (matches demo video)
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const onHero = entry.isIntersecting;
          scrollCtaBtn.classList.toggle("hidden", !onHero);
          replayBtn.classList.toggle("hidden", !onHero);
          menuBtn.classList.toggle("hidden", onHero);
        });
      },
      { threshold: 0.35 }
    );
    heroObserver.observe(heroSection);
  }

  // ------------------------------------------------------------------------
  // 11. NAVIGATION SHEET & TOAST
  // ------------------------------------------------------------------------
  function openNavSheet() {
    navSheet.classList.add("is-open");
    navSheetBackdrop.classList.add("is-open");
    navSheet.setAttribute("aria-hidden", "false");
  }

  function closeNavSheet() {
    navSheet.classList.remove("is-open");
    navSheetBackdrop.classList.remove("is-open");
    navSheet.setAttribute("aria-hidden", "true");
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }

  // ------------------------------------------------------------------------
  // 12. INITIALIZE ALL
  // ------------------------------------------------------------------------
  function init() {
    applyConfig();
    generateSparkles();
    generatePearlSwags();
    buildCalendar();
    setupBowInteraction();
    setupFoldingCard();
    setupObservers();
    updateCountdown();
    setInterval(updateCountdown, 1000);

    skipOpeningBtn.addEventListener("click", () => openCurtain(true));
    replayBtn.addEventListener("click", replayOpening);
    musicToggleBtn.addEventListener("click", () => musicEngine.toggle());
    addToCalendarBtn.addEventListener("click", downloadIcsFile);

    menuBtn.addEventListener("click", openNavSheet);
    navSheetClose.addEventListener("click", closeNavSheet);
    navSheetBackdrop.addEventListener("click", closeNavSheet);

    navSheet.querySelectorAll("[data-close-sheet]").forEach((el) => {
      el.addEventListener("click", closeNavSheet);
    });
    navSheet.querySelector('[data-action="replay"]')?.addEventListener("click", replayOpening);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
