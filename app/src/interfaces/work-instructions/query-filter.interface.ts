export interface WorkQueryFilter {
  year?: number | string;
  month?: number | string;
  week?: number;
  department_id?: number | string;
  day: string;
  page?: number | string;
  filter?: any;
  reset: boolean;
  resetPage?: boolean;
}
