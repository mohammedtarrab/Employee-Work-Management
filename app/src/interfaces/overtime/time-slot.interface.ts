export interface TimeSlot {
  // work_time_type_id: In Case Of Overtime Setting Day Types
  work_time_type_id?: number;
  // entry_type_id: In Case Of Fill in Day Report
  entry_type_id?: number;
  model_id?: number;
  model_object?: any;
  project_type: 0 | 1;
  model: 'break' | 'project';
  id?: number;
  starts_at: number;
  ends_at: number;
  color?: string;
  title?: string;
  description?: string;
  name_id?: string;
  name?: string;
  extra_percentage?: number;
  work_type?: number;
}
