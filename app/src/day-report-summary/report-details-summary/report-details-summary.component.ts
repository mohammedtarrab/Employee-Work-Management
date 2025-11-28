import { Component, Input, OnInit } from '@angular/core';
import { attendanceStatus } from 'src/app/core/constants/attendanceStatus';
import { availableRoutes } from 'src/app/core/constants/routes';

@Component({
  selector: 'm4-report-details-summary',
  templateUrl: './report-details-summary.component.html',
  styleUrls: ['./report-details-summary.component.scss'],
})
/**
 * This for showing the timline and entries table in day report summary only in show mode.
 */
export class ReportDetailsSummaryComponent implements OnInit {
  @Input() dayReport;
  public reportTypes: reportTypes;
  attendanceStatus = attendanceStatus;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;
  constructor() {}

  ngOnInit(): void {
    this.reportTypes = this.dayReport.report_types;
  }

  /**
   * @returns boolean to determine if no values then show dash "-"
   */
  checkIfHaveTrips(): boolean {
    if (
      this.reportTypes.same_prefecture_trip ||
      this.reportTypes.near_prefecture_trip ||
      this.reportTypes.far_prefecture_trip
    )
      return true;
    return false;
  }
  checkIfHaveValues(): boolean {
    if (this.reportTypes.leave_directly || this.reportTypes.come_directly) return true;

    return false;
  }
}
export interface reportTypes {
  attendance_status: number;
  come_directly: number;
  day_type_id: number;
  far_prefecture_trip: number;
  leave_directly: number;
  near_prefecture_trip: number;
  same_prefecture_trip: number;
  private_meetings: number;
  special_tasks: number;
  night_shift_allowance:number;
}
