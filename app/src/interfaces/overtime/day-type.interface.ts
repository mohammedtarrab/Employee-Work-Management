import { TimeSlot } from './time-slot.interface';
// import { WorkTime } from './work-time-type.interface';

export interface DayType {
  id?: number;
  name: string;
  color: string;
  overtime_setting_id?: number;
  is_used?: boolean;
  day_type_num: number;
  type: boolean;
  workTimeTypes: TimeSlot[];
}
