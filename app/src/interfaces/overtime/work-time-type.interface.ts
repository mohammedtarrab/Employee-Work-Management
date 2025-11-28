import { DayType } from './day-type.interface';

export interface WorkTime {
  id: number;
  title: string;
  color: string;
  name_id: string;
  extra_percentage: number;
  is_used?: boolean;
  description: string;
  work_type: number;
  starts_at?: number;
  ends_at?: number;
}
export interface WorkTimeEdit {
  workTimeTypes: WorkTime[];
  workTimeTypesDelete: number[];
}

export interface WorkTimeAfterEdit {
  dayTypes: DayType[];
  workTimeType: WorkTime[];
}
