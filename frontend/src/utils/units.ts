export type Unit = 'kg' | 'lb';
const LB = 2.20462;
export const fromKg = (kg: number, unit: Unit) => Math.round((unit === 'kg' ? kg : kg * LB) * 10) / 10;
export const toKg = (v: number, unit: Unit) => (unit === 'kg' ? v : v / LB);
