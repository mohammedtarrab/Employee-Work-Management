import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { availableRoutes } from 'src/app/core/constants/routes';
import { attendanceStatus } from 'src/app/core/constants/attendanceStatus';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { DayReport } from '../interfaces/day-report/day-report.interface';
import { DayReportsService } from '../services/day-reports.service';
import { weekDays } from 'src/app/core/constants/weekDays';
/**
 * This is where to show the day reports related to specific employee.
 */
@Component({
  selector: 'app-day-reports',
  templateUrl: './day-reports.component.html',
  styleUrls: ['./day-reports.component.scss'],
})
export class DayReportsComponent implements OnInit {
  weekDays = weekDays;
  attendanceStatus = attendanceStatus;
  reports: DayReport[] = [];
  actual = [];
  repId: string = '';
  currentMonth: any;
  currentYear: any;
  firstTime: boolean = true;
  dateQuery: CustomDate;
  dateData: { monthEnd: string; monthStart: string };
  translationAccess = availableRoutes.employeeTimeManagement + '.' + availableRoutes.listOfDayReport;
  indexLastDay: number;

  constructor(
    private dayReportsService: DayReportsService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {}

  onYearChange(date: CustomDate) {
    this.currentYear = date.year;
    this.getListOfDayReports();
  }

  onMonthChange(month: number) {
    this.currentMonth = month;
    this.getListOfDayReports();
  }

  /**
   * Call end point to get all day reports when success the day reports will be filled.
   */
  getListOfDayReports() {
    this.actual = [];
    let filterMonth, filterYear;
    if (!this.firstTime) {
      const date = new Date(`${this.currentYear}-${this.currentMonth}`);
      filterYear = date.getFullYear();
      filterMonth = date.getMonth() + 1;
    }
    this.dayReportsService.getMonthDayReports(filterYear, filterMonth).subscribe({
      next: res => {
        const index = res.data.findIndex(obj => {
          return obj.id === res.last_day?.id;
        });
        if (index > -1) this.indexLastDay = index;
        this.reports = res.data;
        let endDate = new Date(res.monthEndDate);
        if (this.firstTime) {
          /**
           * To show the date range uppon day reports.
           */
          this.currentMonth = endDate.getMonth() + 1;
          this.firstTime = false;
          this.currentYear = endDate.getFullYear();
          /** This will catch the date to fill the date dropdown with the initaite value that comes from backend server. */
          this.dateQuery = { year: endDate.getFullYear() };
        }
        this.dateData = { monthEnd: res.monthEndDate, monthStart: res.monthStart };
      },
      complete: () => {
        this.fillListOfDayReports();
      },
      error: () => {
        this.dateData = { monthEnd: null, monthStart: null };
      },
    });
  }

  fillListOfDayReports() {
    this.reports.forEach(rep => {
      const currentDate = new Date(rep.date);
      /**
       * Here we add some attributes:
       * isToday: to know which square is today to color it with primary color.
       * report: This will store the whole report data
       * monthNumber: to know if we're on the current creato month or we're pass it, because if we pass it we should show the month number of that day report in the day reports
       * (e.g. ... 19 - 20 - 21-8 - 22 - 23 - 24...) notice that when the 8th comes we show it as a (21-8) in its day report.
       * outOfMonth: to know if we're outside the month to make the days disabled to click
       */
      this.actual.push({
        ...this.getMonthStatus(currentDate),
        isToday: rep.is_today,
        report: rep,
        monthNumber: this.isNewMonth(currentDate),
        outOfMonth: this.checkInMonth(currentDate),
      });
    });
  }

  getMonthStatus(date: Date) {
    return { dayNumber: date.getDate(), monthNumber: this.isNewMonth(date) };
  }

  isNewMonth(date: Date) {
    let dayInMonth = date.getDate();
    const day = new Date(this.dateData.monthStart).getDate();
    if (dayInMonth === day) return date.getMonth() + 1;
    else return 0;
  }

  isToday(date: Date) {
    const today = new Date();
    if (today.toDateString() === date.toDateString()) {
      return true;
    }
    return false;
  }

  checkInMonth(date: Date): boolean {
    const start = new Date(this.dateData.monthStart);
    const end = new Date(this.dateData.monthEnd);
    if (date < start) {
      return true;
    }
    if (date > end) {
      return true;
    }
    return false;
  }

  /**
   * This will handle the validation on the day report if the employee can Fill his day report or not.
   * @param report we should passs the report data to know if we can access the report or not
   * @returns Nothing
   */
  handleDateClick(report: DayReport): void {
    if (this.checkInMonth(new Date(report.date))) return;
    const date = report.date?.toString()?.split('-');
    this.dayReportsService.canFillDayReport(date, report.id).subscribe({
      next: res => {
        const id = res.data.id;
        if (id === undefined) return;
        /** Filled his day report before */ else if (
          res.data.attendance_status === null ||
          res.data.is_real_save === 0
        ) {
          if (res.data.workInstruction === null) return;
          /**
           * Without no work instruction he can not fill the day report
           */
          this.router.navigate(['fill-in-day-report', id], {
            relativeTo: this.route,
            queryParams: { year: date[0], month: date[1], day: date[2] },
          });
        } else {
          /**
           * Employee will direct to the day report summary.
           */
          this.router.navigate(['day-report-summary', id], { relativeTo: this.route });
        }
      },
      error: error => {
        if (report.attendance_status && report.id) {
          /**
           * Employee will direct to the day report summary when he can not fill his day report when the day report conditions failed (e.g. month report confirmed or approved).
           */
          this.router.navigate(['day-report-summary', report.id], { relativeTo: this.route });
        }
      },
    });
  }
}
