import type StreetcodeAdminForm from '@models/streetcode/streetcode-admin-form.model';
import dayjs, { type Dayjs } from 'dayjs';

// Node's ESM loader requires the extension when running the date tests.
// eslint-disable-next-line import/extensions
import 'dayjs/locale/uk.js';

export const formats = {
    date: { id: 0, label: 'день/місяць/рік', input: 'DD/MM/YYYY', display: 'DD MMMM YYYY' },
    month: { id: 1, label: 'місяць/рік', input: 'MM/YYYY', display: 'MMMM YYYY' },
    year: { id: 2, label: 'рік', input: 'YYYY', display: 'YYYY' },
} as const;

export type Precision = keyof typeof formats;

export const precisions = Object.keys(formats) as Precision[];

// setFullYear avoids the Date constructor's 1900 offset for years 0001–0099.
const makeDate = (year: number, month: number, day: number) => {
    if (year < 1 || year > 9999) {
        return null;
    }
    const date = new Date(2000, 0, 1);
    date.setFullYear(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
    }
    return dayjs(date);
};

// Keep the calendar day from the API regardless of the browser time zone.
export const calendarDate = (value?: string | null) => {
    if (!value) {
        return null;
    }
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    return makeDate(year, month, day);
};

export const parseInput = (text: string, patterns: string[]) => {
    const [year, month = 1, day = 1] = text.split('/').reverse().map(Number);
    const date = makeDate(year, month, day);
    return date && patterns.some((pattern) => date.format(pattern) === text) ? date : null;
};

export const serializeDate = (value: Dayjs | null, precision: Precision) => (
    value?.format({ date: 'YYYY-MM-DD', month: 'YYYY-MM-01', year: 'YYYY-01-01' }[precision]) ?? null
);

export const displayDate = (value: string | null | undefined, precision: Precision) => (
    calendarDate(value)?.locale('uk').format(formats[precision].display) ?? ''
);

export const inferPrecision = (value?: string | null, text?: string): Precision => (
    precisions.find((precision) => value && serializeDate(calendarDate(value), precision) === value.slice(0, 10)
        && displayDate(value, precision) === text) ?? 'date'
);

export const precisionOf = (id?: number | null): Precision => (
    precisions.find((precision) => formats[precision].id === id) ?? 'date'
);

export const isEndDateBeforeStart = (
    start: string | null | undefined,
    end: string | null | undefined,
    from?: number | null,
    to?: number | null,
) => {
    const precision = precisionOf(Math.max(from ?? formats.date.id, to ?? formats.date.id));
    const comparableStart = serializeDate(calendarDate(start), precision);
    const comparableEnd = serializeDate(calendarDate(end), precision);
    return comparableStart !== null && comparableEnd !== null && comparableEnd < comparableStart;
};

export const datePrecisions = (initial: Partial<StreetcodeAdminForm>) => {
    // Only legacy records need to infer the picker type from the label.
    const [from, to] = initial.dateString?.split(' - ') ?? [];
    const start = initial.startDatePrecision ?? formats[inferPrecision(initial.eventStartOrPersonBirthDate, from)].id;
    const end = initial.endDatePrecision ?? formats[inferPrecision(initial.eventEndOrPersonDeathDate, to)].id;
    return { startDatePrecision: start, endDatePrecision: end };
};

export const automaticYears = (values: Partial<StreetcodeAdminForm>) => {
    const first = displayDate(values.eventStartOrPersonBirthDate, precisionOf(values.startDatePrecision));
    const last = displayDate(values.eventEndOrPersonDeathDate, precisionOf(values.endDatePrecision));
    return first && last ? `${first} - ${last}` : first;
};

// Infer the mode only when loading a record. A later format change can match a manual label.
export const hasCustomYears = (initial: Partial<StreetcodeAdminForm>) => (
    Boolean(initial.dateString) && initial.dateString !== automaticYears(initial)
);
