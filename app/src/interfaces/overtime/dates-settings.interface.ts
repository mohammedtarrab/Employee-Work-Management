export interface DatesSetting {
  id: number;
  month_end_day: number;
  slot_time: number;
  pay_day: number;
  year_end_month: number;
  work_step: number;
  day_start: number;
  day_end: number;
  time_step: number;
  attendance_step?: number;
  yearPassed?: boolean;
  start_work_instruction: number;
  end_work_instruction: number;
}
