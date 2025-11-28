import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { Subject, map } from 'rxjs';
import * as moment from 'moment';

interface Date {
  year: number;
  month: number;
}
@Injectable({
  providedIn: 'root',
})
export class MonthReportService {
  monthReports = [];
  dayReports = [];
  attendanceStatus: string[] = ['working', 'paid-holiday', 'sub-national-holiday', 'absence', 'sub-holiday'];
  clearData = new Subject<boolean>();
  firstTime: boolean = true;
  attendanceData;
  projects;
  employeeId;
  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}
  /**
   * this method is responsible for checking if datePickerRange exists or is valid and push it to the url as query param
   * @param data - the filter object
   * @param qs - query param array
   */
  checkDatePicker(data, qs) {
    for (let key in data) {
      if (data[key]) {
        if (key == 'fromToDate') {
          if (!data[key].start || !data[key].end) {
            continue;
          } else {
            qs.push(
              `filter[${key}]`,
              `${moment(data[key].start).format('YYYY-MM-DD')},${moment(data[key].end).format('YYYY-MM-DD')}`
            );
          }
        } else if (data[key] instanceof Date) {
          qs.push(`filter[${key}]`, `${moment(data[key]).format('YYYY-MM-DD')}`);
        } else {
          qs.push(`filter[${key}]`, `${data[key]}`);
        }
      }
    }
  }
  getMyMonthReports(filterObj: any) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters('employee-time/annual-report', qs => {
      this.checkDatePicker(filterObj, qs);
      /**
       * This attribute for Changing date in Demo Mode.
       */
      // fromDate?.year
      //   ? qs.push('from_date', `${fromDate.year}-${fromDate.month}-1`)
      //   : IS_DEMO_MODE
      //   ? qs.push('from_date', `${DEMO_YEAR}-${DEMO_MONTH}-1`)
      //   : null;
      // toDate?.year
      //   ? qs.push('to_date', `${toDate.year}-${toDate.month}-1`)
      //   : IS_DEMO_MODE
      //   ? qs.push('to_date', `${DEMO_YEAR + 1}-${DEMO_MONTH - 1}-1`)
      //   : null;
    });
    return this.apiHttpService.get(url);
  }

  /**
   * To get the  Month hours chart data (this enpoint used in month reports"chart tab")
   * @param id This is for know the month report
   * @returns Observable to subscribe
   */
  getTasks(id: number) {
    const url = this.apiEndpointsService.createUrl(`employee-time/month-report/${id}/tasks`);
    return this.apiHttpService.get(url);
  }

  getMonthReportSummary(id: number) {
    const url = this.apiEndpointsService.createUrl(`employee-time/month-report/${id}`);
    return this.apiHttpService.get(url);
  }

  getMonthSummary(id: number) {
    const url = this.apiEndpointsService.createUrl(`employee-time/month-report/${id}/summary`);
    return this.apiHttpService.get(url);
  }

  /**
   * Endpoint for fetch the attendance chart.
   * @param employeeId id of the employee that we'll get his month data chart.
   * @param fromDate From date filter.
   * @param toDate To date filter.
   * @returns new suitable shape of data for show it and fill it in the chart.
   */
  attendanceChart(employeeId, fromDate, toDate) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/annual-report/attendance-chart',
      qs => {
        if (fromDate?.year) qs.push('from_year', `${fromDate.year}`);
        if (fromDate?.month) qs.push('from_month', `${fromDate.month}`);
        if (toDate?.year) qs.push('to_year', `${toDate.year}`);
        if (toDate?.month) qs.push('to_month', `${toDate.month}`);
        if (employeeId) qs.push('employee_id', employeeId);
      }
    );
    return this.apiHttpService.get(url).pipe(
      map(({ attendance }) => {
        const newData = {
          months: [],
          overtime: [],
          absence: [],
        };
        attendance.forEach(({ month, overtime_hours, absence_count }) => {
          newData['months'].push(month);
          newData['overtime'].push(overtime_hours);
          newData['absence'].push(absence_count);
        });
        return newData;
      })
    );
  }

  /**
   * Endpoint for fetch the projects chart.
   * @param employeeId id of the employee that we'll get his month data chart.
   * @param fromDate From date filter.
   * @param toDate To date filter.
   * @returns new suitable shape of data for show it and fill it in the chart.
   */
  projectsChart(employeeId, fromDate, toDate) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters('employee-time/annual-report/project', qs => {
      if (fromDate?.year) qs.push('from_date', `${fromDate.year}-${fromDate.month}-1`);
      if (toDate?.year) qs.push('to_date', `${toDate.year}-${toDate.month}-1`);
      if (employeeId) qs.push('employee_id', employeeId);
    });
    return this.apiHttpService.get(url).pipe(
      map(data => {
        const newData = { projectsHours: [], projectsName: [] };
        data.projects.forEach(element => {
          newData['projectsName'].push(element.name);
          newData['projectsHours'].push(element.hours);
        });
        return { ...data, ...newData };
      })
    );
  }
}
