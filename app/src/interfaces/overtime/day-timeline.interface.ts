import { TimeSlot } from './time-slot.interface';

export interface DayTimeLine {
  id: string;
  color: string;
  name: string;
  work_time_type: TimeSlot[];
  dayStartTime?: number;
  step?: 1 | 0.5;
  editable?: boolean;
}
