import { StreetcodeType } from './streetcode-types.model';

// StreetcodeDatePrecision in the API: day, month, year.
export type DatePrecision = 0 | 1 | 2;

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
    eventEndOrPersonDeathDate: string | null;
    startDatePrecision?: DatePrecision | null;
    endDatePrecision?: DatePrecision | null;
    dateString: string;
    publish?: boolean;
    readonly isPublished?: boolean;
}
