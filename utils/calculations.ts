
/**
 * Calculates duration/running hours in HH:MM
 */
export const calculateDuration = (start: string, end: string): string => {
  if (!start || !end) return "00:00";
  const [h1, m1] = start.split(':').map(Number);
  const [h2, m2] = end.split(':').map(Number);
  
  let diff = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (diff < 0) diff += 24 * 60; // Crosses midnight
  
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/**
 * CI MT Calculation (Density = 0.9)
 */
export const calculateCIMT = (liters: number): number => {
  return (liters * 0.9) / 1000;
};

/**
 * PPM Calculation
 */
export const calculatePPM = (ciMT: number, productMT: number): number => {
  if (productMT <= 0) return 0;
  return (ciMT / productMT) * 1_000_000;
};

/**
 * Daily ILP Target Calculation
 */
export const calculateDailyTarget = (monthly: number): number => {
  const date = new Date();
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return monthly / daysInMonth;
};
