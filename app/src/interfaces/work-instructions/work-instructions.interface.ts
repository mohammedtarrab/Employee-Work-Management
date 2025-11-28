import { Department } from 'src/app/shared/components/department/department.interface';
import { DayReport } from '../day-report/day-report.interface';
import { DayType } from '../overtime/day-type.interface';
import { OverTime } from '../overtime/overtime.interface';

export interface WorkInstruction {
  id: number;
  day_type: DayType;
  starts_at: number;
  ends_at: number;
}
export interface EmployeeRow {
  id: number;
  name_kanji: string;
  name_family_kanji: string;
  days: DayReport[];
  day1?: WorkInstruction;
  day2?: WorkInstruction;
  day3?: WorkInstruction;
  day4?: WorkInstruction;
  day5?: WorkInstruction;
  day6?: WorkInstruction;
  day7?: WorkInstruction;
  editMode?: boolean;
  isPinned?: boolean;
  canAddWork?: boolean;
  fieldBefore?: boolean;
}
export interface EmployeeInstruction {
  week: number;
  overTimeSetting: OverTime;
  department: Department[];
  employee: EmployeeRow[];
  endMonth: string;
  startMonth: string;
  firstDate?: string;
  lastDate?: string;
  workInstructionSettings: { end_time: number; id: number; start_time: number };
  meta: {
    last_page?: number;
    current_page?: number;
  };
  todayReport?: any;
}
