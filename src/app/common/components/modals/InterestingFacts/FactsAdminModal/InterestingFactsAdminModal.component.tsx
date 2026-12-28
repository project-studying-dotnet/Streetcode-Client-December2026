import '@features/AdminPage/AdminModal.styles.scss';

import CancelBtn from '@images/utils/Cancel_btn.svg';

import { observer } from 'mobx-react-lite';
import React, { useEffect } from 'react';
import { ModelState } from '@models/enums/model-state';
import useMobx from '@stores/root-store';

import {
    Button, Form, Input, message, Modal, Upload, UploadFile,
} from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { RcFile } from 'antd/es/upload';

import FileUploader from '@/app/common/components/FileUploader/FileUploader.component';
import base64ToUrl from '@/app/common/utils/base64ToUrl.utility';
import Image from '@/models/media/image.model';
import { FactUpdate } from '@/models/streetcode/text-contents.model';

const ACCEPTED_EXTENSIONS = ['jpeg', 'png', 'jpg', 'webp'];

const symbolsLeft = {
    formatter: ({ count, maxLength }: { count: number; maxLength?: number }) => (
        `Залишилось символів: ${(maxLength ?? 0) - count}`
    ),
};

interface Props {
    fact?: FactUpdate;
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface FactFormValues {
    title: string;
    factContent: string;
    image: UploadFile<Image>[];
    imageDescription?: string;
}

const InterestingFactsAdminModal = ({ fact, open, setOpen }: Props) => {
    const { factsStore } = useMobx();
    const [form] = Form.useForm<FactFormValues>();

    useEffect(() => {
        if (!open) {
            return;
        }
        if (fact) {
            form.setFieldsValue({
                title: fact.title,
                factContent: fact.factContent,
                imageDescription: fact.imageDescription ?? fact.image?.imageDetails?.alt,
                image: fact.image
                    ? [{
                        uid: fact.image.id.toString(),
                        name: fact.image.blobName,
                        status: 'done',
                        response: fact.image,
                        thumbUrl: base64ToUrl(fact.image.base64, fact.image.mimeType),
                    }]
                    : [],
            });
        } else {
            form.resetFields();
        }
    }, [fact, open, form]);

    const closeAndClean = () => {
        form.resetFields();
        setOpen(false);
    };

    const checkExtension = (file: RcFile) => {
        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (ACCEPTED_EXTENSIONS.includes(extension)) {
            return true;
        }
        message.error('Дозволені формати: jpeg, png, jpg, webp');
        return Upload.LIST_IGNORE;
    };

    const checkImage = (_: unknown, files?: UploadFile<Image>[]) => (
        files?.[0]?.status === 'done'
            ? Promise.resolve()
            : Promise.reject(new Error('Завантажте зображення'))
    );

    const onFinish = (values: FactFormValues) => {
        const image = values.image[0].response as Image;
        const fields = {
            title: values.title.trim(),
            factContent: values.factContent.trim(),
            imageId: image.id,
            image,
            imageDescription: values.imageDescription?.trim() ?? '',
        };

        if (fact) {
            factsStore.updateFactInMap({
                ...fact,
                ...fields,
                modelState: fact.modelState === ModelState.Created ? ModelState.Created : ModelState.Updated,
            });
        } else {
            const lastIndex = Math.max(0, ...factsStore.getFactArray.map((f) => f.index));
            factsStore.addFact({ id: 0, index: lastIndex + 1, ...fields });
        }

        closeAndClean();
    };

    return (
        <Modal
            open={open}
            onCancel={closeAndClean}
            className="modalContainer"
            footer={null}
            closeIcon={<CancelBtn />}
        >
            <div className="modalContainer-content">
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <div className="center">
                        <h2>{fact ? 'Редагувати Wow-факт' : 'Додати Wow-факт'}</h2>
                    </div>

                    <Form.Item
                        name="title"
                        label="Заголовок: "
                        rules={[{ required: true, whitespace: true, message: 'Введіть заголовок' }]}
                    >
                        <Input maxLength={68} showCount={symbolsLeft} />
                    </Form.Item>

                    <Form.Item
                        name="factContent"
                        label="Основний текст: "
                        rules={[{ required: true, whitespace: true, message: 'Введіть основний текст' }]}
                    >
                        <TextArea maxLength={600} showCount={symbolsLeft} />
                    </Form.Item>

                    <Form.Item
                        name="image"
                        label="Зображення: "
                        valuePropName="fileList"
                        getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
                        required
                        rules={[{ validator: checkImage }]}
                    >
                        <FileUploader
                            multiple={false}
                            accept=".jpeg,.png,.jpg,.webp"
                            listType="picture-card"
                            maxCount={1}
                            beforeUpload={checkExtension}
                            uploadTo="image"
                        >
                            <p>Виберіть чи перетягніть файл</p>
                        </FileUploader>
                    </Form.Item>

                    <Form.Item name="imageDescription" label="Підпис до зображення: ">
                        <Input maxLength={200} showCount={symbolsLeft} />
                    </Form.Item>

                    <div className="center">
                        <Button className="streetcode-custom-button save" htmlType="submit">
                            Зберегти
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
};

export default observer(InterestingFactsAdminModal);
