import dayjs, { type Dayjs } from 'dayjs';

// Node's ESM loader requires the extension when running the date tests.
// eslint-disable-next-line import/extensions
import 'dayjs/locale/uk.js';

export const formats = {
    date: { label: 'день/місяць/рік', input: 'DD/MM/YYYY', display: 'DD MMMM YYYY' },
    month: { label: 'місяць/рік', input: 'MM/YYYY', display: 'MMMM YYYY' },
    year: { label: 'рік', input: 'YYYY', display: 'YYYY' },
};

export type Precision = keyof typeof formats;

export const precisions = Object.keys(formats) as Precision[];

// Keep the calendar day from the API regardless of the browser time zone.
export const calendarDate = (value?: string | null) => (value ? dayjs(value.slice(0, 10)) : null);

export const serializeDate = (value: Dayjs | null, precision: Precision) => (
    value ? value.startOf(precision).format('YYYY-MM-DD') : null
);

export const displayDate = (value: string | null | undefined, precision: Precision) => (
    calendarDate(value)?.locale('uk').format(formats[precision].display) ?? ''
);

export const inferPrecision = (value?: string | null, text?: string): Precision => (
    precisions.find((precision) => value && serializeDate(calendarDate(value), precision) === value.slice(0, 10)
        && displayDate(value, precision) === text) ?? 'date'
);
