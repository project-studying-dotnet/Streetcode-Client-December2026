import assert from 'node:assert/strict';
import test from 'node:test';

import {
    automaticYears, calendarDate, datePrecisions, displayDate, formats, hasCustomYears, inferPrecision, parseInput,
    serializeDate,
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

test('manual input and the API preserve the first century, including leap years', () => {
    for (const [type, text, iso] of [
        ['date', '01/01/0001', '0001-01-01'],
        ['date', '29/02/0004', '0004-02-29'],
        ['month', '05/0099', '0099-05-01'],
        ['year', '0099', '0099-01-01'],
        ['date', '31/12/9999', '9999-12-31'],
    ]) {
        const date = parseInput(text, [formats[type].input]);
        assert.equal(serializeDate(date, type), iso);
        assert.equal(calendarDate(iso).format(formats[type].input), text);
    }
    for (const text of ['01/01/0000', '29/02/0001', '29/02/1900', '31/04/2020', '01/13/2020', 'invalid']) {
        assert.equal(parseInput(text, ['DD/MM/YYYY']), null);
    }
});

test('each stored precision takes precedence over custom text and legacy inference', () => {
    const record = {
        eventStartOrPersonBirthDate: '1871-01-01',
        eventEndOrPersonDeathDate: '1913-08-01',
        dateString: 'близько 1871 — літо 1913',
        startDatePrecision: 2,
        endDatePrecision: 1,
    };
    assert.deepEqual(datePrecisions(record), { startDatePrecision: 2, endDatePrecision: 1 });
    assert.equal(automaticYears(record), '1871 - серпень 1913');
    const legacy = { ...record, startDatePrecision: null, endDatePrecision: null, dateString: '1871 - серпень 1913' };
    assert.deepEqual(datePrecisions(legacy), { startDatePrecision: 2, endDatePrecision: 1 });
    assert.deepEqual(datePrecisions({ ...legacy, startDatePrecision: 0 }), { startDatePrecision: 0, endDatePrecision: 1 });
});

test('detects a custom label using the initial date and stored precision', () => {
    const record = { eventStartOrPersonBirthDate: '1871-02-25', dateString: '1871' };
    assert.equal(hasCustomYears({}), false);
    assert.equal(hasCustomYears({ ...record, dateString: '' }), false);
    assert.equal(hasCustomYears(record), true);
    assert.equal(hasCustomYears({ ...record, startDatePrecision: 2 }), false);
    assert.equal(hasCustomYears({ ...record, dateString: '13 (25) лютого 1871' }), true);
});
