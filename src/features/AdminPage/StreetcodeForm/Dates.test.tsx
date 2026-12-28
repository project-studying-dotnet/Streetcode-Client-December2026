import {
    act, fireEvent, render, screen, waitFor,
} from '@testing-library/react';

import { Form } from 'antd';

import Dates from './Dates.component';

// Jest loads the CommonJS builds of the same picker and locale.
jest.mock('rc-picker/es/generate/dayjs', () => jest.requireActual('rc-picker/lib/generate/dayjs'));
jest.mock('antd/es/date-picker/locale/uk_UA', () => jest.requireActual('antd/lib/date-picker/locale/uk_UA'));

beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: () => ({ matches: false, addListener: jest.fn(), removeListener: jest.fn() }),
    });
});

beforeEach(() => {
    // jsdom cannot evaluate the :has selectors in Ant Design's popup styles.
    jest.spyOn(window, 'getComputedStyle').mockImplementation(() => document.createElement('div').style);
});

afterEach(() => {
    jest.restoreAllMocks();
});

const initial = {
    eventStartOrPersonBirthDate: '1871-02-25',
    eventEndOrPersonDeathDate: '1913-08-17',
    startDatePrecision: 0,
    endDatePrecision: 0,
    dateString: '25 лютого 1871 - 17 серпня 1913',
};

const selectFormat = (label: string, format: string) => {
    fireEvent.mouseDown(screen.getByLabelText(`Тип діапазону «${label}»`, { selector: 'input' }));
    fireEvent.click(screen.getByText(format, { selector: '.ant-select-item-option-content' }));
};

test.each([
    ['Від', 'рік', '1871', '25/02/1871'],
    ['До', 'місяць/рік', '08/1913', '17/08/1913'],
])('switching the %s picker format back restores the original day', (label, format, short, full) => {
    render(<Form initialValues={initial}><Dates /></Form>);
    selectFormat(label, format);
    expect(screen.getByDisplayValue(short)).toBeTruthy();
    selectFormat(label, 'день/місяць/рік');
    expect(screen.getByDisplayValue(full)).toBeTruthy();
    expect(screen.getByDisplayValue(initial.dateString)).toBeTruthy();
});

test.each(['typed', 'loaded'])('a %s label survives a temporary match with the automatic year', async (source) => {
    const full = '25 лютого 1871';
    const record = { ...initial, eventEndOrPersonDeathDate: null, dateString: source === 'typed' ? full : '1871' };
    render(<Form initialValues={record}><Dates /></Form>);
    const years = screen.getByDisplayValue<HTMLInputElement>(record.dateString);
    if (source === 'typed') {
        await act(async () => {
            fireEvent.change(years, { target: { value: '1871' } });
        });
    }

    selectFormat('Від', 'рік');
    expect(years.value).toBe('1871');
    selectFormat('Від', 'день/місяць/рік');
    expect(screen.getByDisplayValue('25/02/1871')).toBeTruthy();
    expect(years.value).toBe('1871');

    await act(async () => {
        fireEvent.change(years, { target: { value: '' } });
    });
    selectFormat('Від', 'місяць/рік');
    expect(years.value).toBe('лютий 1871');
});

test('a custom label survives clearing and re-entering the first date', async () => {
    const custom = '13 (25) лютого 1871 — 17 серпня 1913';
    render(<Form initialValues={{ ...initial, dateString: custom }}><Dates /></Form>);
    const start = screen.getByDisplayValue('25/02/1871');
    await act(async () => {
        fireEvent.click(screen.getAllByLabelText('close-circle')[0]);
    });
    expect(screen.getByDisplayValue<HTMLInputElement>(custom).disabled).toBe(true);
    await act(async () => {
        fireEvent.focus(start);
        fireEvent.change(start, { target: { value: '25/02/1871' } });
        fireEvent.blur(start);
    });
    await waitFor(() => expect(screen.getByDisplayValue<HTMLInputElement>(custom).disabled).toBe(false));
});

test.each([
    ['1700-01-01', false],
    ['1814-01-01', true],
    ['1861-01-01', true],
    [null, true],
])('submitting a range with end date %s checks chronological order', async (endDate, valid) => {
    const onFinish = jest.fn();
    render(
        <Form
            initialValues={{
                ...initial,
                eventStartOrPersonBirthDate: '1814-01-01',
                eventEndOrPersonDeathDate: endDate,
            }}
            onFinish={onFinish}
        >
            <Dates />
            <button type="submit">Save</button>
        </Form>,
    );

    fireEvent.click(screen.getByText('Save'));
    if (valid) {
        await waitFor(() => expect(onFinish).toHaveBeenCalledTimes(1));
        return;
    }

    await screen.findByText('Кінцева дата не може бути ранішою за початкову');
    expect(onFinish).not.toHaveBeenCalled();
});

test('moving the start after the end blocks submission until the end is cleared', async () => {
    const onFinish = jest.fn();
    render(
        <Form initialValues={initial} onFinish={onFinish}>
            <Dates />
            <button type="submit">Save</button>
        </Form>,
    );
    const start = screen.getByDisplayValue('25/02/1871');
    await act(async () => {
        fireEvent.click(screen.getAllByLabelText('close-circle')[0]);
    });
    await act(async () => {
        fireEvent.focus(start);
        fireEvent.change(start, { target: { value: '01/01/1920' } });
        fireEvent.blur(start);
    });
    await screen.findByDisplayValue('01/01/1920');

    fireEvent.click(screen.getByText('Save'));
    await screen.findByText('Кінцева дата не може бути ранішою за початкову');
    expect(onFinish).not.toHaveBeenCalled();

    await act(async () => {
        fireEvent.click(screen.getAllByLabelText('close-circle')[1]);
    });
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(onFinish).toHaveBeenCalledTimes(1));
    expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({
        eventStartOrPersonBirthDate: '1920-01-01',
        eventEndOrPersonDeathDate: null,
    }));
});
