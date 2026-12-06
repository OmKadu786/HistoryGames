let audioEnabled = true;
let context: AudioContext | null = null;

export function setAudioEnabled(enabled: boolean) {
  audioEnabled = enabled;
}

function getContext(): AudioContext | null {
  if (!audioEnabled || typeof window === "undefined") return null;
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) return null;
  context ??= new AudioContextConstructor();
  if (context.state === "suspended") void context.resume();
  return context;
}

function tone(
  audio: AudioContext,
  frequency: number,
  endFrequency: number,
  start: number,
  duration: number,
  amplitude = 0.1,
  type: OscillatorType = "sine",
) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(amplitude, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export function playTick() {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime;
  tone(audio, 1200, 920, start, 0.012, 0.055);
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.012), audio.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < channel.length; index += 1) {
    channel[index] = (Math.random() * 2 - 1) * (1 - index / channel.length);
  }
  const noise = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  noise.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.setValueAtTime(900, start);
  gain.gain.setValueAtTime(0.045, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.012);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  noise.start(start);
  noise.stop(start + 0.012);
}

export function playStamp() {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime;
  tone(audio, 110, 55, start, 0.08, 0.24, "triangle");
}

export function playReveal(score: number) {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime;
  if (score >= 750) {
    tone(audio, 293.66, 293.66, start, 0.42, 0.11);
    tone(audio, 440, 440, start + 0.13, 0.58, 0.09);
    return;
  }
  tone(audio, 150, 150, start, 0.12, 0.1, "triangle");
  tone(audio, 115, 115, start + 0.16, 0.16, 0.08, "triangle");
}
