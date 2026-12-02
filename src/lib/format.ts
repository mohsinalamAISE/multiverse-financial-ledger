export const f = (n: number, d = 0) =>
  (+n).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

export const today = () => new Date().toISOString().slice(0, 10);

export const verLabel = (v: number) =>
  v === 2 ? "Statement matched" : v === 1 ? "Partner confirmed" : "Claimed only";

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};