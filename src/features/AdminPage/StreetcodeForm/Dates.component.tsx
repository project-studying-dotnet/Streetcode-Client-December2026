import { useRef } from 'react';
import StreetcodeAdminForm from '@models/streetcode/streetcode-admin-form.model';
import { Dayjs } from 'dayjs';
import dayjsConfig from 'rc-picker/es/generate/dayjs';

import { DatePicker, Form, Input, Select } from 'antd';
import ukUA from 'antd/es/date-picker/locale/uk_UA';

import {
    automaticYears, calendarDate, formats, hasCustomYears, isEndDateBeforeStart, parseInput,
    precisionOf, precisions, serializeDate,
} from './dates';

const start = 'eventStartOrPersonBirthDate';
const end = 'eventEndOrPersonDeathDate';
const startPrecision = 'startDatePrecision';
const endPrecision = 'endDatePrecision';
const options = precisions.map((key) => ({ value: formats[key].id, label: formats[key].label }));
const Calendar = DatePicker.generatePicker<Dayjs>({
    ...dayjsConfig,
    locale: { ...dayjsConfig.locale, parse: (_, text, patterns) => parseInput(text, patterns) },
});

const Dates = () => {
    const form = Form.useFormInstance<StreetcodeAdminForm>();
    const firstDate = Form.useWatch(start, form);
    const from = Form.useWatch(startPrecision, form);
    const to = Form.useWatch(endPrecision, form);
    const manualYears = useRef<boolean | null>(null);
    if (manualYears.current === null) {
        manualYears.current = hasCustomYears(form.getFieldsValue(true));
    }

    const refresh = () => {
        if (manualYears.current) {
            return;
        }
        const next = automaticYears(form.getFieldsValue(true));
        if (form.getFieldValue('dateString') !== next) {
            form.setFieldValue('dateString', next);
        }
    };

    const dateField = (name: typeof start | typeof end, label: string) => {
        const precisionField = name === start ? startPrecision : endPrecision;
        const precision = precisionOf(name === start ? from : to);

        return (
            <div>
                <Form.Item label="Тип діапазону" name={precisionField}>
                    <Select
                        aria-label={`Тип діапазону «${label}»`}
                        options={options}
                        onChange={refresh}
                    />
                </Form.Item>
                <Form.Item
                    name={name}
                    label={label}
                    dependencies={name === end ? [start, startPrecision, endPrecision] : undefined}
                    rules={name === start ? [{ required: true, message: 'Введіть початкову дату' }] : [{
                        validator: (_, value: string | null) => {
                            if (isEndDateBeforeStart(
                                form.getFieldValue(start),
                                value,
                                form.getFieldValue(startPrecision),
                                form.getFieldValue(endPrecision),
                            )) {
                                return Promise.reject(new Error('Кінцева дата не може бути ранішою за початкову'));
                            }
                            return Promise.resolve();
                        },
                    }]}
                    getValueProps={(value) => ({ value: calendarDate(value) })}
                    normalize={(value: Dayjs | null) => serializeDate(value, precision)}
                >
                    <Calendar
                        key={precision}
                        locale={ukUA}
                        minDate={calendarDate('0001-01-01')!}
                        maxDate={calendarDate('9999-12-31')!}
                        picker={precision}
                        format={formats[precision].input}
                        placeholder={formats[precision].label}
                        onChange={refresh}
                    />
                </Form.Item>
            </div>
        );
    };

    return (
        <section className="historyCode datesBlock" aria-labelledby="dates-heading">
            <h2 id="dates-heading">Роки</h2>
            <div className="historyFields">
                <div className="fieldPair">
                    {dateField(start, 'Від')}
                    {dateField(end, 'До')}
                </div>
                <Form.Item
                    label="Роки"
                    name="dateString"
                    rules={[{ required: true, whitespace: true, message: 'Введіть роки' }]}
                >
                    <Input
                        disabled={firstDate ? undefined : true}
                        maxLength={50}
                        onChange={(event) => {
                            manualYears.current = event.target.value.length > 0;
                        }}
                    />
                </Form.Item>
            </div>
        </section>
    );
};

export default Dates;
