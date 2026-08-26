export const calculateRisk = (avgLeft, avgRight) => {
  const avg = (avgLeft + avgRight) / 2;
  if (avg < 25) return "Low";
  if (avg <= 40) return "Medium";
  return "High";
};
