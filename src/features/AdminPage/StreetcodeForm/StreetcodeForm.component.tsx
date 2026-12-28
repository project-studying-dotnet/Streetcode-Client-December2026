import './StreetcodeForm.styles.scss';

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StreetcodesApi from '@api/streetcode/streetcodes.api';
import FRONTEND_ROUTES from '@constants/frontend-routes.constants';
import StreetcodeAdminForm from '@models/streetcode/streetcode-admin-form.model';
import { StreetcodeType } from '@models/streetcode/streetcode-types.model';

import {
    Alert, Button, ConfigProvider, Form, Spin, Tooltip,
} from 'antd';

import { datePrecisions } from './dates';
import Dates from './Dates.component';
import HistoryCode from './HistoryCode.component';

const { ADMIN } = FRONTEND_ROUTES;
const localPreview = process.env.NODE_ENV === 'development';

const Editor = ({ id }: { id?: string }) => {
    const navigate = useNavigate();
    const [initial, setInitial] = useState<Partial<StreetcodeAdminForm>>();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState('');
    const publishRequested = useRef(false);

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

    const save = async (values: StreetcodeAdminForm) => {
        if (saving || !initial) {
            return;
        }
        const publish = publishRequested.current;
        const payload = { ...values, publish, eventEndOrPersonDeathDate: values.eventEndOrPersonDeathDate ?? null };
        if (payload.streetcodeType === StreetcodeType.Event) {
            payload.firstName = null;
            payload.lastName = null;
        }

        setSaving(true);
        setSaved('');
        setError('');
        try {
            if (!id) {
                const createdId = await StreetcodesApi.create(payload);
                navigate(`${ADMIN.EDIT_STREETCODE}/${createdId}`, { replace: true });
                return;
            }
            await StreetcodesApi.update(Number(id), payload);
            if (publish) {
                setInitial({ ...initial, isPublished: true });
                setSaved('Стріткод опубліковано.');
                return;
            }
            setSaved(initial.isPublished ? 'Зміни збережено.' : 'Чернетку збережено.');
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
            {initial && (
                <Form
                    layout="vertical"
                    initialValues={{ ...initial, ...datePrecisions(initial) }}
                    onSubmitCapture={(event) => {
                        const { submitter } = event.nativeEvent as SubmitEvent;
                        publishRequested.current = submitter?.getAttribute('name') === 'publish';
                    }}
                    onFinish={save}
                    onValuesChange={() => {
                        setSaved('');
                        setError('');
                    }}
                    disabled={saving}
                    scrollToFirstError
                >
                    <HistoryCode />
                    <Dates />
                    <div className="editorActions">
                        <Button htmlType="submit" loading={saving && !publishRequested.current} className="saveDraft">
                            {initial.isPublished ? 'Зберегти зміни' : 'Зберегти як чернетку'}
                        </Button>
                        <Tooltip title={localPreview ? null : 'Публікація доступна лише локально'}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                name="publish"
                                disabled={!localPreview || saving}
                                loading={saving && publishRequested.current}
                            >
                                Опублікувати
                            </Button>
                        </Tooltip>
                        <output>{saved}</output>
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
