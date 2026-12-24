/* =========================================================
   Interactive Birthday Website — Andy Kuntjoro #27
   Single-page multi-step state machine + Audio + FX Canvas
   ========================================================= */

(() => {
  'use strict';

  const TIKTOK_URL = 'https://vt.tiktok.com/ZSGoB9whH/';
  const TARGET_SCORE = 5;

  const PLAYERS = {
    spiker: {
      id: 'spiker',
      role: 'Outside Spiker',
      tag: 'Ace Strike',
      img: 'assets/player_spiker.jpg',
    },
    setter: {
      id: 'setter',
      role: 'Setter',
      tag: 'Playmaker',
      img: 'assets/player_setter.jpg',
    },
    libero: {
      id: 'libero',
      role: 'Libero',
      tag: 'Guardian',
      img: 'assets/player_libero.jpg',
    },
  };

  const CALLOUTS = ['NICE!', 'BAGUS!', 'SMASH!', 'KEREN!', 'ACE!'];

  const state = {
    step: 1,
    selectedPlayer: PLAYERS.spiker,
    hasChosenPlayer: false,
    guessAttempts: 0,
    guessSolved: false,
    score: 0,
    candleBlown: false,
    isPlaying: false,
    usingFallbackSynth: false,
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const screens = [1, 2, 3, 4, 5].map((n) => $(`step-${n}`));
  const setLabel = $('setLabel');
  const setDots = Array.from(document.querySelectorAll('.set-dot'));

  /* =========================================================
     FX Canvas: Blooming Flower Petals & Celebration Confetti
     ========================================================= */
  const canvas = $('fxCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let fxRaf = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnPetals(count = 75) {
    const colors = ['#ffd6e7', '#ffffff', '#b8dcff', '#ffe49e', '#ffadc6', '#74b9ff'];
    for (let i = 0; i < count; i++) {
      const fromTop = i < count * 0.55;
      particles.push({
        type: 'petal',
        x: fromTop ? Math.random() * window.innerWidth : window.innerWidth / 2 + (Math.random() - 0.5) * 180,
        y: fromTop ? -20 - Math.random() * 140 : window.innerHeight * 0.45 + (Math.random() - 0.5) * 80,
        vx: fromTop ? (Math.random() - 0.5) * 2.2 : (Math.random() - 0.5) * 9,
        vy: fromTop ? 1.4 + Math.random() * 2.4 : -6 - Math.random() * 7,
        gravity: fromTop ? 0.025 : 0.14,
        swayAmp: 0.6 + Math.random() * 1.4,
        swayFreq: 0.02 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        size: 7 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.09,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0022 + Math.random() * 0.0022,
      });
    }
    startFxLoop();
  }

  function spawnConfetti(count = 130) {
    const colors = ['#1e73ff', '#4da3ff', '#f8fafc', '#f5c542', '#ffe08a', '#38bdf8'];
    for (let i = 0; i < count; i++) {
      const burstCenter = i < count * 0.6;
      particles.push({
        type: i % 5 === 0 ? 'circle' : 'ribbon',
        x: burstCenter ? window.innerWidth * 0.5 + (Math.random() - 0.5) * 120 : Math.random() * window.innerWidth,
        y: burstCenter ? window.innerHeight * 0.46 : -20 - Math.random() * 180,
        vx: burstCenter ? (Math.random() - 0.5) * 13 : (Math.random() - 0.5) * 3,
        vy: burstCenter ? -5 - Math.random() * 11 : 1.8 + Math.random() * 3.5,
        gravity: burstCenter ? 0.22 : 0.055,
        drag: burstCenter ? 0.985 : 0.996,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0026 + Math.random() * 0.0028,
      });
    }
    startFxLoop();
  }

  function startFxLoop() {
    if (fxRaf) return;
    fxRaf = requestAnimationFrame(stepFx);
  }

  function stepFx() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0 && p.y < window.innerHeight + 60);

    for (const p of particles) {
      p.vy += p.gravity;
      if (p.drag) {
        p.vx *= p.drag;
        p.vy *= p.drag;
      }
      if (p.type === 'petal') {
        p.phase += p.swayFreq;
        p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
      } else {
        p.x += p.vx;
      }
      p.y += p.vy;
      p.rot += p.vRot;
      p.life -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.type === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(p.size * 0.25, -p.size * 0.08, p.size * 0.38, p.size * 0.22, 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      fxRaf = requestAnimationFrame(stepFx);
    } else {
      fxRaf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* =========================================================
     Audio Controller: <audio> + Soft Web Audio Fallback
     ========================================================= */
  const bgMusic = $('bgMusic');
  const audioBtn = $('audioBtn');
  const audioWrap = $('audioWrap');
  const iconMuted = $('iconMuted');
  const iconPlaying = $('iconPlaying');
  const audioToast = $('audioToast');

  let audioCtx = null;
  let synthTimer = null;
  let toastTimer = null;
  let noteStep = 0;

  bgMusic.loop = true;
  bgMusic.volume = 0.55;

  // Soft warm birthday music-box chord & melody notes (Hz)
  const melody = [
    392.0, 392.0, 440.0, 392.0, 523.25, 493.88,
    0,
    392.0, 392.0, 440.0, 392.0, 587.33, 523.25,
    0,
    392.0, 392.0, 783.99, 659.25, 523.25, 493.88, 440.0,
    0,
    698.46, 698.46, 659.25, 523.25, 587.33, 523.25,
    0, 0,
  ];

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, dur = 0.28, gainPeak = 0.055, type = 'sine') {
    if (!audioCtx || freq <= 0) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playSfx(kind) {
    ensureAudioCtx();
    if (!audioCtx) return;
    if (kind === 'select') {
      playTone(523.25, 0.14, 0.06, 'triangle');
      setTimeout(() => playTone(659.25, 0.2, 0.06, 'triangle'), 70);
    } else if (kind === 'wrong') {
      playTone(290, 0.16, 0.05, 'triangle');
      setTimeout(() => playTone(235, 0.22, 0.05, 'triangle'), 100);
    } else if (kind === 'bloom') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.32, 0.055, 'sine'), idx * 85)
      );
    } else if (kind === 'hit') {
      playTone(340, 0.09, 0.07, 'triangle');
      setTimeout(() => playTone(520, 0.1, 0.045, 'sine'), 25);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.35, 0.06, 'triangle'), idx * 90)
      );
    } else if (kind === 'blow') {
      [392.0, 493.88, 587.33, 783.99, 987.77, 1046.5].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.45, 0.06, 'sine'), idx * 110)
      );
    }
  }

  function showAudioToast(html) {
    audioToast.innerHTML = html;
    audioToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => audioToast.classList.remove('show'), 5200);
  }

  function setAudioUI(playing) {
    state.isPlaying = playing;
    audioBtn.classList.toggle('playing', playing);
    audioWrap.classList.toggle('is-playing', playing);
    iconMuted.classList.toggle('hidden', playing);
    iconPlaying.classList.toggle('hidden', !playing);
    audioBtn.setAttribute('aria-label', playing ? 'Jeda musik latar' : 'Putar musik latar');
  }

  function startSynthLoop() {
    ensureAudioCtx();
    state.usingFallbackSynth = true;
    clearInterval(synthTimer);
    synthTimer = setInterval(() => {
      if (!state.isPlaying || !state.usingFallbackSynth) return;
      const n = melody[noteStep % melody.length];
      if (n > 0) {
        playTone(n, 0.42, 0.042, 'sine');
        playTone(n / 2, 0.45, 0.015, 'triangle');
      }
      noteStep++;
    }, 390);
  }

  function stopSynthLoop() {
    clearInterval(synthTimer);
    synthTimer = null;
  }

  let userMuted = false;
  let autoUnlockBound = false;

  async function startAudio({ showFallbackNotice = true } = {}) {
    ensureAudioCtx();
    // Try <audio> element first (user's MP3 replacement)
    try {
      const hasSrc = bgMusic.querySelector('source')?.getAttribute('src');
      if (hasSrc) {
        await bgMusic.play();
        state.usingFallbackSynth = false;
        setAudioUI(true);
        return true;
      }
    } catch (_) {
      // Fallback to gentle music-box loop if assets/music.mp3 is missing or blocked
    }

    // Only start Web Audio synth when AudioContext is actually running (unlocked by gesture)
    if (audioCtx && audioCtx.state === 'suspended') {
      try {
        await audioCtx.resume();
      } catch (_) {}
    }
    if (audioCtx && audioCtx.state === 'running' && !userMuted) {
      startSynthLoop();
      setAudioUI(true);
      if (showFallbackNotice) {
        showAudioToast(
          `Memutar melodi bawaan. Ganti <code>assets/music.mp3</code> dengan audio dari <a href="${TIKTOK_URL}" target="_blank" rel="noopener">link TikTok ini</a>.`
        );
      }
      return true;
    }
    return false;
  }

  async function toggleAudio() {
    if (state.isPlaying) {
      userMuted = true;
      bgMusic.pause();
      stopSynthLoop();
      setAudioUI(false);
      return;
    }

    userMuted = false;
    await startAudio({ showFallbackNotice: true });
  }

  audioBtn.addEventListener('click', toggleAudio);

  // Autoplay attempt on open + seamless unlock on first tap anywhere
  function handleFirstGesture(e) {
    if (userMuted || state.isPlaying) {
      cleanupAutoUnlock();
      return;
    }
    if (e.target.closest('#audioBtn') || e.target.closest('.audio-pill')) return;
    cleanupAutoUnlock();
    startAudio({ showFallbackNotice: false });
  }

  function cleanupAutoUnlock() {
    if (!autoUnlockBound) return;
    autoUnlockBound = false;
    document.removeEventListener('pointerdown', handleFirstGesture);
    document.removeEventListener('keydown', handleFirstGesture);
  }

  function initAutoplay() {
    // Try silent autoplay first (works if browser permits it)
    const hasSrc = bgMusic.querySelector('source')?.getAttribute('src');
    if (hasSrc) {
      bgMusic.load();
      bgMusic.play()
        .then(() => {
          state.usingFallbackSynth = false;
          setAudioUI(true);
        })
        .catch(() => {
          // Blocked by browser policy — start on very first tap/key
          bindAutoUnlock();
        });
    } else {
      bindAutoUnlock();
    }
  }

  function bindAutoUnlock() {
    if (autoUnlockBound) return;
    autoUnlockBound = true;
    document.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    document.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  initAutoplay();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !userMuted) {
      bgMusic.play().catch(() => {});
    }
  });

  /* =========================================================
     Step Router
     ========================================================= */
  function goToStep(stepNum) {
    state.step = stepNum;
    screens.forEach((el, idx) => {
      el.classList.toggle('active', idx + 1 === stepNum);
    });
    setLabel.textContent = `SET 0${stepNum} / 05`;
    setDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx + 1 === stepNum);
      dot.classList.toggle('done', idx + 1 < stepNum);
    });

    if (stepNum === 4) {
      prepareGameCourt();
    } else {
      stopGameLoop();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     STEP 1: Pilih Karakter → Andy Kuntjoro #27
     ========================================================= */
  const charCards = Array.from(document.querySelectorAll('.char-card'));
  const jerseyReveal = $('jerseyReveal');
  const jerseyImg = $('jerseyImg');
  const greetingCharacter = $('greetingCharacter');
  const jerseyRole = $('jerseyRole');
  const toStep2Btn = $('toStep2Btn');

  charCards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.dataset.player;
      const chosen = PLAYERS[key];
      if (!chosen) return;

      state.selectedPlayer = chosen;
      state.hasChosenPlayer = true;

      charCards.forEach((c) => c.classList.toggle('selected', c === card));
      jerseyImg.src = chosen.img;
      jerseyImg.alt = chosen.role;
      greetingCharacter.src = chosen.img;
      greetingCharacter.alt = `${chosen.role} menyapa Andy`;
      jerseyRole.textContent = `${chosen.role} • ${chosen.tag}`;

      jerseyReveal.classList.remove('hidden', 'reveal-anim');
      void jerseyReveal.offsetWidth; // restart shine & pop animation
      jerseyReveal.classList.add('reveal-anim');
      playSfx('select');
    });
  });

  toStep2Btn.addEventListener('click', () => {
    if (!state.hasChosenPlayer) return;
    goToStep(2);
  });

  /* =========================================================
     STEP 2: Tebak Kartu (Scripted / Rigged Logic)
     - 1st click: ALWAYS WRONG
     - 2nd click: ALWAYS RIGHT + flower bouquet + confetti
     ========================================================= */
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  const guessFeedback = $('guessFeedback');
  const toStep3Btn = $('toStep3Btn');

  const BOUQUET_SVG = `
    <svg class="bouquet-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path d="M40 72 L60 112 L80 72 Z" fill="#1E73FF"/>
      <path d="M45 72 L60 105 L75 72 Z" fill="#4DA3FF"/>
      <path d="M48 80 Q60 72 72 80" stroke="#F5C542" stroke-width="5" stroke-linecap="round"/>
      <circle cx="60" cy="40" r="14" fill="#FFD1E3"/>
      <circle cx="60" cy="40" r="6" fill="#F5C542"/>
      <circle cx="38" cy="52" r="12" fill="#FFFFFF"/>
      <circle cx="38" cy="52" r="5" fill="#4DA3FF"/>
      <circle cx="82" cy="52" r="12" fill="#DCEBFF"/>
      <circle cx="82" cy="52" r="5" fill="#F5C542"/>
      <circle cx="48" cy="28" r="10" fill="#FFE6EE"/>
      <circle cx="48" cy="28" r="4" fill="#F5C542"/>
      <circle cx="72" cy="28" r="10" fill="#B8DCFF"/>
      <circle cx="72" cy="28" r="4" fill="#FFFFFF"/>
      <circle cx="60" cy="60" r="11" fill="#FFC0D9"/>
      <circle cx="60" cy="60" r="4.5" fill="#FFFFFF"/>
    </svg>
  `;

  flipCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (state.guessSolved || card.classList.contains('flipped')) return;

      state.guessAttempts += 1;
      const front = card.querySelector('.flip-front');

      if (state.guessAttempts === 1) {
        // RIGGED: first click is ALWAYS WRONG
        front.classList.remove('is-right');
        front.classList.add('is-wrong');
        front.innerHTML = `
          <div class="card-result-emoji" aria-hidden="true">😅</div>
          <div class="card-result-title">Zonk!</div>
          <div class="card-result-sub">Hampir aja tuh, bukan yang ini!</div>
        `;
        card.classList.add('flipped');
        card.disabled = true;
        setTimeout(() => card.classList.add('wrong-shake'), 380);

        guessFeedback.textContent = 'Yahh belum tepat, coba pilih yang lain!';
        guessFeedback.className = 'guess-feedback wrong';
        playSfx('wrong');
      } else {
        // RIGGED: second click is ALWAYS RIGHT
        state.guessSolved = true;
        front.classList.remove('is-wrong');
        front.classList.add('is-right');
        front.innerHTML = `
          ${BOUQUET_SVG}
          <div class="card-result-title">Ketemu!</div>
          <div class="card-result-sub">Bunga spesial buat Bang Andy!</div>
        `;
        card.classList.add('flipped');
        flipCards.forEach((c) => (c.disabled = true));

        guessFeedback.textContent = 'Yey! Kamu beruntung banget hari ini! 🌸';
        guessFeedback.className = 'guess-feedback right';
        toStep3Btn.classList.remove('hidden');

        playSfx('bloom');
        spawnPetals(90);
        setTimeout(() => spawnPetals(45), 420);
      }
    });
  });

  toStep3Btn.addEventListener('click', () => goToStep(3));

  /* =========================================================
     STEP 3: Amplop & Pop-up Surat
     ========================================================= */
  const envelopeBtn = $('envelopeBtn');
  const letterModalOverlay = $('letterModalOverlay');
  const letterCloseBtn = $('letterCloseBtn');
  const toStep4Btn = $('toStep4Btn');

  envelopeBtn.addEventListener('click', () => {
    envelopeBtn.classList.add('open');
    playSfx('select');
    setTimeout(() => {
      letterModalOverlay.classList.add('show');
      letterModalOverlay.setAttribute('aria-hidden', 'false');
    }, 420);
  });

  function closeLetterModal() {
    letterModalOverlay.classList.remove('show');
    letterModalOverlay.setAttribute('aria-hidden', 'true');
  }

  letterCloseBtn.addEventListener('click', closeLetterModal);
  letterModalOverlay.addEventListener('click', (e) => {
    if (e.target === letterModalOverlay) closeLetterModal();
  });

  toStep4Btn.addEventListener('click', () => {
    closeLetterModal();
    setTimeout(() => goToStep(4), 180);
  });

  /* =========================================================
     STEP 4: Mini-Game Voli Anime (Target Skor 5)
     ========================================================= */
  const court = $('court');
  const courtOverlay = $('courtOverlay');
  const startGameBtn = $('startGameBtn');
  const courtPlayer = $('courtPlayer');
  const courtPlayerImg = $('courtPlayerImg');
  const ballEl = $('volleyball');
  const ballShadow = $('ballShadow');
  const scoreText = $('scoreText');
  const hudBalls = Array.from(document.querySelectorAll('.hud-ball'));
  const gameToast = $('gameToast');
  const winModalOverlay = $('winModalOverlay');
  const toStep5Btn = $('toStep5Btn');

  let gameRaf = null;
  let gameActive = false;
  let gamePaused = false;
  let lastTs = 0;
  let toastGameTimer = null;

  const ball = {
    x: 200,
    y: 90,
    vx: 110,
    vy: 0,
    rot: 0,
    vRot: 120,
    radius: 37,
  };

  function updateScoreUI() {
    scoreText.textContent = `SKOR: ${state.score} / ${TARGET_SCORE}`;
    hudBalls.forEach((b, idx) => {
      b.classList.toggle('filled', idx < state.score);
    });
  }

  function showGameToast(msg) {
    gameToast.textContent = msg;
    gameToast.classList.add('show');
    clearTimeout(toastGameTimer);
    toastGameTimer = setTimeout(() => gameToast.classList.remove('show'), 1400);
  }

  function prepareGameCourt() {
    courtPlayerImg.src = state.selectedPlayer.img;
    courtPlayerImg.alt = state.selectedPlayer.role;
    state.score = 0;
    updateScoreUI();
    courtOverlay.classList.remove('hidden');
    ballEl.classList.add('hidden');
    ballShadow.classList.add('hidden');
    winModalOverlay.classList.remove('show');
    winModalOverlay.setAttribute('aria-hidden', 'true');
  }

  function serveBall() {
    const cw = court.clientWidth || 360;
    ball.x = cw * (0.28 + Math.random() * 0.44);
    ball.y = 66;
    ball.vx = (Math.random() < 0.5 ? -1 : 1) * (58 + Math.random() * 48);
    ball.vy = 20;
    ball.vRot = ball.vx * 1.8;
    ballEl.classList.remove('hidden');
    ballShadow.classList.remove('hidden');
    renderBall();
  }

  function renderBall() {
    const ch = court.clientHeight || 400;
    ballEl.style.left = `${ball.x}px`;
    ballEl.style.top = `${ball.y}px`;
    ballEl.style.transform = `translate(-50%, -50%) rotate(${ball.rot}deg)`;

    const heightRatio = Math.max(0.25, Math.min(1, ball.y / (ch - 32)));
    ballShadow.style.left = `${ball.x}px`;
    ballShadow.style.transform = `translateX(-50%) scale(${0.45 + heightRatio * 0.7})`;
    ballShadow.style.opacity = `${0.18 + heightRatio * 0.42}`;
  }

  function spawnImpact(x, y, label) {
    const ring = document.createElement('div');
    ring.className = 'impact-ring';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    court.appendChild(ring);
    setTimeout(() => ring.remove(), 460);

    const text = document.createElement('div');
    text.className = 'float-callout';
    text.textContent = label;
    text.style.left = `${x}px`;
    text.style.top = `${Math.max(40, y - 24)}px`;
    court.appendChild(text);
    setTimeout(() => text.remove(), 740);
  }

  function startGame() {
    courtOverlay.classList.add('hidden');
    state.score = 0;
    updateScoreUI();
    gameActive = true;
    gamePaused = false;
    lastTs = performance.now();
    serveBall();
    if (!gameRaf) gameRaf = requestAnimationFrame(gameLoop);
  }

  function stopGameLoop() {
    gameActive = false;
    if (gameRaf) {
      cancelAnimationFrame(gameRaf);
      gameRaf = null;
    }
  }

  function gameLoop(ts) {
    if (!gameActive) {
      gameRaf = null;
      return;
    }
    const dt = Math.min((ts - lastTs) / 1000, 0.045);
    lastTs = ts;

    if (!gamePaused) {
      const cw = court.clientWidth || 360;
      const ch = court.clientHeight || 400;
      const gravity = 460; // friendly forgiving gravity for mobile & desktop

      ball.vy += gravity * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rot += ball.vRot * dt;

      // Side walls bounce
      if (ball.x < ball.radius + 8) {
        ball.x = ball.radius + 8;
        ball.vx = Math.abs(ball.vx) * 0.92;
      } else if (ball.x > cw - ball.radius - 8) {
        ball.x = cw - ball.radius - 8;
        ball.vx = -Math.abs(ball.vx) * 0.92;
      }

      // Ceiling gentle bounce
      if (ball.y < ball.radius + 6) {
        ball.y = ball.radius + 6;
        ball.vy = Math.abs(ball.vy) * 0.65;
      }

      // Player subtly tracks the ball horizontally
      const clampedX = Math.max(66, Math.min(cw - 66, ball.x));
      courtPlayer.style.left = `${clampedX}px`;

      // Ball hit floor -> forgiving auto re-serve
      if (ball.y > ch - ball.radius - 16) {
        gamePaused = true;
        showGameToast('Ups jatuh! Ayo serve lagi!');
        playSfx('wrong');
        setTimeout(() => {
          if (!gameActive) return;
          serveBall();
          gamePaused = false;
          lastTs = performance.now();
        }, 750);
      }

      renderBall();
    }

    gameRaf = requestAnimationFrame(gameLoop);
  }

  function handleBallHit(e) {
    e.preventDefault();
    if (!gameActive || gamePaused) return;

    const cw = court.clientWidth || 360;
    state.score += 1;
    updateScoreUI();

    const label = CALLOUTS[(state.score - 1) % CALLOUTS.length];
    spawnImpact(ball.x, ball.y, label);
    playSfx('hit');

    // Animate anime player jumping
    courtPlayer.classList.remove('bump');
    void courtPlayer.offsetWidth;
    courtPlayer.classList.add('bump');

    if (state.score >= TARGET_SCORE) {
      gameActive = false;
      ballEl.classList.add('hidden');
      ballShadow.classList.add('hidden');
      playSfx('win');
      spawnConfetti(85);
      setTimeout(() => {
        winModalOverlay.classList.add('show');
        winModalOverlay.setAttribute('aria-hidden', 'false');
      }, 360);
      return;
    }

    // Pop volleyball upward toward center-ish for fun playability
    const targetDir = ball.x > cw * 0.5 ? -1 : 1;
    ball.vy = -(360 + Math.random() * 55);
    ball.vx = targetDir * (75 + Math.random() * 75);
    ball.vRot = ball.vx * 2.4;
  }

  ballEl.addEventListener('pointerdown', handleBallHit);
  startGameBtn.addEventListener('click', startGame);

  toStep5Btn.addEventListener('click', () => {
    winModalOverlay.classList.remove('show');
    winModalOverlay.setAttribute('aria-hidden', 'true');
    goToStep(5);
  });

  /* =========================================================
     STEP 5: Kue Ulang Tahun & Tiup Lilin
     ========================================================= */
  const cakeBtn = $('cakeBtn');
  const blowCandleBtn = $('blowCandleBtn');
  const closingMessage = $('closingMessage');
  const closingActions = $('closingActions');
  const replayConfettiBtn = $('replayConfettiBtn');
  const restartBtn = $('restartBtn');
  const cakeHint = $('cakeHint');

  function blowCandle() {
    if (state.candleBlown) return;
    state.candleBlown = true;

    cakeBtn.classList.add('blown');
    blowCandleBtn.classList.add('hidden');
    cakeHint.textContent = 'Make a wish, Bang Andy! ✨';
    closingMessage.classList.add('show');
    closingActions.classList.remove('hidden');

    playSfx('blow');
    spawnConfetti(160);
    setTimeout(() => spawnConfetti(90), 550);
  }

  cakeBtn.addEventListener('click', blowCandle);
  blowCandleBtn.addEventListener('click', blowCandle);
  replayConfettiBtn.addEventListener('click', () => {
    playSfx('bloom');
    spawnConfetti(120);
  });

  restartBtn.addEventListener('click', () => {
    // Reset all step states cleanly
    state.hasChosenPlayer = false;
    state.guessAttempts = 0;
    state.guessSolved = false;
    state.score = 0;
    state.candleBlown = false;

    charCards.forEach((c) => c.classList.remove('selected'));
    jerseyReveal.classList.add('hidden');

    flipCards.forEach((c) => {
      c.classList.remove('flipped', 'wrong-shake');
      c.disabled = false;
    });
    guessFeedback.textContent = '';
    guessFeedback.className = 'guess-feedback';
    toStep3Btn.classList.add('hidden');

    envelopeBtn.classList.remove('open');
    closeLetterModal();

    cakeBtn.classList.remove('blown');
    blowCandleBtn.classList.remove('hidden');
    cakeHint.textContent = 'Klik tombol di bawah atau langsung tap lilinnya!';
    closingMessage.classList.remove('show');
    closingActions.classList.add('hidden');

    goToStep(1);
  });
})();
