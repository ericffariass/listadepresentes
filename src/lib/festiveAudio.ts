export interface FestiveTrack {
  id: string;
  title: string;
  tempoBpm: number;
  notes: Array<[number, number]>; // [midiNote (0 = rest), beats]
}

// MIDI note to Hz helper
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export const FESTIVE_TRACKS: FestiveTrack[] = [
  {
    id: 'silent-night',
    title: 'Noite Feliz (Caixa de Música)',
    tempoBpm: 92,
    notes: [
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [74, 2], [74, 1], [71, 3],
      [72, 2], [72, 1], [67, 3],
      [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1],
      [72, 3], [76, 3],
      [72, 1.5], [67, 0.5], [64, 1], [67, 1.5], [65, 0.5], [62, 1],
      [60, 4], [0, 2],
    ],
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells (Celesta)',
    tempoBpm: 132,
    notes: [
      [64, 1], [64, 1], [64, 2],
      [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1.5], [65, 0.5],
      [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
      [64, 1], [64, 1], [64, 2],
      [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1.5], [65, 0.5],
      [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [67, 1], [67, 1], [65, 1], [62, 1], [60, 4],
    ],
  },
  {
    id: 'we-wish-you',
    title: 'Feliz Natal (Harpa & Sinos)',
    tempoBpm: 118,
    notes: [
      [62, 1], [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5],
      [64, 1], [64, 1], [64, 1],
      [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5],
      [66, 1], [62, 1], [62, 1],
      [71, 1], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5],
      [67, 1], [64, 1], [62, 0.5], [62, 0.5],
      [64, 1], [69, 1], [66, 1], [67, 3],
    ],
  },
];

class FestiveMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private trackIndex = 0;
  private noteIndex = 0;
  private volume = 0.35;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playBellNote(midi: number, durationSec: number) {
    if (!this.ctx || !this.masterGain || midi <= 0) return;

    const now = this.ctx.currentTime;
    const freq = midiToFreq(midi);

    // Warm celesta fundamental
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Soft bell overtone
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.28, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(durationSec * 1.15, 0.45));

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + Math.min(durationSec * 0.6, 0.35));

    osc1.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec * 1.2 + 0.1);
    osc2.stop(now + durationSec * 1.2 + 0.1);
  }

  private scheduleNext = () => {
    if (!this.isPlaying) return;
    const track = FESTIVE_TRACKS[this.trackIndex];
    const [midi, beats] = track.notes[this.noteIndex];
    const beatSec = 60 / track.tempoBpm;
    const durationSec = beats * beatSec;

    this.playBellNote(midi, durationSec);

    this.noteIndex = (this.noteIndex + 1) % track.notes.length;
    this.timerId = window.setTimeout(this.scheduleNext, durationSec * 1000);
  };

  public start(trackIndex?: number) {
    this.ensureContext();
    if (typeof trackIndex === 'number') {
      this.trackIndex = trackIndex % FESTIVE_TRACKS.length;
      this.noteIndex = 0;
    }
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
    }
    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setTrack(index: number) {
    this.trackIndex = index % FESTIVE_TRACKS.length;
    this.noteIndex = 0;
    if (this.isPlaying) {
      this.start(this.trackIndex);
    }
  }
}

export const festivePlayer = new FestiveMusicPlayer();
