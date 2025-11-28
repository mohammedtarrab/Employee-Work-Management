import { Component, inject } from '@angular/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { IHeaderParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WindowService } from 'src/app/shared/services/window.service';
import { ExportService } from '../../services/export.service';
import { TranslateService } from '@ngx-translate/core';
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
        <button mat-menu-item (click)="exportNotApproved()">
          <mat-icon svgIcon="export_excel"></mat-icon>
          <span>{{ accessTranslation + '.export-not-approved-report' | translate }}</span>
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
          border: none !important;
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
export class NotApprovedReportsHeadAction implements IHeaderAngularComp {
  public componentParent;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.notApprovedReports;
  public params: IHeaderParams;
  exportService = inject(ExportService);
  translate = inject(TranslateService);
  private dateTranslate = inject(DateTranslatePipe);

  agInit(params: IHeaderParams<any>): void {
    this.params = params;
    this.componentParent = this.params.context.componentParent;
  }

  refresh(params: IHeaderParams<any>) {
    this.params = params;
    return true;
  }

  /**
   * Exports sales data to an Excel file.
   */
  exportNotApproved() {
    const date = this.params.column.getColDef().headerComponentParams;
    let dateFileName = this.dateTranslate.transform(date, this.translate.currentLang, false, true);
    this.exportService.exportMonthReportNotApprovedList(date).subscribe(res => {
      const fileName = `${this.translate.instant(this.accessTranslation + '.title')} _ ${dateFileName}`;
      WindowService.exportExcelFile(res, fileName);
    });
  }
}
