import { WeekData } from './week-data.interface';

export interface WeekReport {
  start: string;
  end: string;
  dataOfWeek: WeekData;
  id: number;
  month: number;
  holiday_count: number;
  working_count:number;
  same_prefecture_trip_count: number;
  far_prefecture_trip_count: number;
  near_prefecture_trip_count: number;
  leave_directly_count: number;
  total_working_sum: string;
  total_break_sum: string;
  day_over_time: string;
  night_over_time: string;
  total_over_time: number;
  late_early_leave: string;
  paid_holiday_count: number;
  private_meetings: number;
  special_tasks: number;
  paid_holiday_time: string;
}
