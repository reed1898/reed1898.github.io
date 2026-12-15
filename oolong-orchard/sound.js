// A quiet pentatonic phrase and short plucked tones. No audio device is opened
// until a user gesture, even when sound was enabled on the previous visit.
let context,
  bus,
  timer,
  step = 0,
  active = false;
const phrase = [
  293.66, 369.99, 440, 493.88, 587.33, 493.88, 440, 0, 369.99, 440, 659.25, 587.33, 440, 369.99, 293.66, 0,
];
function pluck(hz, duration, gain, delay = 0) {
  if (!active || !context || !hz) return;
  const osc = context.createOscillator(),
    amp = context.createGain();
  const at = context.currentTime + delay;
  osc.frequency.value = hz;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.025);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(amp).connect(bus);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}
function music() {
  if (step % 4 === 0) pluck(step % 8 ? 110 : 146.83, 3, 0.025);
  pluck(phrase[step], 1.4, 0.032);
  step = (step + 1) % phrase.length;
}
export function listen(enabled) {
  if (!enabled || document.hidden) {
    active = false;
    clearInterval(timer);
    if (bus) bus.gain.value = 0;
    return;
  }
  if (!window.AudioContext) return;
  try {
    context ??= new AudioContext();
    context.resume().catch(() => {});
    if (active) return;
    active = true;
    bus = context.createGain();
    bus.connect(context.destination);
    music();
    timer = setInterval(music, 640);
  } catch {
    active = false;
  }
}
export function cue(event, chain = 0) {
  if (event === 'win') [440, 554.37, 659.25, 880].forEach((n, i) => pluck(n, 0.6, 0.08, i * 0.125));
  else if (event === 'clear') pluck(phrase[Math.min(chain, 6)] * 2, 0.26, 0.065);
  else if (event === 'wind') [293.66, 440, 587.33].forEach((n, i) => pluck(n, 0.4, 0.06, i * 0.08));
  else pluck(event === 'miss' ? 164.81 : 493.88, 0.17, 0.046);
}
