import { Injectable } from '@angular/core';
import { UntypedFormArray } from '@angular/forms';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';

@Injectable({
  providedIn: 'root',
})
export class DayReportsService {
  reportEntries!: UntypedFormArray;

  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}

  /**
   * Get the month report for the employees.
   * @param year Year to know wich report to get.
   * @param month Month to know wich report to get.
   * @returns Observable to subscribe on the Endpoint.
   */
  getMonthDayReports(year: string, month: string) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters('employee-time/calender', qs => {
      if (month) qs.push('month', month);
      if (year) qs.push('year', year);
    });
    return this.apiHttpService.get(url);
  }

  /**
   * Endpoint that checks if the employee can fill the chosen day report.
   * @param year Year to know wich report to get.
   * @param month Month to know wich report to get.
   * @returns Observable to subscribe on the Endpoint.
   */
  canFillDayReport(date: string[], id: number | null, withResponse = false):any {
    const url = this.apiEndpointsService.createUrlWithQueryParameters('employee-time/day-report', qs => {
      if (date.length > 0) {
        if (date[0]) qs.push('year', date[0]);
        if (date[1]) qs.push('month', date[1]);
        if (date[2]) qs.push('day', date[2]);
        qs.push('withResponse', withResponse);
      }
      id ? qs.push('id', id) : '';
    });
    return this.apiHttpService.get(url);
  }
}
