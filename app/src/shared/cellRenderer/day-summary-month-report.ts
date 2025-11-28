import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';

@Component({
  template: `
    <div *ngIf="!params.node.rowPinned" [ngClass]="{ noDayReport: checkIfDayReport() }">
      {{ params?.data?.day + (transChild.currentLang === 'jp' ? '⽇' : '') }}
    </div>
    <div *ngIf="params.node.rowPinned">
      {{ accessTranslation + '.total' | translate }}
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
export class DaySummaryMonthReport implements ICellRendererAngularComp {
  public params: ICellRendererParams;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.day-report-dialog';
  public transChild = inject(TranslateService);

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  refresh(params: ICellRendererParams<any>) {
    return false;
  }

  checkIfDayReport() {
    if (
      this.params.data.id &&
      (this.params?.data?.attendance_status === null || undefined) &&
      !this.params.node.rowPinned &&
      this.params.data?.is_active
    )
      return true;
    else return false;
  }
}
