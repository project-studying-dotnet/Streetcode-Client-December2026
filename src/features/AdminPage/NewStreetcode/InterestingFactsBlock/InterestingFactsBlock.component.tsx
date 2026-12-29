import './InterestingFactsBlock.styles.scss';

import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import InterestingFactsAdminModal
    from '@components/modals/InterestingFacts/FactsAdminModal/InterestingFactsAdminModal.component';
import {
    closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { FactUpdate } from '@models/streetcode/text-contents.model';
import useMobx, { useModalContext } from '@stores/root-store';

import { Button } from 'antd';

import FactItem from './FactItem.component';

interface Props {
    streetcodeId?: number;
}

const InterestingFactsBlock = ({ streetcodeId }: Props) => {
    const { factsStore } = useMobx();
    const facts = factsStore.getFactArray;
    const { modalStore: { setConfirmationModal } } = useModalContext();
    const [modalOpen, setModalOpen] = useState(false);
    const [factToEdit, setFactToEdit] = useState<FactUpdate>();

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    useEffect(() => {
        factsStore.clearFacts();
        if (streetcodeId) {
            factsStore.fetchFactsByStreetcodeId(streetcodeId);
        }

        return factsStore.clearFacts;
    }, [streetcodeId, factsStore]);

    const openModal = (fact?: FactUpdate) => {
        setFactToEdit(fact);
        setModalOpen(true);
    };

    const confirmDelete = (fact: FactUpdate) => {
        setConfirmationModal(
            'confirmation',
            () => {
                factsStore.deleteFactFromMap(fact.id);
                setConfirmationModal('confirmation');
            },
            `Видалити факт «${fact.title}»?`,
        );
    };

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        if (over && active.id !== over.id) {
            factsStore.reorderFacts(Number(active.id), Number(over.id));
        }
    };

    return (
        <div className="adminFactsBlock">
            <h3>Wow-факти</h3>
            <div className="adminFactsBlock-list">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={facts} strategy={rectSortingStrategy}>
                        {facts.map((fact) => (
                            <FactItem
                                key={fact.id}
                                fact={fact}
                                onEdit={() => openModal(fact)}
                                onDelete={() => confirmDelete(fact)}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
                <Button
                    className="adminFactsBlock-add"
                    aria-label="Додати факт"
                    icon={<PlusOutlined />}
                    onClick={() => openModal()}
                />
            </div>
            <InterestingFactsAdminModal fact={factToEdit} open={modalOpen} setOpen={setModalOpen} />
        </div>
    );
};

export default observer(InterestingFactsBlock);
