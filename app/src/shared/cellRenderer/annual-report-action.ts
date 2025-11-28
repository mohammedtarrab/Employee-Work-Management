import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { ICellRendererParams, IHeaderParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { WindowService } from 'src/app/shared/services/window.service';
import { MonthReportService } from '../../month-reports/services/month-reports.service';
import { ExportService } from '../../services/export.service';
import { DateTranslatePipe } from 'src/app/shared/pipes/dateTranslate.pipe';
/**
 * Angular component for rendering a custom header cell with export options for sales data in ag-Grid.
 */
@Component({
  template: `
    <div class="header-excel">
      <button mat-icon-button [matMenuTriggerFor]="menu">
        <mat-icon svgIcon="more_icon"></mat-icon>
      </button>
      <mat-menu #menu="matMenu" class="menu">
        <button mat-menu-item (click)="exportAnnualReport()">
          <mat-icon svgIcon="export_excel"></mat-icon>
          <span>{{ accessTranslation + '.export-annual-report' | translate }}</span>
        </button>
      </mat-menu>
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
      }
      .mat-icon-button {
        border: none !important;
      }
      .header-excel {
        width: 100% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-end !important;
      }
      .sort-icon {
        height: 10px !important;
        line-height: 10px !important;
      }
      .header-cell {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
      }
    `,
  ],
})
export class AnuualReportHeadAction implements IHeaderAngularComp {
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.listOfAnnualReport;
  public params: IHeaderParams;
  exportService = inject(ExportService);
  translate = inject(TranslateService);
  private dateTranslate = inject(DateTranslatePipe);

  agInit(params: IHeaderParams<any>): void {
    this.params = params;
  }

  refresh(params: IHeaderParams) {
    return false;
  }

  /**
   * Exports sales data to an Excel file.
   */
  exportAnnualReport() {
    const date = this.params.column.getColDef().headerComponentParams;
    let fromDateTranslate = this.dateTranslate.transform(date.from, this.translate.currentLang, true, false);
    let endDateTranslate = this.dateTranslate.transform(date.to, this.translate.currentLang, true, false);
    this.exportService.exportAnuualReportList().subscribe(res => {
      const fileName = `${this.translate.instant(
        this.accessTranslation + '.title'
      )} : ${fromDateTranslate} ~ ${endDateTranslate}`;
      WindowService.exportExcelFile(res, fileName);
    });
  }
}
