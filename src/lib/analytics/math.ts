// Money is added up in whole cents, so 0.1 + 0.2 comes out as 0.3
// instead of 0.30000000000000004.
export const toCents = (n: number) => Math.round(n * 100);
export const sumMoney = (values: number[]) =>
  values.reduce((sum, v) => sum + toCents(v), 0) / 100;

// "+ 0" turns a stray -0 into 0.
export const r2 = (n: number) => Math.round(n * 100) / 100 + 0;
export const r4 = (n: number) => Math.round(n * 10000) / 10000 + 0;

export const mean = (values: number[]) =>
  values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
