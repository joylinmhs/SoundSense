const EXPOSURE_KEY = 'soundsense_exposure_data';

export const getExposureData = () => {
  const data = localStorage.getItem(EXPOSURE_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse exposure data', e);
    }
  }
  return {
    totalListeningTime: 0,
    avgNoise: 0,
    highNoiseDuration: 0,
    readingsCount: 0,
    totalNoiseSum: 0,
    sessionStartTime: Date.now(),
    lastUpdated: Date.now()
  };
};

export const updateExposureStats = (noiseLevel, intervalSeconds) => {
  const data = getExposureData();
  const intervalMinutes = intervalSeconds / 60;
  
  data.totalListeningTime += intervalMinutes;
  data.readingsCount += 1;
  data.totalNoiseSum += noiseLevel;
  data.avgNoise = Math.round(data.totalNoiseSum / data.readingsCount);
  
  if (noiseLevel > 70) {
    data.highNoiseDuration += intervalMinutes;
  }
  
  data.lastUpdated = Date.now();
  localStorage.setItem(EXPOSURE_KEY, JSON.stringify(data));
  return data;
};

export const calculateIntegratedRisk = (avgLeft, avgRight, exposureData) => {
  const avgThreshold = (avgLeft + avgRight) / 2;
  const duration = exposureData.totalListeningTime;
  const highNoise = exposureData.highNoiseDuration;
  
  let riskScore = 0;
  
  // Base hearing status
  if (avgThreshold > 25) riskScore += 2;
  
  // Usage patterns
  if (duration > 60) riskScore += 1;
  if (duration > 180) riskScore += 1;
  
  // Noise patterns
  if (highNoise > 10) riskScore += 1;
  if (exposureData.avgNoise > 70) riskScore += 1;
  
  if (riskScore >= 4) return { label: "High", reason: "Combined hearing loss and excessive noise exposure detected." };
  if (riskScore >= 2) return { label: "Medium", reason: "Potential for hearing strain due to usage or noise levels." };
  return { label: "Low", reason: "Usage and environments are within safe limits." };
};

export const generateSmartRecommendations = (riskLabel, exposureData) => {
  const recs = [];
  
  if (exposureData.totalListeningTime > 60) {
    recs.push({ type: 'warning', text: "Reduce total headphone usage to under 60 minutes today." });
  }
  
  if (exposureData.avgNoise > 70 || exposureData.highNoiseDuration > 5) {
    recs.push({ type: 'danger', text: "Avoid environments above 70 dB or use protective gear." });
  }
  
  if (exposureData.totalListeningTime > 120) {
    recs.push({ type: 'warning', text: "Take a 10-minute quiet break now to help ears recover." });
  }
  
  if (riskLabel === 'High') {
    recs.push({ type: 'danger', text: "Consider a professional hearing check based on your exposure history." });
  }
  
  if (recs.length === 0) {
    recs.push({ type: 'success', text: "Environment is safe. Your hearing habits are excellent!" });
  }
  
  return recs;
};
