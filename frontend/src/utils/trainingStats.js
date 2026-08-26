const STATS_KEY = 'soundsense_training_stats';

export const getTrainingStats = () => {
  const data = localStorage.getItem(STATS_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse training stats', e);
    }
  }
  return {
    totalSessions: 0,
    correctAnswers: 0,
    totalQuestions: 0,
    currentStreak: 0,
    bestStreak: 0
  };
};

export const recordTrainingSession = (isCorrect) => {
  const stats = getTrainingStats();
  
  stats.totalSessions += 1;
  stats.totalQuestions += 1;
  
  if (isCorrect) {
    stats.correctAnswers += 1;
    stats.currentStreak += 1;
    if (stats.currentStreak > stats.bestStreak) {
      stats.bestStreak = stats.currentStreak;
    }
  } else {
    stats.currentStreak = 0;
  }
  
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  return stats;
};

export const getAccuracy = (stats) => {
  if (!stats || stats.totalQuestions === 0) return 0;
  return Math.round((stats.correctAnswers / stats.totalQuestions) * 100);
};
