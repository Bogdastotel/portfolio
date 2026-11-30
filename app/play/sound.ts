/**
 * Sound for the 3D world, synthesised with the Web Audio API so there are no
 * audio files to download. Browsers only allow audio after a user gesture, so
 * nothing is created until `unlock()` is called from a key press or tap.
 */
export type Sound = {
  unlock: () => void;
  setMuted: (muted: boolean) => void;
  /** speed is 0 to 1 of top speed; throttle is true while accelerating. */
  engine: (speed: number, throttle: boolean) => void;
  /** A short squeak: a tyre chirping in a hard turn, or the brakes squeaking as the car pulls up. */
  squeak: (kind: "tyre" | "brake") => void;
  /** Hitting something solid. strength is 0 to 1. */
  bump: (strength: number) => void;
  /** Knocking a crate. strength is 0 to 1. */
  knock: (strength: number) => void;
  /** Arriving at a project. */
  chime: () => void;
  /** Picking up a coin. */
  coin: () => void;
  /** Driving over a boost pad. */
  boost: () => void;
  /** Bouncing off a bumper. */
  boing: () => void;
  /** A goal, a strike, or the last coin. */
  fanfare: () => void;
  horn: () => void;
  /** Background music, separate from the sound effects. */
  setMusic: (on: boolean) => void;
  dispose: () => void;
};

const VOLUME = 0.55;
/**
 * The engine is a V10 race engine. One engine cycle is two turns of the crank, and the ten cylinders each fire once
 * in it, so the sound is built on the cycle frequency (rpm / 120) with its tenth harmonic, the firing note, the
 * loudest. Revs climb steadily with speed, with no gear changes to drop them back: from idle at a standstill to
 * TOP_RPM at the car's own top speed, and on to the redline only under a boost.
 */
const IDLE_RPM = 6500;
const TOP_RPM = 16800;
const REDLINE_RPM = 18500;
/**
 * Loops cut from a recording of a real V10 accelerating, each steadied at the rpm in its name (/sounds/v10-<rpm>.wav).
 * The two nearest the current revs play, crossfaded, each sped up or slowed down a little to land exactly on them.
 * The top one is several seconds long, so that holding top speed does not sound like a short clip repeating.
 * Until they have loaded, or if any is missing, the synthesised engine below plays instead.
 */
const LOOP_RPMS = [10300, 11820, 13260, 14520];
/**
 * How strongly the lowest loop's speed follows the revs below its own rpm. The recording has nothing under about
 * 10,000 rpm, and a loop slowed all the way down to idle stops sounding like the real thing, so the range is squeezed.
 */
const LOW_SPREAD = 0.6;
/** How much louder the engine is at full boost: 0.8 is nearly double. */
const BOOST_LOUDNESS = 0.8;
/** Seconds the extra surge lasts when a boost is triggered. */
const BOOST_SURGE = 0.7;
/** Harmonics of the cycle frequency in the engine's tone. */
const ENGINE_HARMONICS = 48;
/** Music sits well under the effects. */
const MUSIC_VOLUME = 0.3;
/** Length of a sixteenth note in seconds: a relaxed 84 beats per minute. */
const BEAT = 60 / 84 / 4;
/** Am7, Fmaj7, Cmaj7, G6: one bar each, looping. */
const CHORDS = [
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [130.81, 164.81, 196.0, 246.94],
  [196.0, 246.94, 293.66, 329.63],
];
/** Which chord tone the pluck plays on each sixteenth; 4 and up are an octave higher, null is a rest. */
const ARPEGGIO = [0, null, 2, null, 1, null, 3, null, 2, null, 4, null, 1, null, 2, 3];

export function createSound(): Sound {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let engineGain: GainNode | null = null;
  let engineFilter: BiquadFilterNode | null = null;
  let oscillators: OscillatorNode[] = [];
  let synthGain: GainNode | null = null;
  let loops: { rpm: number; source: AudioBufferSourceNode; gain: GainNode }[] = [];
  let wasThrottle = false;
  let lastPop = 0;
  let lastBoost = -10;
  let lastSqueak = 0;
  let noise: AudioBuffer | null = null;
  let muted = false;
  let lastBump = 0;
  let lastKnock = 0;
  let musicGain: GainNode | null = null;
  let musicOn = true;
  let musicTimer = 0;
  let nextBeat = 0;
  let beat = 0;

  function unlock() {
    if (context) {
      if (context.state === "suspended") void context.resume();
      return;
    }
    const AudioContextClass =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    master.connect(context.destination);

    // Engine: the cycle frequency with a spectrum shaped like a V10's exhaust. The firing note (harmonic 10) and its
    // multiples are strongest, harmonic 5 (each bank of five on its own) comes next, and every other harmonic is
    // there faintly, from the small differences between cylinders that give a real engine its texture. A second
    // copy runs a hair sharper for the two banks beating against each other, and a low-pass opens with the throttle.
    const real = new Float32Array(ENGINE_HARMONICS + 1);
    const imag = new Float32Array(ENGINE_HARMONICS + 1);
    let seed = 7;
    for (let n = 1; n <= ENGINE_HARMONICS; n++) {
      seed = (seed * 16807) % 2147483647;
      const roughness = 0.04 + (seed / 2147483647) * 0.08;
      const amplitude = n % 10 === 0 ? 1 / (n / 10) : n % 5 === 0 ? 0.45 / (n / 5) : roughness / Math.sqrt(n);
      imag[n] = amplitude;
    }
    const wave = context.createPeriodicWave(real, imag);
    engineFilter = context.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 2500;
    engineFilter.Q.value = 0.7;
    const lowCut = context.createBiquadFilter();
    lowCut.type = "highpass";
    lowCut.frequency.value = 90;
    engineGain = context.createGain();
    engineGain.gain.value = 0;
    engineFilter.connect(lowCut).connect(engineGain).connect(master);
    synthGain = context.createGain();
    synthGain.connect(engineFilter);
    oscillators = (
      [
        [1, 0.7],
        [1.004, 0.3],
      ] as const
    ).map(([ratio, level]) => {
      const oscillator = context!.createOscillator();
      oscillator.setPeriodicWave(wave);
      oscillator.frequency.value = (IDLE_RPM / 120) * ratio;
      const gain = context!.createGain();
      gain.gain.value = level;
      oscillator.connect(gain).connect(synthGain!);
      oscillator.start();
      (oscillator as OscillatorNode & { ratio: number }).ratio = ratio;
      return oscillator;
    });

    void loadEngineLoops(context);

    // One second of white noise, reused for impacts.
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Music has its own quiet bus, through a soft low-pass so it sits behind the effects.
    musicGain = context.createGain();
    musicGain.gain.value = musicOn ? MUSIC_VOLUME : 0;
    const musicFilter = context.createBiquadFilter();
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 1800;
    musicGain.connect(musicFilter).connect(master);
    nextBeat = context.currentTime + 0.4;
    musicTimer = window.setInterval(scheduleMusic, 120);
  }

  /** Sets each loop's speed and volume for the given revs. */
  function tuneLoops(rpm: number, now: number, glide: number) {
    const last = loops.length - 1;
    // Position among the loops: 1.5 is halfway between the second and the third.
    let position = 0;
    while (position < last && rpm > loops[position + 1].rpm) position++;
    if (rpm >= loops[last].rpm) position = last;
    else if (rpm > loops[0].rpm)
      position += (rpm - loops[position].rpm) / (loops[position + 1].rpm - loops[position].rpm);
    loops.forEach((loop, index) => {
      const ratio = rpm / loop.rpm;
      const rate = index === 0 && ratio < 1 ? Math.pow(ratio, LOW_SPREAD) : ratio;
      loop.source.playbackRate.setTargetAtTime(rate, now, glide);
      // Equal-power crossfade between the two neighbours; every other loop is silent.
      const distance = Math.abs(position - index);
      loop.gain.gain.setTargetAtTime(distance < 1 ? Math.cos((distance * Math.PI) / 2) : 0, now, 0.03);
    });
  }

  /** Swaps the synthesised engine for the recorded loops once they have all downloaded. */
  async function loadEngineLoops(audio: AudioContext) {
    try {
      const buffers = await Promise.all(
        LOOP_RPMS.map(async (rpm) => {
          const response = await fetch(`/sounds/v10-${rpm}.wav`);
          if (!response.ok) throw new Error(`Missing engine loop ${rpm}`);
          return audio.decodeAudioData(await response.arrayBuffer());
        }),
      );
      if (context !== audio || !engineFilter || !synthGain) return;
      loops = buffers.map((buffer, index) => {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const gain = audio.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(engineFilter!);
        source.start(0, Math.random() * buffer.duration);
        return { rpm: LOOP_RPMS[index], source, gain };
      });
      tuneLoops(IDLE_RPM, audio.currentTime, 0.01);
      synthGain.gain.setTargetAtTime(0, audio.currentTime, 0.1);
    } catch {
      // Keep the synthesised engine.
    }
  }

  /** One note on the music bus: a soft attack for pads, a quick one for plucks. */
  function note(
    type: OscillatorType,
    frequency: number,
    start: number,
    duration: number,
    level: number,
    attack: number,
  ) {
    if (!context || !musicGain) return;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(musicGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  /** Schedules the next few beats a little ahead of time so the rhythm stays steady. */
  function scheduleMusic() {
    if (!context || context.state !== "running") return;
    if (nextBeat < context.currentTime) nextBeat = context.currentTime + 0.05;
    while (nextBeat < context.currentTime + 0.5) {
      const chord = CHORDS[Math.floor(beat / 16) % CHORDS.length];
      const step = beat % 16;
      if (musicOn) {
        if (step === 0) {
          for (const frequency of chord) note("sine", frequency, nextBeat, BEAT * 16.5, 0.16, 0.9);
          note("triangle", chord[0] / 2, nextBeat, BEAT * 15, 0.2, 0.4);
        }
        const pattern = ARPEGGIO[step];
        if (pattern !== null) {
          note(
            "triangle",
            chord[pattern % chord.length] * (pattern >= chord.length ? 4 : 2),
            nextBeat,
            BEAT * 2.4,
            0.1,
            0.01,
          );
        }
      }
      nextBeat += BEAT;
      beat++;
    }
  }

  function setMusic(on: boolean) {
    musicOn = on;
    if (context && musicGain) musicGain.gain.setTargetAtTime(on ? MUSIC_VOLUME : 0, context.currentTime, 0.25);
  }

  function setMuted(value: boolean) {
    muted = value;
    if (context && master) master.gain.setTargetAtTime(value ? 0 : VOLUME, context.currentTime, 0.03);
  }

  function engine(speed: number, throttle: boolean) {
    if (!context || !engineGain || !engineFilter) return;
    const now = context.currentTime;

    // A boost takes the car past its normal top speed (speed above 1), and the engine goes with it: up to the
    // redline, louder and wide open. The moment it is triggered adds a short surge on top that then dies away.
    const over = Math.min(Math.max(speed - 1, 0) * 1.3, 1);
    const surge = Math.max(0, 1 - (now - lastBoost) / BOOST_SURGE);
    const boosting = over > 0 || surge > 0;

    let rpm = IDLE_RPM + (TOP_RPM - IDLE_RPM) * Math.min(speed, 1) + (REDLINE_RPM - TOP_RPM) * over;
    // Pressing the throttle at a standstill revs the engine up.
    if (throttle && speed < 0.08) rpm = Math.max(rpm, 9000);
    rpm *= 1 + surge * 0.04;

    for (const oscillator of oscillators) {
      const ratio = (oscillator as OscillatorNode & { ratio: number }).ratio;
      oscillator.frequency.setTargetAtTime((rpm / 120) * ratio, now, 0.06);
    }
    if (loops.length) tuneLoops(rpm, now, 0.06);
    const load = Math.min((rpm - IDLE_RPM) / (TOP_RPM - IDLE_RPM), 1);
    // A recording already has its own tone, so it is only dulled a little off the throttle.
    const open = loops.length
      ? throttle || boosting
        ? 12000
        : 3500 + load * 3000
      : throttle || boosting
        ? 2200 + load * 4500
        : 1200 + load * 1500;
    engineFilter.frequency.setTargetAtTime(open, now, 0.08);
    const level =
      (0.05 + load * 0.035 + (throttle || boosting ? 0.025 : 0)) * (1 + over * BOOST_LOUDNESS + surge * 0.5);
    engineGain.gain.setTargetAtTime(level, now, 0.1);

    // Lifting off at speed makes the exhaust crackle.
    if (wasThrottle && !throttle && speed > 0.35) pops(2 + Math.floor(Math.random() * 3));
    wasThrottle = throttle;
  }

  /** A few quick cracks from the exhaust, spread over a fraction of a second. */
  function pops(count: number) {
    if (!context || context.currentTime - lastPop < 0.4) return;
    lastPop = context.currentTime;
    let delay = 0.03;
    for (let i = 0; i < count; i++) {
      burst(0.03, 1400 + Math.random() * 1200, 0.07 + Math.random() * 0.06, delay);
      delay += 0.05 + Math.random() * 0.09;
    }
  }

  function squeak(kind: "tyre" | "brake") {
    if (!context || !master || !noise) return;
    const now = context.currentTime;
    if (now - lastSqueak < 0.35) return;
    lastSqueak = now;

    // Rubber and brake pads squeal by gripping and slipping hundreds of times a second, which gives a buzzy, rough
    // note that holds its pitch but never sits perfectly still. A clean tone that slides in pitch sounds like an
    // animal instead, so this is a harsh wave with a jittering pitch and a fast flutter in volume, mixed with noise
    // squeezed around the same pitch for the scrub of the tyre on the road.
    const tyre = kind === "tyre";
    const pitch = tyre ? 720 + Math.random() * 220 : 1250 + Math.random() * 350;
    const duration = tyre ? 0.28 + Math.random() * 0.3 : 0.35 + Math.random() * 0.3;
    const level = tyre ? 0.06 : 0.03;
    const end = now + duration + 0.05;

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(level, now + 0.04);
    envelope.gain.setValueAtTime(level, now + duration * 0.65);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    envelope.connect(master);

    // Flutter: the volume shudders quickly, as the grip catches and lets go.
    const flutter = context.createGain();
    flutter.gain.value = 0.65;
    flutter.connect(envelope);
    const shudder = context.createOscillator();
    shudder.type = "sawtooth";
    shudder.frequency.value = 45 + Math.random() * 35;
    const shudderDepth = context.createGain();
    shudderDepth.gain.value = 0.35;
    shudder.connect(shudderDepth).connect(flutter.gain);
    shudder.start(now);
    shudder.stop(end);

    // Everything passes through a band around the pitch, which takes the fizz off the top and the boom off the bottom.
    const body = context.createBiquadFilter();
    body.type = "bandpass";
    body.frequency.value = pitch * 1.4;
    body.Q.value = 0.9;
    body.connect(flutter);

    // The note itself, with its pitch pushed around by noise played back very slowly.
    const oscillator = context.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = pitch;
    const jitter = context.createBufferSource();
    jitter.buffer = noise;
    jitter.loop = true;
    jitter.playbackRate.value = 0.004;
    const jitterDepth = context.createGain();
    jitterDepth.gain.value = pitch * (tyre ? 0.05 : 0.02);
    jitter.connect(jitterDepth).connect(oscillator.frequency);
    const voice = context.createGain();
    voice.gain.value = tyre ? 0.35 : 0.6;
    oscillator.connect(voice).connect(body);
    oscillator.start(now);
    oscillator.stop(end);
    jitter.start(now, Math.random() * 0.9);
    jitter.stop(end);

    // Scrub: noise ringing at the pitch and again roughly an octave above it.
    const scrub = context.createBufferSource();
    scrub.buffer = noise;
    scrub.loop = true;
    for (const [ratio, gain] of [
      [1, tyre ? 5 : 1.5],
      [2.1, tyre ? 2.5 : 0.8],
    ]) {
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = pitch * ratio;
      filter.Q.value = 12;
      const amount = context.createGain();
      amount.gain.value = gain;
      scrub.connect(filter).connect(amount).connect(body);
    }
    scrub.start(now, Math.random() * 0.9);
    scrub.stop(end);
  }

  function burst(duration: number, frequency: number, level: number, delay = 0) {
    if (!context || !master || !noise) return;
    const now = context.currentTime + delay;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(gain).connect(master);
    source.start(now, Math.random() * 0.5, duration);
  }

  function tone(type: OscillatorType, from: number, to: number, duration: number, level: number, delay = 0) {
    if (!context || !master) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function bump(strength: number) {
    if (!context || context.currentTime - lastBump < 0.18) return;
    lastBump = context.currentTime;
    const level = 0.25 + Math.min(strength, 1) * 0.55;
    tone("sine", 130, 45, 0.22, level);
    burst(0.14, 900, level * 0.6);
  }

  function knock(strength: number) {
    if (!context || context.currentTime - lastKnock < 0.07) return;
    lastKnock = context.currentTime;
    const level = 0.12 + Math.min(strength, 1) * 0.3;
    const pitch = 190 + Math.random() * 90;
    tone("triangle", pitch, pitch * 0.55, 0.11, level);
    burst(0.06, 2400, level * 0.5);
  }

  function chime() {
    tone("sine", 659.25, 659.25, 0.5, 0.16);
    tone("sine", 987.77, 987.77, 0.7, 0.14, 0.09);
  }

  function coin() {
    tone("triangle", 1318.5, 1318.5, 0.09, 0.14);
    tone("triangle", 1760, 1760, 0.22, 0.14, 0.07);
  }

  function boost() {
    // No effect of its own: the engine itself surges, in engine() above.
    if (context) lastBoost = context.currentTime;
  }

  function boing() {
    if (!context || context.currentTime - lastBump < 0.1) return;
    lastBump = context.currentTime;
    tone("sine", 320, 760, 0.16, 0.3);
    tone("square", 160, 380, 0.12, 0.06);
  }

  function fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => tone("triangle", note, note, 0.32, 0.18, i * 0.11));
    tone("triangle", 1318.5, 1318.5, 0.7, 0.16, 0.46);
  }

  function horn() {
    tone("square", 392, 392, 0.3, 0.1);
    tone("square", 494, 494, 0.3, 0.1);
  }

  function dispose() {
    for (const oscillator of oscillators) oscillator.stop();
    oscillators = [];
    for (const loop of loops) loop.source.stop();
    loops = [];
    window.clearInterval(musicTimer);
    void context?.close();
    context = null;
  }

  return { unlock, setMuted, engine, squeak, bump, knock, chime, coin, boost, boing, fanfare, horn, setMusic, dispose };
}
