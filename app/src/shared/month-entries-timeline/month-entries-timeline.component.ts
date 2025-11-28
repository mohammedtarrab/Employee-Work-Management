import { Component, OnInit, Input } from '@angular/core';
import { weekDays } from 'src/app/core/constants/weekDays';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WeekReportService } from '../../week-reports/service/week-reports.service';
import { MonthReportService } from '../../month-reports/services/month-reports.service';
@Component({
  selector: 'app-month-entries-timeline',
  templateUrl: './month-entries-timeline.component.html',
  styleUrls: ['./month-entries-timeline.component.scss'],
})
/**
 * To show the entries for each month days for specific employees.
 */
export class MonthEntriesTimelineComponent implements OnInit {
  @Input('id') id: number = 1;
  @Input('fromWeek') fromWeek: boolean = false;
  @Input('rangeDate') rangeDate: { year; month; week };
  public columns = [];
  public rows = [];
  public hours = [];
  public finalArr = [];
  public overtime;
  public weekDays = weekDays;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.day-report-dialog';

  constructor(
    private weekReportService: WeekReportService,
    private monthReportService: MonthReportService
  ) {}

  ngOnInit(): void {
    /**
     * build the hours lines as a grid.
     */
    this.fromWeek ? this.drawWeekHoursChart() : this.drawMonthHoursChart();
    for (let i = 1; i <= 49; i++) {
      this.hours.push(i);
    }
  }

  /**
   * Build the columns of the month hours chart for the whole Month days.
   */
  drawMonthHoursChart() {
    this.monthReportService.getTasks(this.id).subscribe(res => {
      this.finalArr = res.tasks;
      this.overtime = res.overTime.over_time_setting;
      for (let i = this.overtime.day_start; i <= this.overtime.day_end; i++) {
        this.columns.push(i);
      }
    });
  }

  /**
   * Build the columns of the month hours chart for the whole Week days.
   */
  drawWeekHoursChart() {
    this.weekReportService.getTasks(this.id, this.rangeDate).subscribe(({ data }) => {
      this.finalArr = data.tasks;
      this.overtime = data.overTime.over_time_setting;
      for (let i = this.overtime.day_start; i <= this.overtime.day_end; i++) {
        this.columns.push(i);
      }
    });
  }

  /**
   *  Handle rouding of entries values.
   * @param num to show the entry length on the grid.
   * @returns rounded value to show it better.
   */
  round(num: number) {
    return Math.round(num * 2) / 2;
  }
}
