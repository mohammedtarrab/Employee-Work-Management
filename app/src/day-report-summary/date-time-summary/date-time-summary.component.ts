import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * This is where to show edited arrival & departure times values.
 */
@Component({
  selector: 'm4-date-time-summary',
  templateUrl: './date-time-summary.component.html',
  styleUrls: ['./date-time-summary.component.scss'],
})
export class DateTimeSummaryComponent implements OnInit {
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;
  @Input() dayReport;
  @Input() fullData;
  timeDate: timeDate;
  constructor(public translate: TranslateService) {}

  ngOnInit(): void {
    this.timeDate = this.dayReport.report_time_date;
  }
}
export interface timeDate {
  actual_arrival: number;
  actual_departure: number;
  edit_arrival: number;
  edit_departure: number;
}
