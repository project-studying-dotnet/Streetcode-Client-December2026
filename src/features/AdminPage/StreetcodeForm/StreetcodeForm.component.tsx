import './StreetcodeForm.styles.scss';

import { reaction } from 'mobx';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StreetcodesApi from '@api/streetcode/streetcodes.api';
import FRONTEND_ROUTES from '@constants/frontend-routes.constants';
import InterestingFactsBlock
    from '@features/AdminPage/NewStreetcode/InterestingFactsBlock/InterestingFactsBlock.component';
import StreetcodeAdminForm, { HistoryCodeFields } from '@models/streetcode/streetcode-admin-form.model';
import { StreetcodeType } from '@models/streetcode/streetcode-types.model';
import useMobx from '@stores/root-store';

import {
    Alert, Button, ConfigProvider, Form, Spin,
} from 'antd';

import HistoryCode from './HistoryCode.component';

const { ADMIN } = FRONTEND_ROUTES;

const Editor = ({ id }: { id?: string }) => {
    const navigate = useNavigate();
    const { factsStore } = useMobx();
    const [initial, setInitial] = useState<Partial<StreetcodeAdminForm>>();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!id) {
                return { streetcodeType: StreetcodeType.Person };
            }
            if (!/^[1-9]\d*$/.test(id)) {
                return null;
            }
            return StreetcodesApi.getForEdit(Number(id));
        };
        load().then((data) => {
            if (!active) {
                return;
            }
            if (!data) {
                setError('Запис не знайдено.');
                return;
            }
            setInitial(data);
        }).catch(() => {
            if (active) {
                setError('Не вдалося завантажити стріткод. Перевірте підключення та адресу запису.');
            }
        });
        return () => {
            active = false;
        };
    }, [id]);

    const resetMessages = () => {
        setSaved(false);
        setError('');
    };

    useEffect(() => reaction(() => factsStore.getFactArrayToUpdate, resetMessages), [factsStore]);

    const save = async (values: HistoryCodeFields) => {
        if (saving || !initial) {
            return;
        }
        const fields = { ...initial, ...values };
        if (fields.streetcodeType === StreetcodeType.Event) {
            fields.firstName = null;
            fields.lastName = null;
        }
        const { eventStartOrPersonBirthDate, dateString } = fields;
        if (!eventStartOrPersonBirthDate || !dateString) {
            setError('Для збереження потрібні дата та роки. Блок дат поки недоступний.');
            return;
        }

        const payload = {
            ...fields,
            eventStartOrPersonBirthDate,
            dateString,
            facts: factsStore.getFactArrayToUpdate,
        };
        setSaving(true);
        setSaved(false);
        setError('');
        try {
            if (!id) {
                const createdId = await StreetcodesApi.create(payload);
                navigate(`${ADMIN.EDIT_STREETCODE}/${createdId}`, { replace: true });
                return;
            }
            await StreetcodesApi.update(Number(id), payload);
            factsStore.clearFacts();
            await factsStore.fetchFactsByStreetcodeId(Number(id));
            setSaved(true);
        } catch {
            setError('Не вдалося зберегти стріткод. Перевірте підключення та правильність введених даних.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <main>
            {!initial && !error && <Spin size="large" />}
            {error && <Alert type="error" message={error} showIcon />}
            {!id && initial && (
                <Alert
                    type="info"
                    showIcon
                    message="Створення стане доступним після додавання обов’язкових полів дат."
                />
            )}
            {initial && (
                <Form
                    layout="vertical"
                    initialValues={initial}
                    onFinish={save}
                    onValuesChange={resetMessages}
                    disabled={saving}
                    scrollToFirstError
                >
                    <HistoryCode />
                    <InterestingFactsBlock streetcodeId={id ? Number(id) : undefined} />
                    <div className="editorActions">
                        <output>{saved && 'Зміни збережено.'}</output>
                        <Button type="primary" htmlType="submit" loading={saving}>
                            {id ? 'Зберегти зміни' : 'Створити стріткод'}
                        </Button>
                    </div>
                </Form>
            )}
        </main>
    );
};

const StreetcodeForm = () => {
    const { id } = useParams();
    return (
        <ConfigProvider theme={{
            token: {
                fontFamily: 'Roboto, sans-serif',
                fontSize: 20,
                colorText: '#1d1f23',
                colorPrimary: '#e04031',
                colorError: '#e04031',
                colorTextPlaceholder: '#a1a1a1',
                borderRadius: 8,
                controlHeight: 48,
            },
            components: {
                Button: { colorPrimaryHover: '#d12f1f', colorPrimaryActive: '#891f16' },
            },
        }}
        >
            <div className="streetcodeEditor">
                <Editor key={id} id={id} />
            </div>
        </ConfigProvider>
    );
};

export default StreetcodeForm;
