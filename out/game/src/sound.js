// Sprout Hollow — tiny WebAudio synth. No sound files: every effect is a
// short oscillator blip, so the game loads with no network at all.

export function createSound() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function blip(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  return {
    plant() { blip(320, 0.12, 'triangle', 0.12, 520); },
    water() { blip(700, 0.25, 'sine', 0.08, 240); },
    harvest() { blip(523, 0.1, 'triangle', 0.12); setTimeout(() => blip(784, 0.16, 'triangle', 0.12), 90); },
    coin() { blip(988, 0.09, 'sine', 0.1); setTimeout(() => blip(1319, 0.14, 'sine', 0.1), 80); },
    pest() { blip(180, 0.15, 'square', 0.06, 90); },
    day() { blip(392, 0.14, 'triangle', 0.1, 523); },
    over() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'triangle', 0.11), i * 130)); },
    toggle() { enabled = !enabled; return enabled; },
    isEnabled() { return enabled; },
  };
}
