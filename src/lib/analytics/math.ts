export const toCents = (n: number) => Math.round(n * 100);
export const sumMoney = (values: number[]) =>
  values.reduce((sum, v) => sum + toCents(v), 0) / 100;

export const r2 = (n: number) => Math.round(n * 100) / 100 + 0;
export const r4 = (n: number) => Math.round(n * 10000) / 10000 + 0;

export const mean = (values: number[]) =>
  values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
