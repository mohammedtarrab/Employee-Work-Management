import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';

export interface MultiFilter {
  date: CustomDate;
  formValue: any;
  current_page?: number;
  last_page?: number;
  reset?: boolean;
}
