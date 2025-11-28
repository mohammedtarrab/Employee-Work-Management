import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { Observable, Subject } from 'rxjs';
import { MultiFilter } from '../interfaces/month-report/multi-filter.interface';
import { QueryStringParameters } from 'src/app/core/api/query-string-parameters';
@Injectable({
  providedIn: 'root',
})
/**
 * This service is responsible for providing the endpoints for signature the employee's month report (Confirm/Approve).
 */
export class SignatureService {
  updateMonthReportStatus$ = new Subject<boolean>();

  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}
  /**
   * Get all month report (approved / not approved yet)
   * @param query The choosen filter by the employee.
   * @param isApprovedPage to know the month report you want to fetch (if isApprovedPage = true then that means fetch approved month)
   * @returns Observable to subscribe.
   */
  getMonthReports(query: MultiFilter, isApprovedPage?: number): Observable<any> {
    let num = 0;
    const action = !isApprovedPage ? 'employee-time/month-report-not-approved' : 'employee-time/month-report-approved';
    const url = this.apiEndpointsService.createUrlWithQueryParameters(action, (qs: QueryStringParameters) => {
      for (let key in query.formValue) {
        if (query.formValue[key] || query.formValue[key] === false) {
          qs.push(`filter[${key}]`, `${query.formValue[key]}`);
          num++;
        }
      }
      qs.push('page', query.current_page);
      if (query.date.year) qs.push('year', query.date.year);
      if (query.date.month) qs.push('month', query.date.month);
      /**
       * This commented attibutes for Demo mode.
       */
      // query.date.year ? qs.push('year', query.date.year) : IS_DEMO_MODE ? qs.push('year', DEMO_YEAR) : null;
      // query.date.month ? qs.push('month', query.date.month) : IS_DEMO_MODE ? qs.push('month', DEMO_MONTH) : null;
    });

    return this.apiHttpService.get(url);
  }

  /**
   * Approve the month report
   * @param monthId month id you want to Approve
   * @returns Observable to subscribe.
   */
  approveMonthReport(monthId: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'month-report',
      monthId,
      'signature',
      'approve',
    ]);
    return this.apiHttpService.post(url, {});
  }

  /**
   * Confirm the month report
   * @param monthId month id you want to Confirm
   * @returns Observable to subscribe.
   */
  confirmMonthReport(monthId: number, index: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'month-report',
      monthId,
      'signature',
      'confirm',
    ]);
    return this.apiHttpService.post(url, { index });
  }
  /**
   * Cancel the Confirm for the month report
   * @param monthId month id you want to Cancel its Confirm
   * @returns Observable to subscribe.
   */
  unConfirmMonthReport(month_id: number, status_id: number, index: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'month-report',
      month_id,
      'signature',
      status_id,
      'un-confirm',
    ]);
    return this.apiHttpService.delete(url, { index });
  }

  /**
   * Justify the late come that happened in day reports arrival times (we use it in month reports when the Supervisor want to Jusfity).
   * @param dayReportId Day report id you want to justify its late come value.
   * @returns Observable to subscribe.
   */
  justifyLateCome(dayReportId: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      dayReportId,
      'justify',
      'late',
    ]);
    return this.apiHttpService.post(
      url,
      {},
      {
        headers: { skip: 'true' },
      }
    );
  }

  /**
   * Justify the Early leave that happened in day reports departure times (we use it in month reports when the Supervisor want to Jusfity).
   * @param dayReportId Day report id you want to justify its Early leave value.
   * @returns Observable to subscribe.
   */
  justifyEarlyLeave(dayReportId: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      dayReportId,
      'justify',
      'early',
    ]);
    return this.apiHttpService.post(
      url,
      {},
      {
        headers: { skip: 'true' },
      }
    );
  }
}
