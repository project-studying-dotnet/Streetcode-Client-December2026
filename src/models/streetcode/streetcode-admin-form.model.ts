import { StreetcodeType } from './streetcode-types.model';
import { FactUpdate } from './text-contents.model';

export interface HistoryCodeFields {
    index: number;
    streetcodeType: StreetcodeType;
    title: string;
    firstName?: string | null;
    lastName?: string | null;
    alias?: string | null;
    transliterationUrl: string;
}

export default interface StreetcodeAdminForm extends HistoryCodeFields {
    eventStartOrPersonBirthDate: string;
    dateString: string;
    facts: Omit<FactUpdate, 'image'>[];
}
