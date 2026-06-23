import dayjs, { Dayjs } from "dayjs";

export type Period = "today" | "7d" | "30d" | "custom";

export function getPeriodDates(period: Period, from: Dayjs | null, to: Dayjs | null): { from?: Date; to?: Date } {
    const todayEnd = dayjs().endOf("day").toDate();

    if (period === "today") return { from: dayjs().startOf("day").toDate(), to: todayEnd };
    if (period === "7d") return { from: dayjs().subtract(7, "day").startOf("day").toDate(), to: todayEnd };
    if (period === "30d") return { from: dayjs().subtract(30, "day").startOf("day").toDate(), to: todayEnd };
    if (period === "custom") return { from: from?.toDate(), to: to?.endOf("day").toDate() };
    return {};
}

export function toDateInput(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function parseDate(value: string): Date {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
}