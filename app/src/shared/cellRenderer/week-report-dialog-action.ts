import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { ICellRendererParams, IHeaderParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WindowService } from 'src/app/shared/services/window.service';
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
        <button mat-menu-item (click)="exportWeekReportDialog()">
          <mat-icon svgIcon="export_excel"></mat-icon>
          <span>{{ accessTranslation + '.export-week-report' | translate }}</span>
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
export class WeekReportDialogAction implements IHeaderAngularComp {
  public componentParent: any;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.weekReports;
  public params: IHeaderParams;
  public cell?: ICellRendererParams;
  rowData = [];
  private dateTranslate = inject(DateTranslatePipe);
  constructor(
    private translate: TranslateService,
    public ExportService: ExportService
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
  exportWeekReportDialog() {
    let date = this.params.column.getColDef().headerComponentParams;
    date.id = this.componentParent.data.id;
    console.log(date);
    let start = this.dateTranslate.transform(date.date.date.start, this.translate.currentLang, false, false);
    console.log(start);
    let end = this.dateTranslate.transform(date.date.date.end, this.translate.currentLang, false, false);
    this.ExportService.exportWeekReportDialog(date).subscribe(res => {
      const fileName = `${this.translate.instant(this.accessTranslation + '.title')}:${start} ~ ${end}`;
      console.log(fileName);
      WindowService.exportExcelFile(res, fileName);
    });
  }
}
