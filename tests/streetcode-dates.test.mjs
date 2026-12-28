import assert from 'node:assert/strict';
import test from 'node:test';

import {
    calendarDate, displayDate, inferPrecision, serializeDate,
} from '../src/features/AdminPage/StreetcodeForm/dates.ts';

test('empty dates stay empty and a cleared end date is sent as null', () => {
    assert.equal(calendarDate(), null);
    assert.equal(serializeDate(null, 'date'), null);
    assert.equal(displayDate(null, 'date'), '');
});

test('keeps the API calendar day even with a time zone offset', () => {
    const value = '1871-02-25T00:00:00+03:00';
    assert.equal(serializeDate(calendarDate(value), 'date'), '1871-02-25');
    assert.equal(displayDate(value, 'date'), '25 лютого 1871');
});

test('month and year use their first day and restore precision from generated text', () => {
    const date = calendarDate('2020-02-29');
    for (const [type, iso, text] of [['month', '2020-02-01', 'лютий 2020'], ['year', '2020-01-01', '2020']]) {
        assert.equal(serializeDate(date, type), iso);
        assert.equal(displayDate(iso, type), text);
        assert.equal(inferPrecision(iso, text), type);
    }
});

test('custom text never truncates a precise date', () => {
    assert.equal(inferPrecision('1871-02-25', '1871'), 'date');
    assert.equal(inferPrecision('1871-02-25', '13 (25) лютого 1871'), 'date');
});
