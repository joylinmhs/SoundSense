export const average = (arr) => {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

export const getAsymmetry = (leftEar, rightEar) => {
  let maxDiff = 0;
  for (let i = 0; i < Math.min(leftEar.length, rightEar.length); i++) {
    const diff = Math.abs(leftEar[i] - rightEar[i]);
    if (diff > maxDiff) maxDiff = diff;
  }
  return maxDiff;
};

export const predictRisk = async (leftEar, rightEar, behavior, noiseLevel) => {
  const avgLeft = average(leftEar);
  const avgRight = average(rightEar);
  
  try {
    const response = await fetch("http://localhost:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        avgLeft,
        avgRight,
        listeningDuration: behavior.listeningDuration || 0,
        noiseLevel: noiseLevel || 0
      }),
    });
    
    if (response.ok) {
      const data = await response.json();
      if (!data.error) {
        return { label: data.label, confidence: data.confidence, reason: data.reason };
      }
    }
  } catch (error) {
    console.error("Error communicating with ML backend:", error);
  }
  
  // Fallback to local logic if backend is unavailable
  const avg = (avgLeft + avgRight) / 2;
  let baseScore = avg < 25 ? 0 : avg < 40 ? 1 : 2;
  
  if (behavior.listeningDuration > 120) baseScore += 1;
  if (noiseLevel > 70) baseScore += 1;
  
  if (baseScore >= 3) return { label: "High", confidence: 0.90, reason: "Significant threshold shift detected." };
  if (baseScore >= 1) return { label: "Medium", confidence: 0.87, reason: "Mild changes in hearing detected." };
  return { label: "Low", confidence: 0.92, reason: "Hearing thresholds are within normal limits." };
};

export const generateRecommendations = (riskLabel, duration, avgVol, noise, leftEar = [], rightEar = []) => {
  const recs = [];
  
  // Smart pattern matching based on arrays
  if (leftEar.length > 0 && rightEar.length > 0) {
    const asym = getAsymmetry(leftEar, rightEar);
    if (asym > 15) recs.push({ type: 'warning', text: "Noticeable asymmetry detected between ears. Consider a clinical checkup." });
    
    // Check 4kHz notch (index 4 is 4kHz)
    if (leftEar[4] > 25 || rightEar[4] > 25) {
      recs.push({ type: 'danger', text: "High frequency (4kHz) weakness detected. This is a common sign of noise-induced hearing loss." });
    }
  }

  if (duration > 60) recs.push({ type: 'warning', text: "Listening duration is high. Keep continuous sessions under 60 minutes." });
  if (noise > 70) recs.push({ type: 'danger', text: "Environmental noise is risky. Use hearing protection." });
  
  if (recs.length === 0) {
    recs.push({ type: 'success', text: "Hearing is stable. Keep up the good habits!" });
  }

  return recs;
};
