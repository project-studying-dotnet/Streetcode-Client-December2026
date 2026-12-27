import { CaretDownFilled, CaretUpFilled } from '@ant-design/icons';
import { StreetcodeType } from '@models/streetcode/streetcode-types.model';

import { Form, Input, InputNumber, Select } from 'antd';

const counter = {
    formatter: ({ count, maxLength }: { count: number; maxLength?: number }) => `${count}/${maxLength}`,
};

const HistoryCode = () => {
    const form = Form.useFormInstance();
    const isEvent = Form.useWatch('streetcodeType', form) === StreetcodeType.Event;

    return (
        <section className="historyCode" aria-labelledby="history-heading">
            <h1 id="history-heading">History-код</h1>
            <div className="historyFields">
                <div className="historyControls">
                    <Form.Item
                        name="index"
                        rules={[{
                            required: true,
                            type: 'integer',
                            min: 1,
                            max: 9999,
                            message: 'Введіть номер history-коду від 1 до 9999, будь ласка',
                        }]}
                    >
                        <InputNumber
                            aria-label="Номер history-коду"
                            placeholder="Введіть номер history-коду"
                            inputMode="numeric"
                            min={1}
                            max={9999}
                            maxLength={4}
                            step={1}
                            precision={0}
                            controls={{ upIcon: <CaretUpFilled />, downIcon: <CaretDownFilled /> }}
                            onBeforeInput={(event) => {
                                if (/\D/.test(event.data)) {
                                    event.preventDefault();
                                }
                            }}
                            onPaste={(event) => {
                                if (!/^\d{1,4}$/.test(event.clipboardData.getData('text'))) {
                                    event.preventDefault();
                                }
                            }}
                        />
                    </Form.Item>
                    <Form.Item name="streetcodeType" className="historyType" rules={[{ required: true }]}>
                        <Select
                            aria-label="Тип стріткоду"
                            options={[
                                { value: StreetcodeType.Person, label: 'Постать' },
                                { value: StreetcodeType.Event, label: 'Подія' },
                            ]}
                        />
                    </Form.Item>
                </div>
                {!isEvent && (
                    <div className="fieldPair">
                        <Form.Item name="firstName" label="Ім’я">
                            <Input maxLength={50} showCount={counter} />
                        </Form.Item>
                        <Form.Item name="lastName" label="Прізвище">
                            <Input maxLength={50} showCount={counter} />
                        </Form.Item>
                    </div>
                )}
                <Form.Item
                    name="title"
                    label="Назва"
                    rules={[{ required: true, whitespace: true, message: 'Введіть назву' }]}
                >
                    <Input maxLength={100} showCount={counter} />
                </Form.Item>
                <Form.Item name="alias" label="Короткий опис (для зв’язків історії)">
                    <Input maxLength={33} showCount={counter} />
                </Form.Item>
                <Form.Item
                    name="transliterationUrl"
                    className="historyUrl"
                    label="Транслітерація для URL"
                    rules={[
                        { required: true, message: 'Введіть адресу' },
                        { pattern: /^[a-z0-9-]+$/, message: 'Дозволені лише малі латинські літери, цифри та дефіс' },
                    ]}
                >
                    <Input prefix="https://streetcode.com.ua/" maxLength={100} showCount={counter} />
                </Form.Item>
            </div>
        </section>
    );
};

export default HistoryCode;
