const STORAGE_KEY = 'soundsense_behavior';

const getBehaviorData = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) return JSON.parse(data);
  return { totalListeningTime: 0, avgVolume: 0, volumeCount: 0, lastSessionStart: Date.now() };
};

const saveBehaviorData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const startSession = () => {
  const data = getBehaviorData();
  data.lastSessionStart = Date.now();
  saveBehaviorData(data);
};

export const endSession = () => {
  const data = getBehaviorData();
  const sessionLengthMs = Date.now() - (data.lastSessionStart || Date.now());
  data.totalListeningTime += Math.floor(sessionLengthMs / 60000); // in minutes
  data.lastSessionStart = Date.now();
  saveBehaviorData(data);
};

export const updateVolumeBehavior = (volume) => {
  const data = getBehaviorData();
  const currentTotal = data.avgVolume * (data.volumeCount || 0);
  data.volumeCount = (data.volumeCount || 0) + 1;
  data.avgVolume = Math.round((currentTotal + volume) / data.volumeCount);
  saveBehaviorData(data);
};

export const getBehaviorStats = () => {
  const data = getBehaviorData();
  const currentSessionMs = Date.now() - (data.lastSessionStart || Date.now());
  const currentSessionMins = Math.floor(currentSessionMs / 60000);
  return {
    listeningDuration: data.totalListeningTime + currentSessionMins,
    avgVolume: data.avgVolume || 0
  };
};
