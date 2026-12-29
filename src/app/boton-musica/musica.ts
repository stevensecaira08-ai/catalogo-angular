import { Injectable, signal } from '@angular/core';

// Melodía original, compás por compás. Cada nota lleva su duración en semicorcheas.
const MELODIA = [
  'E5:3 A5:3 G5:2 E5:4 C5:2 D5:2',
  'E5:3 C5:3 A4:2 C5:6 -:2',
  'E5:3 G5:3 C6:2 B5:4 G5:2 E5:2',
  'D5:6 G5:2 F5:2 E5:2 D5:2 B4:2',
  'E5:3 A5:3 G5:2 E5:4 C5:2 D5:2',
  'F5:3 A5:3 C6:2 A5:4 G5:2 F5:2',
  'G5:3 D5:3 G5:2 B5:4 A5:2 B5:2',
  'G#5:6 E5:2 B4:2 E5:2 G#5:2 B5:2',
  'C6:4 A5:2 F5:2 C6:4 D6:2 C6:2',
  'B5:4 G5:2 D5:2 B5:4 C6:2 B5:2',
  'G5:4 E5:2 B4:2 G5:4 A5:2 G5:2',
  'A5:6 E5:2 C5:2 E5:2 A5:4',
  'A5:2 C6:2 F6:4 E6:2 C6:2 A5:4',
  'B5:2 D6:2 G6:4 F6:2 D6:2 B5:4',
  'E6:3 C6:3 A5:2 E5:2 A5:2 C6:2 E6:2',
  'D6:2 B5:2 G#5:2 E5:2 -:2 E5:2 G#5:2 B5:2',
];

const ACORDES: Record<string, string[]> = {
  Am: ['A', 'C', 'E'],
  F: ['F', 'A', 'C'],
  C: ['C', 'E', 'G'],
  G: ['G', 'B', 'D'],
  E: ['E', 'G#', 'B'],
  Em: ['E', 'G', 'B'],
};
const ARMONIA = 'Am F C G Am F G E F G Em Am F G Am E'.split(' ');

const ESCALA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SEMICORCHEA = 60 / 148 / 4;

function frecuencia(nota: string): number {
  const octava = Number(nota.at(-1));
  return 440 * 2 ** ((ESCALA.indexOf(nota.slice(0, -1)) - 9) / 12 + octava - 4);
}

interface Nota {
  tono: number;
  dura: number;
}

// Convierte los compases en una tabla: paso -> nota que empieza ahí.
const PASOS = new Map<number, Nota>();
MELODIA.forEach((compas, i) => {
  let paso = i * 16;
  for (const pieza of compas.split(' ')) {
    const [nota, dura] = pieza.split(':');
    if (nota !== '-') PASOS.set(paso, { tono: frecuencia(nota), dura: Number(dura) });
    paso += Number(dura);
  }
});
const TOTAL = MELODIA.length * 16;

// Chip de sonido: dos ondas de pulso, un bajo triangular y ruido para la batería.
@Injectable({ providedIn: 'root' })
export class Musica {
  readonly sonando = signal(false);

  private audio?: AudioContext;
  private volumen!: GainNode;
  private pulso!: PeriodicWave;
  private ruido!: AudioBuffer;
  private reloj?: ReturnType<typeof setInterval>;
  private paso = 0;
  private siguiente = 0;

  constructor() {
    // La música se calla al cambiar de pestaña y vuelve al regresar.
    document.addEventListener('visibilitychange', () => {
      if (!this.sonando()) return;
      if (document.hidden) this.audio?.suspend();
      else this.audio?.resume();
    });
  }

  alternar() {
    if (this.sonando()) this.parar();
    else this.sonar();
  }

  private sonar() {
    const audio = (this.audio ??= this.preparar());
    audio.resume();
    this.sonando.set(true);
    this.paso = 0;
    this.siguiente = audio.currentTime + 0.06;
    this.volumen.gain.cancelScheduledValues(audio.currentTime);
    this.volumen.gain.setTargetAtTime(0.5, audio.currentTime, 0.02);
    this.reloj = setInterval(() => this.programar(), 50);
  }

  private parar() {
    this.sonando.set(false);
    clearInterval(this.reloj);
    const ahora = this.audio!.currentTime;
    this.volumen.gain.cancelScheduledValues(ahora);
    this.volumen.gain.setTargetAtTime(0, ahora, 0.03);
  }

  private preparar(): AudioContext {
    const audio = new AudioContext();
    this.volumen = audio.createGain();
    this.volumen.gain.value = 0;
    const filtro = audio.createBiquadFilter();
    filtro.frequency.value = 7500;
    this.volumen.connect(filtro).connect(audio.destination);

    // Onda de pulso al 25 %, el timbre típico de las consolas de 8 bits.
    const n = 32;
    const seno = new Float32Array(n);
    const coseno = new Float32Array(n);
    for (let k = 1; k < n; k++) coseno[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
    this.pulso = audio.createPeriodicWave(coseno, seno);

    this.ruido = audio.createBuffer(1, audio.sampleRate / 4, audio.sampleRate);
    const datos = this.ruido.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    return audio;
  }

  // Deja listas las notas de los próximos instantes para que el ritmo no se corte.
  private programar() {
    const ahora = this.audio!.currentTime;
    if (this.siguiente < ahora) this.siguiente = ahora + 0.03;
    while (this.siguiente < ahora + 0.2) {
      this.tocar(this.paso, this.siguiente);
      this.siguiente += SEMICORCHEA;
      this.paso = (this.paso + 1) % TOTAL;
    }
  }

  private tocar(paso: number, t: number) {
    const golpe = paso % 16;
    const acorde = ACORDES[ARMONIA[Math.floor(paso / 16)]];

    const nota = PASOS.get(paso);
    if (nota) this.voz(this.pulso, nota.tono, t, nota.dura * SEMICORCHEA * 0.92, 0.2);

    // Arpegio rápido de acompañamiento.
    const arpegio = frecuencia(acorde[paso % 3] + (paso % 6 < 3 ? 4 : 5));
    this.voz('square', arpegio, t, SEMICORCHEA * 0.7, 0.035);

    // Bajo que salta de octava.
    if (golpe % 2 === 0) {
      this.voz('triangle', frecuencia(acorde[0] + (golpe % 4 === 0 ? 2 : 3)), t, SEMICORCHEA * 1.7, 0.36);
    }

    if (golpe % 8 === 0 || golpe === 10) this.bombo(t);
    if (golpe % 8 === 4) this.percusion(t, 0.13, 0.2, 1200);
    if (golpe % 2 === 0) this.percusion(t, 0.03, 0.06, 6500);
  }

  private voz(onda: OscillatorType | PeriodicWave, tono: number, t: number, dura: number, nivel: number) {
    const osc = this.audio!.createOscillator();
    if (onda instanceof PeriodicWave) osc.setPeriodicWave(onda);
    else osc.type = onda;
    osc.frequency.value = tono;
    const fin = this.envolvente(osc, t, dura, nivel);
    osc.start(t);
    osc.stop(fin);
  }

  private bombo(t: number) {
    const osc = this.audio!.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.11);
    const fin = this.envolvente(osc, t, 0.13, 0.5);
    osc.start(t);
    osc.stop(fin);
  }

  private percusion(t: number, dura: number, nivel: number, corte: number) {
    const fuente = this.audio!.createBufferSource();
    fuente.buffer = this.ruido;
    const filtro = this.audio!.createBiquadFilter();
    filtro.type = 'highpass';
    filtro.frequency.value = corte;
    fuente.connect(filtro);
    const fin = this.envolvente(filtro, t, dura, nivel);
    fuente.start(t);
    fuente.stop(fin);
  }

  private envolvente(entrada: AudioNode, t: number, dura: number, nivel: number): number {
    const g = this.audio!.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(nivel, t + 0.004);
    g.gain.linearRampToValueAtTime(nivel * 0.55, t + dura * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dura);
    entrada.connect(g).connect(this.volumen);
    return t + dura + 0.01;
  }
}
