/** River, tackle and a landed fish, all from oscillators. Starts on the first gesture. */

export function createAudio() {
  let ac = null;
  let master = null;
  let reelWait = 0;

  function context() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ac = new Ctx();
      master = ac.createGain();
      master.gain.value = 0.2;
      master.connect(ac.destination);
      startWater();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function startWater() {
    const seconds = 2;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    const gain = ac.createGain();
    gain.gain.value = 0.16;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }

  function tone(freq, duration, type, peak, slide) {
    const audio = context();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    const now = audio.currentTime;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, peak, freq) {
    const audio = context();
    if (!audio) return;
    const count = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, count, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = audio.createGain();
    gain.gain.value = peak;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }

  return {
    unlock() {
      context();
    },
    cast() {
      noise(0.16, 0.35, 1600);
      tone(380, 0.12, 'triangle', 0.06, 0.5);
    },
    splash() {
      noise(0.24, 0.5, 900);
    },
    nibble() {
      tone(920, 0.045, 'sine', 0.05);
    },
    bite() {
      noise(0.28, 0.6, 1100);
      tone(210, 0.18, 'triangle', 0.09, 0.7);
    },
    reel(dt, on) {
      if (!on || !ac) return;
      reelWait -= dt;
      if (reelWait <= 0) {
        tone(160 + Math.random() * 30, 0.035, 'square', 0.02);
        reelWait = 0.09;
      }
    },
    snap() {
      noise(0.22, 0.7, 2200);
      tone(98, 0.28, 'sawtooth', 0.05, 0.4);
    },
    land() {
      const audio = context();
      if (!audio) return;
      [523, 659, 784].forEach((freq, index) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const now = audio.currentTime + index * 0.07;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.42);
      });
    },
    blip() {
      tone(680, 0.05, 'sine', 0.04);
    },
    miss() {
      tone(180, 0.18, 'sine', 0.05, 0.6);
    },
  };
}
