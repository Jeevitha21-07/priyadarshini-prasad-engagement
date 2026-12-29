(() => {
  const screens = Array.from(document.querySelectorAll(".screen"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const progressCount = document.getElementById("progress-count");
  const openBtn = document.getElementById("open-invite");
  const envelope = document.getElementById("envelope");
  const ambientLayer = document.getElementById("ambient-layer");

  let currentScreen = 1;
  let isTransitioning = false;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // 1. Ambient golden sparkles & subtle petals
  if (ambientLayer && !prefersReducedMotion) {
    for (let i = 0; i < 18; i += 1) {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.style.left = `${(i * 47 + 9) % 100}%`;
      sparkle.style.top = `${(i * 63 + 11) % 100}%`;
      sparkle.style.animationDelay = `${-(i % 7) * 0.55}s`;
      ambientLayer.appendChild(sparkle);
    }

    for (let i = 0; i < 8; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${(i * 13 + 6) % 95}%`;
      petal.style.animationDuration = `${11 + (i % 4) * 2.5}s`;
      petal.style.animationDelay = `${-(i * 1.9)}s`;
      ambientLayer.appendChild(petal);
    }
  }

  // 1b. Scatter Death By Chocolate emojis, transparent Corner House DBC, and interlocked band rings
  const scatteredMotifs = document.getElementById("scattered-motifs");
  if (scatteredMotifs) {
    const interlockedRingsSVG = `
      <svg class="motif-rings" viewBox="0 0 64 38" fill="none" aria-hidden="true">
        <!-- Left Band Ring -->
        <circle cx="23" cy="19" r="13" stroke="#C69C53" stroke-width="3.6" />
        <circle cx="23" cy="19" r="13" stroke="#DFC086" stroke-width="1" stroke-dasharray="3 2" />
        <!-- Right Band Ring -->
        <circle cx="41" cy="19" r="13" stroke="#5C1624" stroke-width="3.6" />
        <circle cx="41" cy="19" r="13" stroke="#C69C53" stroke-width="1.2" />
        <!-- Over/Under Interlock: Left ring passes OVER right ring at top intersection -->
        <path d="M29 7.5 A13 13 0 0 1 35 14" stroke="#C69C53" stroke-width="4" stroke-linecap="round" />
      </svg>
    `;

    // Positioned around outer decorative margins so center text, couple photos & top Ganesha corners stay unobstructed
    const placements = [
      { type: "rings", left: "3%", top: "24%", rot: "-12deg", delay: "0s" },
      { type: "magnet", left: "11%", top: "29%", rot: "-7deg", delay: "-1.1s" },
      { type: "gif", left: "3%", top: "38%", rot: "5deg", delay: "-0.6s" },
      {
        type: "dbc-emoji",
        left: "16%",
        top: "10%",
        rot: "10deg",
        delay: "-1.2s",
      },
      { type: "idol", left: "90%", top: "26%", rot: "4deg", delay: "-2.4s" },
      {
        type: "dbc-img",
        left: "79%",
        top: "8%",
        rot: "-8deg",
        delay: "-2.1s",
      },
      { type: "rings", left: "89%", top: "36%", rot: "14deg", delay: "-0.8s" },
      { type: "store", left: "3%", top: "56%", rot: "-6deg", delay: "-1.6s" },
      {
        type: "dbc-emoji",
        left: "8%",
        top: "47%",
        rot: "-15deg",
        delay: "-3.1s",
      },
      { type: "magnet", left: "88%", top: "56%", rot: "9deg", delay: "-2.9s" },
      { type: "gif", left: "91%", top: "73%", rot: "-8deg", delay: "-1.4s" },
      {
        type: "dbc-img",
        left: "92%",
        top: "46%",
        rot: "12deg",
        delay: "-1.8s",
      },
      { type: "rings", left: "7%", top: "70%", rot: "8deg", delay: "-2.7s" },
      { type: "idol", left: "15%", top: "76%", rot: "-5deg", delay: "-0.9s" },
      {
        type: "dbc-emoji",
        left: "83%",
        top: "68%",
        rot: "-10deg",
        delay: "-0.4s",
      },
      { type: "store", left: "79%", top: "80%", rot: "6deg", delay: "-2.0s" },
      {
        type: "dbc-emoji",
        left: "23%",
        top: "84%",
        rot: "16deg",
        delay: "-2.2s",
      },
      { type: "gif", left: "12%", top: "86%", rot: "-4deg", delay: "-2.8s" },
      { type: "rings", left: "72%", top: "85%", rot: "-14deg", delay: "-1.5s" },
    ];

    placements.forEach((item) => {
      const el = document.createElement("span");
      el.className = "motif-item";
      el.style.left = item.left;
      el.style.top = item.top;
      el.style.setProperty("--rot", item.rot);
      el.style.animationDelay = item.delay;

      if (item.type === "rings") {
        el.innerHTML = interlockedRingsSVG;
      } else if (item.type === "dbc-img") {
        el.innerHTML =
          '<img src="assets/corner-house-dbc.png" alt="" class="motif-dbc-mini" />';
      } else if (item.type === "magnet") {
        el.innerHTML =
          '<img src="assets/chikmagalur-magnet.png" alt="" class="motif-memory motif-memory--magnet" />';
      } else if (item.type === "store") {
        el.innerHTML =
          '<img src="assets/corner-house-store.png" alt="" class="motif-memory motif-memory--store" />';
      } else if (item.type === "idol") {
        el.innerHTML =
          '<img src="assets/lord-venkateswara.png" alt="" class="motif-memory motif-memory--idol" />';
      } else if (item.type === "gif") {
        el.innerHTML =
          '<img src="assets/memory-5.gif" alt="" class="motif-memory motif-memory--gif" />';
      } else {
        el.innerHTML = '<span class="motif-dbc-emoji">🍫</span>';
      }

      scatteredMotifs.appendChild(el);
    });
  }

  // 2. Staggered Line-by-Line Text Reveal Setup across all 5 screens
  const revealSelectorsByScreen = {
    1: [
      ".eyebrow",
      ".envelope",
      ".cover-title",
      ".cover-subtitle",
      ".nav-actions",
    ],
    2: [
      ".eyebrow",
      ".name-bride",
      ".parent-bride",
      ".name-amp",
      ".name-groom",
      ".parent-groom",
      ".gold-divider",
      ".invite-copy",
      ".nav-actions",
    ],
    3: [
      ".eyebrow",
      ".screen-heading",
      ".date-month",
      ".date-weekday",
      ".date-num",
      ".date-time",
      ".gold-divider",
      ".countdown",
      ".nav-actions",
    ],
    4: [
      ".eyebrow",
      ".venue-name",
      ".gold-divider",
      ".venue-address .reveal-line",
      ".nav-actions",
    ],
    5: [
      ".eyebrow",
      ".screen-heading",
      ".invite-copy",
      ".gold-divider",
      ".rsvp-support",
      ".nav-actions",
      ".closing-signature",
    ],
  };

  function setupScreenReveals() {
    screens.forEach((screenEl) => {
      const num = Number(screenEl.dataset.screen);
      const selectors = revealSelectorsByScreen[num] || [];
      const orderedItems = [];
      selectors.forEach((sel) => {
        screenEl.querySelectorAll(sel).forEach((el) => {
          if (!orderedItems.includes(el)) orderedItems.push(el);
        });
      });
      // Ensure .nav-actions buttons always appear last in DOM order on Screen 5
      orderedItems.sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );
      const baseDelay = num === 1 ? 140 : 260;
      const stepDelay = 280;
      orderedItems.forEach((el, idx) => {
        el.classList.add("reveal-item");
        el.style.setProperty(
          "--reveal-delay",
          `${baseDelay + idx * stepDelay}ms`,
        );
      });
    });
  }

  setupScreenReveals();

  // 3. Screen State Manager (only active screen is visible & interactive)
  function goToScreen(targetIndex) {
    const clamped = Math.max(1, Math.min(screens.length, targetIndex));
    if (clamped === currentScreen || isTransitioning) return;

    currentScreen = clamped;

    screens.forEach((screenEl) => {
      const num = Number(screenEl.dataset.screen);
      const active = num === currentScreen;
      screenEl.classList.remove("is-active");
      if (active) {
        // Force reflow so staggered reveal animation restarts cleanly every visit
        void screenEl.offsetWidth;
        screenEl.classList.add("is-active");
      }
      screenEl.setAttribute("aria-hidden", String(!active));
      if ("inert" in screenEl) {
        screenEl.inert = !active;
      }
    });

    dots.forEach((dotEl) => {
      const num = Number(dotEl.dataset.goto);
      dotEl.classList.toggle("is-active", num === currentScreen);
    });

    if (progressCount) {
      progressCount.textContent = `${currentScreen} / ${screens.length}`;
    }

    if (currentScreen === 5 && typeof loadAttendanceCount === "function") {
      loadAttendanceCount();
    }
  }

  // Initialize inert state on inactive screens
  screens.forEach((screenEl) => {
    const active = Number(screenEl.dataset.screen) === 1;
    screenEl.setAttribute("aria-hidden", String(!active));
    if ("inert" in screenEl) {
      screenEl.inert = !active;
    }
  });

  // 3. Screen 1: Envelope Opening -> Screen 2
  if (openBtn && envelope) {
    openBtn.addEventListener("click", () => {
      startMusic();
      if (isTransitioning) return;
      isTransitioning = true;
      envelope.classList.add("is-opening");
      openBtn.disabled = true;

      window.setTimeout(() => {
        isTransitioning = false;
        goToScreen(2);
        // Reset envelope in case user navigates back to Screen 1
        window.setTimeout(() => {
          envelope.classList.remove("is-opening");
          openBtn.disabled = false;
        }, 650);
      }, 900);
    });
  }

  // 4. Previous / Continue & Dot Navigation
  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => goToScreen(currentScreen + 1));
  });

  document.querySelectorAll("[data-prev]").forEach((btn) => {
    btn.addEventListener("click", () => goToScreen(currentScreen - 1));
  });

  dots.forEach((dotEl) => {
    dotEl.addEventListener("click", () => {
      const target = Number(dotEl.dataset.goto);
      if (target) goToScreen(target);
    });
  });

  // Keyboard Arrow Navigation
  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      goToScreen(currentScreen + 1);
    } else if (event.key === "ArrowLeft") {
      goToScreen(currentScreen - 1);
    }
  });

  // 5. Subtle Parallax on Desktop Pointer Move
  if (!prefersReducedMotion) {
    window.addEventListener("pointermove", (event) => {
      if (window.innerWidth < 820) return;
      const x = (event.clientX / window.innerWidth - 0.5) * 10;
      const y = (event.clientY / window.innerHeight - 0.5) * 10;
      document
        .querySelectorAll(".screen.is-active .bg-artwork img")
        .forEach((img) => {
          img.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
        });
    });
  }

  // 6. Live Countdown to January 20, 2027 at 10:30 AM IST (UTC+05:30)
  const eventTime = new Date("2027-01-20T10:30:00+05:30").getTime();
  const pad = (value) => String(value).padStart(2, "0");

  function updateCountdown() {
    const countdownEl = document.getElementById("countdown");
    if (!countdownEl) return;

    const remaining = eventTime - Date.now();
    if (remaining <= 0) {
      countdownEl.innerHTML =
        '<p class="date-month" style="grid-column: 1 / -1;">Today is the day. We can’t wait to celebrate with you!</p>';
      return;
    }

    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    if (daysEl) daysEl.textContent = Math.floor(remaining / 86400000);
    if (hoursEl)
      hoursEl.textContent = pad(Math.floor(remaining / 3600000) % 24);
    if (minutesEl)
      minutesEl.textContent = pad(Math.floor(remaining / 60000) % 60);
    if (secondsEl)
      secondsEl.textContent = pad(Math.floor(remaining / 1000) % 60);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // 7. Background Music (Start on Open Invitation, continuous across screens)
  const musicToggle = document.getElementById("music-toggle");
  const bgAudio = document.getElementById("bg-audio");

  let isPlaying = false;
  let userMuted = false;

  function setMusicState(playing) {
    isPlaying = playing;

    if (!musicToggle) return;

    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause background music" : "Play background music",
    );

    const label = musicToggle.querySelector(".music-label");

    if (label) {
      label.textContent = playing ? "Playing" : "Music";
    }
  }

  async function startMusic() {
    if (!bgAudio || userMuted) return false;

    try {
      bgAudio.loop = true;
      bgAudio.volume = 0.45;

      if (bgAudio.paused) {
        await bgAudio.play();
      }

      setMusicState(true);
      return true;
    } catch (error) {
      console.error("Background music failed:", error);
      setMusicState(false);
      return false;
    }
  }

  if (bgAudio) {
    bgAudio.addEventListener("play", () => setMusicState(true));
    bgAudio.addEventListener("pause", () => setMusicState(false));

    bgAudio.addEventListener("error", () => {
      console.error("Music file could not be loaded:", bgAudio.error);
      setMusicState(false);
    });
  }

  // Attempt automatic background music when website loads, and unlock on first interaction on mobile.
  if (bgAudio) {
    const unlockEvents = ["pointerdown", "touchstart", "click", "keydown"];

    function removeUnlockListeners() {
      unlockEvents.forEach((evt) => {
        document.removeEventListener(evt, handleFirstInteraction, true);
      });
    }

    function handleFirstInteraction(event) {
      if (userMuted || !bgAudio.paused) {
        removeUnlockListeners();
        return;
      }
      if (musicToggle && musicToggle.contains(event.target)) {
        return;
      }
      startMusic().then((started) => {
        if (started) {
          removeUnlockListeners();
        }
      });
    }

    unlockEvents.forEach((evt) => {
      document.addEventListener(evt, handleFirstInteraction, {
        capture: true,
        passive: true,
      });
    });

    startMusic().then((started) => {
      if (started) removeUnlockListeners();
    });

    window.addEventListener("load", () => {
      if (!userMuted && bgAudio.paused) {
        startMusic().then((started) => {
          if (started) removeUnlockListeners();
        });
      }
    });
  }

  // Music button: pause and resume.
  if (musicToggle && bgAudio) {
    musicToggle.addEventListener("click", async () => {
      if (!bgAudio.paused) {
        userMuted = true;
        bgAudio.pause();
        setMusicState(false);
      } else {
        userMuted = false;
        await startMusic();
      }
    });
  }
  // 8. Centralized Attendance Confirmation via Supabase RPC (+ optional Google Sheets sync)
  const SUPABASE_URL = "https://xcmwgmivsxvfyahoxjwf.supabase.co";
  const SUPABASE_KEY = "sb_publishable_tL1uHqOEz1wpK1dGkaZ-VQ_LNo6Eq3B";
  const GOOGLE_SHEETS_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbx1GdsnjpveWadMkFHvCe-GuXk3lJARwLAAoJ6yk2Ji9nj4icPe6uphaIiI0JcDyCAIhA/exec";
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpNameInput = document.getElementById("rsvp-name");
  const rsvpBtn = document.getElementById("rsvp-btn");
  const rsvpMessage = document.getElementById("rsvp-message");
  const rsvpCount = document.getElementById("rsvp-count");
  const DEVICE_TOKEN_KEY = "pp_engagement_device_token";
  const CONFIRMED_FLAG_KEY = "pp_engagement_confirmed";
  const CONFIRMED_NAME_KEY = "pp_engagement_guest_name";

  function getOrCreateDeviceToken() {
    try {
      let token = window.localStorage.getItem(DEVICE_TOKEN_KEY);
      if (token && /^[A-Za-z0-9_-]{16,128}$/.test(token)) {
        return token;
      }
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        token = window.crypto.randomUUID();
      } else if (window.crypto && window.crypto.getRandomValues) {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
          "",
        );
      } else {
        token = `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      }
      window.localStorage.setItem(DEVICE_TOKEN_KEY, token);
      return token;
    } catch {
      return `mem_${Date.now()}_${Math.random().toString(36).slice(2, 14)}`;
    }
  }

  async function sha256Hex(value) {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function renderRsvpCount(count) {
    if (!rsvpCount || typeof count !== "number" || Number.isNaN(count)) return;
    rsvpCount.textContent =
      count === 1 ? "1 Guest Confirmed" : `${count} Guests Confirmed`;
    rsvpCount.hidden = false;
  }

  function showRsvpMessage(text) {
    if (!rsvpMessage) return;
    rsvpMessage.textContent = text;
    rsvpMessage.hidden = false;
  }

  function supabaseHeaders() {
    return {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    };
  }

  async function callSupabaseRpc(fnName, payload = {}) {
    const res = await window.fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
      method: "POST",
      headers: supabaseHeaders(),
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Supabase RPC ${fnName} failed with ${res.status}`);
    }
    const raw = await res.json();
    return Array.isArray(raw) ? raw[0] : raw;
  }

  function extractCount(result) {
    if (typeof result === "number") return result;
    if (!result || typeof result !== "object") return null;
    const candidate =
      result.total_count ??
      result.count ??
      result.attendance_count ??
      result.total;
    return typeof candidate === "number" ? candidate : Number(candidate);
  }

  const deviceToken = getOrCreateDeviceToken();

  async function loadAttendanceCount() {
    try {
      const result = await callSupabaseRpc("get_attendance_count", {});
      const count = extractCount(result);
      if (count !== null && !Number.isNaN(count)) {
        renderRsvpCount(count);
      }
    } catch {
      // Keep count hidden if get_attendance_count RPC is unavailable.
    }
  }

  async function syncToGoogleSheets(guestName) {
    if (!GOOGLE_SHEETS_WEBHOOK_URL) return;
    try {
      await window.fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: guestName,
          confirmedAt: new Date().toISOString(),
        }),
      });
    } catch {
      // Do not block guest confirmation if Google Sheets sync fails.
    }
  }

  try {
    if (window.localStorage.getItem(CONFIRMED_FLAG_KEY) === "true") {
      if (rsvpBtn) rsvpBtn.classList.add("is-confirmed");
      if (rsvpForm) rsvpForm.hidden = true;
      const savedName = window.localStorage.getItem(CONFIRMED_NAME_KEY);
      showRsvpMessage(
        savedName
          ? `Thank you, ${savedName}! Your presence has already been confirmed.`
          : "Your presence has already been confirmed. Thank you!",
      );
    }
  } catch {
    // Ignore storage access errors.
  }

  loadAttendanceCount();

  if (rsvpNameInput) {
    rsvpNameInput.addEventListener("input", () => {
      rsvpNameInput.classList.remove("is-invalid");
    });
  }

  if (rsvpBtn) {
    let isSubmitting = false;
    rsvpBtn.addEventListener("click", async () => {
      if (isSubmitting) return;

      const guestName = rsvpNameInput ? rsvpNameInput.value.trim() : "";
      if (!guestName) {
        if (rsvpForm) rsvpForm.hidden = false;
        if (rsvpNameInput) {
          rsvpNameInput.classList.add("is-invalid");
          rsvpNameInput.focus();
        }
        showRsvpMessage("Please enter your name to confirm your presence.");
        return;
      }

      isSubmitting = true;
      rsvpBtn.disabled = true;

      try {
        const deviceHash = await sha256Hex(deviceToken);
        const result = await callSupabaseRpc("confirm_attendance", {
          p_device_hash: deviceHash,
          p_guest_name: guestName,
        });

        const count = extractCount(result);
        if (count !== null && !Number.isNaN(count)) {
          renderRsvpCount(count);
        }

        const alreadyConfirmed = Boolean(
          result &&
          typeof result === "object" &&
          (result.confirmed === false ||
            result.already_confirmed === true ||
            result.alreadyConfirmed === true ||
            result.status === "already_confirmed" ||
            result.inserted === false),
        );

        rsvpBtn.classList.add("is-confirmed");
        if (rsvpForm) rsvpForm.hidden = true;
        try {
          window.localStorage.setItem(CONFIRMED_FLAG_KEY, "true");
          window.localStorage.setItem(CONFIRMED_NAME_KEY, guestName);
        } catch {
          // Ignore storage errors.
        }

        if (alreadyConfirmed) {
          showRsvpMessage(
            "Your presence has already been confirmed. Thank you!",
          );
        } else {
          await syncToGoogleSheets(guestName);
          showRsvpMessage(
            `Thank you, ${guestName}! Your presence has been confirmed. We look forward to celebrating with you!`,
          );
        }
      } catch {
        showRsvpMessage(
          "Unable to confirm your presence right now. Please try again in a moment.",
        );
      } finally {
        isSubmitting = false;
        rsvpBtn.disabled = false;
      }
    });
  }
})();
