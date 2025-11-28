import { AttendanceType } from './attendance-types.interface';
import { Break } from './break.interface';
import { DatesSetting } from './dates-settings.interface';
import { DayType } from './day-type.interface';
import { EntryType } from './entry-type.interface';
import { Project } from './project.interface';
import { WorkInstructionSettings } from './work-instructions-settings.interface';
import { WorkTime } from './work-time-type.interface';

export interface OverTime {
  over_time_setting: DatesSetting;
  work_time_types: WorkTime[];
  entry_types: EntryType[];
  breaks: Break[];
  day_types: DayType[];
  projects: Project[];
  attendance_types: AttendanceType[];
  work_instruction_settings: WorkInstructionSettings;
}
