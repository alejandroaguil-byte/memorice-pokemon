// «Luz de lago». Tema original de 16 compases a 104 bpm.
// El reloj de Web Audio mantiene el pulso aunque varíe la tasa de cuadros.
const GameAudio = (() => {
  const eighth = 60 / 104 / 2;
  const harmony = [
    [53, 60, 64, 69],
    [55, 62, 65, 71],
    [52, 59, 62, 67],
    [57, 64, 67, 72],
    [50, 57, 60, 65],
    [55, 62, 67, 71],
    [48, 55, 64, 71],
    [48, 55, 62, 67],
    [53, 60, 67, 69],
    [55, 62, 65, 71],
    [52, 59, 62, 67],
    [57, 64, 67, 72],
    [50, 57, 60, 65],
    [55, 62, 65, 69],
    [48, 55, 64, 67],
    [48, 55, 62, 67],
  ];
  // Posición, nota MIDI y duración en corcheas. Las pausas dejan aire a los efectos.
  const melody = [
    [
      [0, 76, 2],
      [3, 72, 1],
      [4, 69, 2],
      [6, 72, 1],
    ],
    [
      [0, 74, 3],
      [4, 71, 2],
      [7, 67, 1],
    ],
    [
      [0, 71, 2],
      [2, 72, 1],
      [3, 74, 1],
      [4, 76, 2],
      [6, 79, 2],
    ],
    [
      [0, 76, 4],
      [6, 72, 1],
      [7, 71, 1],
    ],
    [
      [0, 69, 2],
      [3, 65, 1],
      [4, 69, 2],
      [6, 72, 2],
    ],
    [
      [0, 71, 3],
      [4, 67, 1],
      [5, 69, 1],
      [6, 71, 1],
    ],
    [
      [0, 72, 4],
      [5, 67, 1],
      [6, 64, 2],
    ],
    [
      [2, 67, 2],
      [5, 72, 1],
      [6, 74, 2],
    ],
    [
      [0, 76, 2],
      [2, 79, 1],
      [3, 81, 3],
      [6, 79, 1],
    ],
    [
      [0, 74, 2],
      [3, 71, 1],
      [4, 74, 2],
      [6, 79, 1],
    ],
    [
      [0, 76, 2],
      [3, 74, 1],
      [4, 71, 2],
      [6, 67, 1],
    ],
    [
      [0, 69, 3],
      [4, 72, 1],
      [5, 74, 1],
      [6, 76, 2],
    ],
    [
      [0, 77, 3],
      [4, 76, 2],
      [6, 72, 1],
    ],
    [
      [0, 74, 2],
      [3, 71, 1],
      [4, 67, 2],
      [6, 69, 1],
      [7, 71, 1],
    ],
    [
      [0, 72, 4],
      [5, 67, 1],
      [6, 64, 1],
    ],
    [
      [0, 60, 4],
      [6, 67, 1],
      [7, 72, 1],
    ],
  ];
  let ctx,
    music,
    fx,
    wave,
    noise,
    timer,
    step = 0,
    next = 0;
  let musicOn = true,
    effectsOn = true;

  function ensure() {
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio();
        music = ctx.createGain();
        fx = ctx.createGain();
        music.gain.value = 0;
        fx.gain.value = effectsOn ? 0.28 : 0;
        music.connect(ctx.destination);
        fx.connect(ctx.destination);
        wave = ctx.createPeriodicWave(
          new Float32Array(6),
          new Float32Array([0, 1, 0.2, 0.12, 0, 0.045]),
        );
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.1), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }
  function tone(bus, midi, at, duration, volume, type = 'bell', glide = 0) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain();
    if (type === 'bell') osc.setPeriodicWave(wave);
    else osc.type = type;
    const hz = 440 * 2 ** ((midi - 69) / 12);
    osc.frequency.setValueAtTime(hz, at);
    if (glide) osc.frequency.exponentialRampToValueAtTime(hz * 2 ** (glide / 12), at + duration * 0.8);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(volume, at + 0.009);
    env.gain.exponentialRampToValueAtTime(volume * 0.32, at + duration * 0.68);
    env.gain.linearRampToValueAtTime(0, at + duration);
    osc.connect(env).connect(bus);
    osc.start(at);
    osc.stop(at + duration + 0.01);
  }
  function brush(at, strong) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain();
    src.buffer = noise;
    filter.type = 'highpass';
    filter.frequency.value = strong ? 2100 : 6400;
    env.gain.setValueAtTime(strong ? 0.078 : 0.04, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + (strong ? 0.098 : 0.056));
    src.connect(filter).connect(env).connect(music);
    src.start(at);
  }
  function schedule() {
    if (next < ctx.currentTime - 0.15) next = ctx.currentTime + 0.025;
    while (next < ctx.currentTime + 0.14) {
      const bar = Math.floor(step / 8) % 16,
        beat = step % 8;
      const chord = harmony[bar];
      const t = next + (beat % 2 ? 0.017 : 0);
      const note = melody[bar].find((n) => n[0] === beat);
      if (note) {
        tone(music, note[1], t, eighth * note[2] * 0.98, 0.26);
        tone(music, note[1], t + eighth * 1.48, eighth * note[2], 0.045, 'sine');
      }
      if (beat === 0 || beat === 4) {
        tone(music, chord[beat === 4 && bar % 2 ? 1 : 0] - 12, t, eighth * 3.2, 0.35, 'triangle');
        tone(music, 44, t, 0.13, 0.25, 'sine', -16);
      }
      if (beat % 2) tone(music, chord[[0, 2, 0, 1, 0, 3, 0, 2][beat]], t, 0.43, 0.115, 'triangle');
      if (bar >= 8 && beat % 2 === 0) tone(music, chord[beat / 2] + 12, t, 0.19, 0.037, 'square');
      if (beat % 2 || beat === 2 || beat === 6) brush(t, beat === 2 || beat === 6);
      step = (step + 1) % 128;
      next += eighth;
    }
  }
  function start() {
    if (!musicOn || !ensure() || timer) return;
    music.gain.setTargetAtTime(0.22, ctx.currentTime, 0.07);
    next = ctx.currentTime + 0.045;
    schedule();
    timer = setInterval(schedule, 45);
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    if (music) music.gain.setTargetAtTime(0, ctx.currentTime, 0.024);
  }
  function configure(song, effects) {
    musicOn = song;
    effectsOn = effects;
    if (!song) pause();
    if (fx) fx.gain.setTargetAtTime(effects ? 0.28 : 0, ctx.currentTime, 0.01);
  }
  function play(name, streak = 1) {
    if (!effectsOn || !ensure()) return;
    const t = ctx.currentTime + 0.01;
    const chime = (notes, gap, vol = 0.34) =>
      notes.forEach((n, i) => tone(fx, n, t + i * gap, gap * 2.8, vol));
    switch (name) {
      case 'flip':
        tone(fx, 65, t, 0.095, 0.31, 'triangle', 12);
        break;
      case 'ui':
        tone(fx, 81, t, 0.11, 0.25);
        break;
      case 'miss':
        tone(fx, 58, t, 0.15, 0.23, 'triangle', -3);
        break;
      case 'match':
        chime(
          [72, 76, 79, 84].map((n) => n + Math.min(streak - 1, 6)),
          0.068,
        );
        break;
      case 'special':
        chime([76, 79, 83, 86, 91, 95], 0.066);
        break;
      case 'hint':
        chime([72, 79, 84, 88, 84, 79], 0.085, 0.22);
        break;
      case 'deal':
        chime([60, 67, 72], 0.065, 0.24);
        break;
      case 'timeout':
        chime([72, 69, 65, 60], 0.18);
        break;
      case 'win':
        chime([72, 76, 79, 84, 83, 79, 81, 86, 88], 0.12);
        [48, 55, 60, 64, 67, 72].forEach((n) => tone(fx, n, t + 0.96, 0.96, 0.15, 'triangle'));
        break;
    }
  }
  return { configure, start, pause, play };
})();
