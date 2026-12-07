import type { Unit } from "./types";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const currency = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" });
export const formatNumber = (value: number) => number.format(value);
export const formatValue = (value: number, unit: Unit) => unit === "IDR" ? currency.format(value) : formatNumber(value);
export const formatPercent = (value: number | null) => value === null ? "—" : `${formatNumber(value)}%`;
export const formatDate = (value: string) => date.format(new Date(value));
export const formatMonth = (value: string) => month.format(new Date(`${value}-01`));
