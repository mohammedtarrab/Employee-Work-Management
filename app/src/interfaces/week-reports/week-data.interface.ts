export interface WeekData {
  id: number;
  overtime_setting_id: number;
  employee_id: number;
  contract_id: number;
  date: string;
  created_at: string;
  updated_at: string;
  holiday_count: number;
  working_count: number;
  near_prefecture_trip_count: number;
  far_prefecture_trip_count: number;
  same_prefecture_trip_count: number;
  leave_directly_count: number;
  come_directly_count: number;
  paid_holiday_count: number;
  total_working_sum: number;
  total_break_sum: number;
  paid_holiday_time: number;
  day_over_time: string;
  night_over_time: string;
  total_over_time: string;
  late_early_leave: number;
  early_leave: number;
  late_come: number;
}
