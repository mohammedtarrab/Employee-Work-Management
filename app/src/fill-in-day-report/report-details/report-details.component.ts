import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup, FormGroupDirective } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayType } from '../../interfaces/overtime/day-type.interface';
import { EntryType } from '../../interfaces/overtime/entry-type.interface';

@Component({
  selector: 'app-report-details',
  templateUrl: './report-details.component.html',
  styleUrls: ['./report-details.component.scss'],
})
/**
 * This is for showing report timeline and entry table and other details.
 */
export class ReportDetailsComponent implements OnInit {
  @Input() formGroupName!: string;
  @Input() entryTypes: EntryType[];
  @Input() dayTypes: DayType[];
  @Input() dayTimeLineConfig;
  @Input() settingOptions;
  form!: UntypedFormGroup;
  timesForm: UntypedFormGroup;
  typesForm: UntypedFormGroup;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.fill-in-day-report';

  constructor(private rootFormGroup: FormGroupDirective) {}

  ngOnInit(): void {
    this.form = this.rootFormGroup.control?.get(this.formGroupName) as UntypedFormGroup;
    this.timesForm = this.rootFormGroup.control?.get('report_time_date') as UntypedFormGroup;
    this.typesForm = this.rootFormGroup.control?.get('report_types') as UntypedFormGroup;
  }
}
