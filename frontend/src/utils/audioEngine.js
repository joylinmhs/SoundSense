let audioCtx = null;

const SAFE_VOLUME = 0.1;
const MAX_VOLUME = 0.2;

export const initAudio = () => {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioCtx = new AudioContext();
    }
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    return audioCtx;
  } catch (error) {
    console.error("Error in initAudio:", error);
    return null;
  }
};

/**
 * Plays a tone with safety controls and optional panning.
 * @param {number} frequency - Frequency in Hz
 * @param {number} duration - Duration in milliseconds
 * @param {number} volume - Volume level (0.0 to 1.0)
 * @param {number} pan - Stereo panning (-1 to 1)
 */
export const playTone = (frequency, duration = 1000, volume = SAFE_VOLUME, pan = 0) => {
  const ctx = initAudio();
  if (!ctx) return;

  try {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const panner = ctx.createStereoPanner();

    // Safety: clamp volume
    const clampedVolume = Math.min(volume, MAX_VOLUME);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Fade-in/out (200ms)
    const fadeTime = 0.2;
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(clampedVolume, ctx.currentTime + fadeTime);
    
    // Schedule fade-out
    const stopTime = ctx.currentTime + (duration / 1000);
    gainNode.gain.setValueAtTime(clampedVolume, stopTime - fadeTime);
    gainNode.gain.linearRampToValueAtTime(0, stopTime);

    panner.pan.setValueAtTime(pan, ctx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(panner);
    panner.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(stopTime);
  } catch (error) {
    console.error("Error playing tone:", error);
  }
};


