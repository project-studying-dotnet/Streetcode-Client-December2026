import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FactUpdate } from '@models/streetcode/text-contents.model';

import { Button } from 'antd';

interface Props {
    fact: FactUpdate;
    onEdit: () => void;
    onDelete: () => void;
}

const FactItem = ({ fact, onEdit, onDelete }: Props) => {
    const {
        attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging,
    } = useSortable({ id: fact.id });

    return (
        <div
            ref={setNodeRef}
            className={`adminFactsBlock-item${isDragging ? ' dragging' : ''}`}
            style={{ transform: CSS.Translate.toString(transform), transition }}
        >
            <span ref={setActivatorNodeRef} className="adminFactsBlock-title" {...attributes} {...listeners}>
                {fact.title}
            </span>
            <Button type="text" aria-label="Редагувати факт" icon={<EditOutlined />} onClick={onEdit} />
            <Button type="text" aria-label="Видалити факт" icon={<DeleteOutlined />} onClick={onDelete} />
        </div>
    );
};

export default FactItem;
