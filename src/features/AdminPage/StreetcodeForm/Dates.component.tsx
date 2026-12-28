import { useRef, useState } from 'react';
import StreetcodeAdminForm from '@models/streetcode/streetcode-admin-form.model';
import { Dayjs } from 'dayjs';

import { DatePicker, Form, Input, Select } from 'antd';
import ukUA from 'antd/es/date-picker/locale/uk_UA';

import {
    calendarDate, displayDate, formats, inferPrecision, Precision, precisions, serializeDate,
} from './dates';

const start = 'eventStartOrPersonBirthDate';
const end = 'eventEndOrPersonDeathDate';
const options = precisions.map((value) => ({ value, label: formats[value].label }));

const Dates = ({ initial }: { initial: Partial<StreetcodeAdminForm> }) => {
    const form = Form.useFormInstance<StreetcodeAdminForm>();
    const firstDate = Form.useWatch(start, form);
    const [from, to] = initial.dateString?.split(' - ') ?? [];
    const [types, setTypes] = useState(() => ({
        [start]: inferPrecision(initial[start], from),
        [end]: inferPrecision(initial[end], to),
    }));

    const years = (precision: typeof types) => {
        const first = displayDate(form.getFieldValue(start), precision[start]);
        const last = displayDate(form.getFieldValue(end), precision[end]);
        return first && last ? `${first} - ${last}` : first;
    };

    const automatic = useRef(years(types));
    const refresh = (precision = types) => {
        const current = form.getFieldValue('dateString');
        const next = years(precision);
        if (!next || !current || current === automatic.current) {
            form.setFieldValue('dateString', next);
        }
        automatic.current = next;
    };

    const dateField = (name: typeof start | typeof end, label: string) => {
        const precision = types[name];
        const changeType = (value: Precision) => {
            const next = { ...types, [name]: value };
            setTypes(next);
            form.setFieldValue(name, serializeDate(calendarDate(form.getFieldValue(name)), value));
            refresh(next);
        };

        return (
            <div>
                <Form.Item label="Тип діапазону">
                    <Select
                        aria-label={`Тип діапазону «${label}»`}
                        options={options}
                        value={precision}
                        onChange={changeType}
                    />
                </Form.Item>
                <Form.Item
                    name={name}
                    label={label}
                    rules={[{ required: name === start, message: 'Введіть початкову дату' }]}
                    getValueProps={(value) => ({ value: calendarDate(value) })}
                    normalize={(value: Dayjs | null) => serializeDate(value, precision)}
                >
                    <DatePicker
                        key={precision}
                        locale={ukUA}
                        picker={precision}
                        format={formats[precision].input}
                        placeholder={formats[precision].label}
                        onChange={() => refresh()}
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
                    <Input disabled={firstDate ? undefined : true} maxLength={50} />
                </Form.Item>
            </div>
        </section>
    );
};

export default Dates;
