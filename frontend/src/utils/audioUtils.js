export const playFrequency = (audioCtx, frequency, ear, volumeDb = 0) => {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  const panner = audioCtx.createStereoPanner();

  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;

  const gain = volumeDb / 100; 
  gainNode.gain.value = gain;

  panner.pan.value = ear === 'left' ? -1 : 1;

  oscillator.connect(gainNode);
  gainNode.connect(panner);
  panner.connect(audioCtx.destination);

  oscillator.start();
  
  return {
    stop: () => {
      oscillator.stop();
    }
  };
};
