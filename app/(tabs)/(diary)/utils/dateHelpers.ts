export const TOTAL_PAGES = 365 * 2; // Últimos 2 años
export const TOTAL_WEEKS = Math.ceil(TOTAL_PAGES / 7) + 2;
export const TOTAL_MONTHS = 26;

export type ViewMode = "day" | "week" | "month";

// Helper functions para cálculo de fechas
export const getDayIndex = (targetDate: Date, baseDate: Date) => {
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const base = new Date(baseDate);
  base.setHours(0, 0, 0, 0);
  const diffTime = base.getTime() - target.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, TOTAL_PAGES - 1 - diffDays);
};

export const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay() || 7;
  if (day !== 1) d.setDate(d.getDate() - (day - 1));
  return d;
};

export const getStartOfMonth = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(1);
  return d;
};

// Convierte una fecha a un formato numérico estable: YYYYMMDD
export const getDateKey = (date: Date): number => {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};
