import * as Tone from 'tone';

export class Sfx {
  private bgMusic: Tone.Loop | null = null;
  private synth: Tone.PolySynth;
  private metalSynth: Tone.MetalSynth;
  private noiseSynth: Tone.NoiseSynth;

  constructor() {
    this.synth = new Tone.PolySynth(Tone.Synth).toDestination();
    this.metalSynth = new Tone.MetalSynth({ volume: -12 }).toDestination();
    this.noiseSynth = new Tone.NoiseSynth({ volume: -20, noise: { type: 'white' } }).toDestination();
  }

  private async startAudioContext() {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
  }

  public playBgMusic() {
    this.startAudioContext();
    if (this.bgMusic) {
      this.bgMusic.start(0);
      Tone.Transport.start();
      return;
    }
    
    const musicSynth = new Tone.MembraneSynth().toDestination();
    this.bgMusic = new Tone.Loop(time => {
      musicSynth.triggerAttackRelease('C1', '8n', time);
      musicSynth.triggerAttackRelease('G1', '8n', time + Tone.Time('8n').toSeconds());
    }, '4n').start(0);

    Tone.Transport.start();
  }

  public stopBgMusic() {
    this.bgMusic?.stop(0);
    Tone.Transport.stop();
  }

  public playJump() {
    this.startAudioContext();
    this.synth.triggerAttackRelease('C5', '16n');
  }

  public playSlide() {
    this.startAudioContext();
    this.noiseSynth.triggerAttackRelease('4n');
  }

  public playCoin() {
    this.startAudioContext();
    this.synth.triggerAttackRelease('G5', '16n');
  }

  public playCrash() {
    this.startAudioContext();
    this.metalSynth.triggerAttackRelease('C2', '4n');
  }

  public dispose() {
    this.stopBgMusic();
    this.synth.dispose();
    this.metalSynth.dispose();
    this.noiseSynth.dispose();
    this.bgMusic?.dispose();
    Tone.Transport.cancel();
  }
}
