import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { QueryStringParameters } from 'src/app/core/api/query-string-parameters';
@Injectable({
  providedIn: 'root',
})
export class WeekReportService {
  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}

  getWeekReports(page: number, filterObj?: any) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/week-report',
      (qs: QueryStringParameters) => {
        for (let key in filterObj.filter) {
          if (filterObj.filter[key]) {
            qs.push(`filter[${key}]`, `${filterObj.filter[key]}`);
          }
        }
        if (filterObj.year) qs.push('year', filterObj.year);
        if (filterObj.month) qs.push('month', filterObj.month);
        if (filterObj.week) qs.push('week', filterObj.week);
        /** Those for demo mode you can choose the date you want and revse that on the whole project.
         * You can fond IS_DEMO_MODE in 'src/app/shared/constants/demo-date.constant';
         */
        // filterObj.year ? qs.push('year', filterObj.year) : IS_DEMO_MODE ? qs.push('year', DEMO_YEAR) : null;
        // filterObj.month ? qs.push('month', filterObj.month) : IS_DEMO_MODE ? qs.push('month', DEMO_MONTH) : null;
        // filterObj.week ? qs.push('week', filterObj.week) : IS_DEMO_MODE ? qs.push('week', DEMO_WEEK) : null;
        qs.push('page', page);
      }
    );
    return this.apiHttpService.get(url);
  }

  /**
   * Retrieves the week report table data for a specific employee.
   * @param {number} id - The ID of the employee.
   * @param {object} dateConfig - The date configuration containing year, month, and week information.
   * @returns {Observable<Object>} An observable of the API response.
   */
  getWeekReportTable(id: number, dateConfig: { year: string; month: string; week: number }) {
    const url = this.apiEndpointsService.createUrl(
      `employee-time/week-report/table/employee/${id}?year=${dateConfig.year}&month=${dateConfig.month}&week=${dateConfig.week}`
    );
    return this.apiHttpService.get(url);
  }

  /**
   * Retrieves the tasks(Entries) data for a specific employee based on week report chart.
   * @param {number} id - The ID of the employee.
   * @param {object} datePagination - The date configuration containing year, month, and week information.
   * @returns {Observable<Object>} An observable of the API response.
   */
  getTasks(id: number, datePagination: { year: string; month: string; week: number }) {
    const url = this.apiEndpointsService.createUrl(
      `employee-time/week-report/chart/employee/${id}?year=${datePagination.year}&month=${datePagination.month}&week=${datePagination.week}`
    );
    return this.apiHttpService.get(url);
  }

  /**
   * Retrieves the week summary data for a specific employee.
   * @param {number} id - The ID of the employee.
   * @param {object} rangeDate - The date configuration containing year, month, and week information.
   * @returns {Observable<Object>} An observable of the API response.
   */
  getWeekSummary(id: number, rangeDate: { year: string; month: string; week: number }) {
    const url = this.apiEndpointsService.createUrl(
      `employee-time/week-report/summary/employee/${id}?year=${rangeDate.year}&month=${rangeDate.month}&week=${rangeDate.week}`
    );
    return this.apiHttpService.get(url);
  }
}
