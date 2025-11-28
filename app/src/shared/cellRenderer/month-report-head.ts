import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { IHeaderParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WindowService } from 'src/app/shared/services/window.service';
import { ExportService } from '../../services/export.service';
/**
 * month report dialog.
 */
@Component({
  template: `
    <div class="header-excel">
      <button mat-icon-button [matMenuTriggerFor]="menu">
        <mat-icon svgIcon="more_icon"></mat-icon>
      </button>
      <mat-menu #menu="matMenu" class="menu">
        <button mat-menu-item (click)="exportMonthReport()">
          <mat-icon svgIcon="export_excel"></mat-icon>
          <span>{{ accessTranslation + '.export-month-report' | translate }}</span>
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
      .header-excel {
        .mat-icon-button {
          border: none !important ;
        }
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
export class MonthReportHeadAction implements IHeaderAngularComp {
  public componentParent;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.listOfMonthReport;
  public params: IHeaderParams;
  rowData = [];

  constructor(
    private translate: TranslateService,
    private ExportService: ExportService
  ) {}

  agInit(params: IHeaderParams<any>): void {
    this.params = params;
    this.componentParent = this.params.context.componentParent;
  }

  refresh(params: IHeaderParams) {
    return false;
  }

  /**
   * Exports sales data to an Excel file.
   */
  exportMonthReport() {
    const id = this.params.column.getColDef().headerComponentParams;
    const parent = this.componentParent.employeeData;
    const name: string = `${parent.name_family_kanji} ${parent.name_kanji}`;
    const monthReport = this.accessTranslation + '.title';
    let data = { employeeName: name, year: parent.date.year, month: parent.date.month, monthReport: monthReport };
    this.ExportService.exportMonthReportDialog(id).subscribe(res => {
      const fileName = `${data.employeeName}_${this.translate.instant(`${data.monthReport}`)}_${data.year}_${
        data.month
      }`;
      WindowService.exportExcelFile(res, fileName);
    });
  }
}
