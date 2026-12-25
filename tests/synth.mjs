// Canción inventada: bombo a cada tiempo, bajo y acordes I-IV-V-I (o i-iv-v-i) en la tonalidad pedida.
export const SR = 22050;
export function song({ bpm, root, minor, seconds = 60 }) {
  const x = new Float32Array(SR * seconds), beat = SR * 60 / bpm;
  const third = minor ? 3 : 4, chords = [0, 5, 7, 0].map(d => [d, d + third, d + 7]);
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, b = i / beat, inBeat = (i % beat) / SR, half = ((i + beat / 2) % beat) / SR;
    const ch = chords[Math.floor(b / 4) % 4];
    let v = .7 * Math.sin(2 * Math.PI * 50 * inBeat) * Math.exp(-inBeat * 18);
    v += .15 * (Math.sin(i * 12.9898) * 43758.5453 % 1) * Math.exp(-half * 60);
    v += .25 * Math.sin(2 * Math.PI * hz(36 + root + ch[0]) * t);
    for (const n of ch) v += .12 * Math.sin(2 * Math.PI * hz(60 + root + n) * t);
    x[i] = v * .6;
  }
  return x;
}
