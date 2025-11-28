import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';

/**
 * Angular component for rendering a custom header cell with export options for sales data in ag-Grid.
 */
@Component({
  template: `
    <div [ngClass]="{ noDayReport: checkIfDayReport() }">
      {{ params.data.week_day ? transChild.instant('week.' + weekDay[(params.data.week_day.index + 6) % 7]) : '' }}
    </div>
  `,
  styles: [
    `
      .noDayReport {
        color: red;
        font-weight: 900;
      }
    `,
  ],
})
export class WeekDaySummaryMonthReport implements ICellRendererAngularComp {
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.listOfAnnualReport;
  public params: ICellRendererParams;
  public transChild = inject(TranslateService);
  public weekDay: string[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  agInit(params: ICellRendererParams): void {
    this.params = params;
  }
  refresh(params: ICellRendererParams<any>) {
    return false;
  }
  checkIfDayReport() {
    if (
      this.params?.data.id &&
      (this.params?.data?.attendance_status === null || undefined) &&
      !this.params.node.rowPinned &&
      this.params.data?.is_active
    )
      return true;
    else return false;
  }
}
