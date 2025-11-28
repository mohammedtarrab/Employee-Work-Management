import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}

  exportWeekReportList(date: any) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters('employee-time/week-report/export', qs => {
      qs.push(`year`, `${date.year}`), qs.push(`month`, `${date.month}`), qs.push(`week`, `${date.week}`);
    });
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }
  exportWeekReportDialog(date: any) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(
      `employee-time/week-report/table/employee/${date.id}/export`,
      qs => {
        qs.push(`year`, `${date.year}`);
        qs.push(`month`, `${date.month}`);
        qs.push(`week`, `${date.week}`);
      }
    );
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }
  exportMonthReportNotApprovedList(date?: any): any {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/month-report-not-approved/export',
      qs => {
        qs.push(`year`, `${date.year}`);
        qs.push(`month`, `${date.month}`);
      }
    );
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }
  exportMonthReportApprovedList(date?: any): any {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/month-report-approved/export',
      qs => {
        qs.push(`year`, `${date.year}`);
        qs.push(`month`, `${date.month}`);
      }
    );
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }

  exportAnuualReportList() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['annual-report', 'export']);
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }
  exportMonthReportDialog(id?: any) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['month-report', 'export', id]);
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }
}
