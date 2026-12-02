// Synthesized Emergency Siren using Web Audio API
class AudioAlertService {
  private audioCtx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isSirenPlaying = false;
  private intervalId: any = null;

  private initContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public startSiren() {
    if (this.isSirenPlaying) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      this.isSirenPlaying = true;
      this.osc = this.audioCtx.createOscillator();
      this.gainNode = this.audioCtx.createGain();

      this.osc.type = 'sawtooth';
      this.gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);

      let high = false;
      this.osc.frequency.setValueAtTime(750, this.audioCtx.currentTime);

      this.osc.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
      this.osc.start();

      this.intervalId = setInterval(() => {
        if (!this.audioCtx || !this.osc) return;
        high = !high;
        const targetFreq = high ? 960 : 620;
        this.osc.frequency.exponentialRampToValueAtTime(
          targetFreq,
          this.audioCtx.currentTime + 0.35
        );
      }, 400);
    } catch (e) {
      console.warn('Audio alert not allowed yet or not supported', e);
    }
  }

  public stopSiren() {
    if (!this.isSirenPlaying) return;
    this.isSirenPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    try {
      if (this.osc) {
        this.osc.stop();
        this.osc.disconnect();
        this.osc = null;
      }
      if (this.gainNode) {
        this.gainNode.disconnect();
        this.gainNode = null;
      }
    } catch (e) {
      console.error(e);
    }
  }

  public playBeep(frequency = 880, durationMs = 150) {
    try {
      this.initContext();
      if (!this.audioCtx) return;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + durationMs / 1000);
    } catch (e) {
      // Audio might be blocked until user gesture
    }
  }

  public isPlaying(): boolean {
    return this.isSirenPlaying;
  }
}

export const audioAlert = new AudioAlertService();
