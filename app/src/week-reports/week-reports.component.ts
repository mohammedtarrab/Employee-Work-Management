import { Component, ViewChild, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ColDef } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { WeekReportService } from './service/week-reports.service';
import { WeekDialogComponent } from '../shared/week-dialog/week-dialog.component';
import { MultiFilter } from '../interfaces/month-report/multi-filter.interface';
import { WeekReportAction } from '../shared/cellRenderer/week-report-action';
@Component({
  selector: 'app-week-reports',
  templateUrl: './week-reports.component.html',
  styleUrls: ['./week-reports.component.scss'],
})
/**
 * This is for showing the week report list.
 */
export class WeekReportsComponent extends AgGridComponent implements OnInit {
  public columnDefs: ColDef[];
  DateUrl: {};
  id_Week: any;
  public listOfInputs = {
    employee_name: { name: 'employee-name', type: 'input', control: 'employee_name' },
    department_id: {
      name: 'department',
      type: 'selector',
      control: 'department_id',
      multiple: true,
      withId: true,
      callApiFunction: () => this.getDepartments(),
    },
  };
  /**
   * This to show the date in top of week report list and Week dialog.
   */
  showDate = { year: null, month: null, week: null };
  dateInfo = { start: '', end: '' };
  overTimeSetting;
  public currentQuery: MultiFilter = {
    date: { year: null, month: null, week: null },
    formValue: null,
    current_page: 1,
    last_page: 1,
    reset: true,
  };
  dateStart = '';
  dateEnd = '';
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.weekReports;
  @ViewChild('drawer') drawer;
  constructor(
    private dialogService: DialogService,
    public translateChild: TranslateService,
    private weekReportService: WeekReportService
  ) {
    super(translateChild);
    this.columnDefs = [];
    this.gridOptions = {
      defaultColDef: {
        ...this.defaultOption,
        headerValueGetter: this.localizeHeader.bind(this),
      },
      ...this.defaultGridOptions,
      columnDefs: this.columnDefs,
      context: { translate: this.accessTranslation, componentParent: this },
      rowSelection: 'single',
      onRowClicked: () => {
        let rows = this.gridOptions.api.getSelectedRows();
        if (rows.length === 0) return;
        this.dialogService
          .openDialog(
            WeekDialogComponent,
            {
              size: 'xl',
              panelClass: 'custom-dialog-container',
              backdropClass: 'backdropBackground',
              data: {
                showFooter: false,
                id: rows[0].id,
                api: this.gridOptions.api,
                dateStart: this.dateStart,
                paginationConfig: { ...this.paginationConfig, ...this.dateInfo },
                dateEnd: this.dateEnd,
                id_Week: this.id_Week,
                dateUrl:this.DateUrl
              },
            },
            this.gridOptions.api
          )
          .subscribe(res => {
            if (res === 'delete') {
              this.gridOptions?.api?.applyTransaction({ remove: [{ id: rows[0].id }] });
            }
          });
      },
    };
  }

  updateDate(e) {
    this.catchDateParams(e);
    this.initAgGrid();
  }

  updatePage(e) {
    this.catchPagination(e);
    this.initAgGrid();
  }

  updateFilter(e) {
    this.catchFilterData(e?.formValue);
    this.initAgGrid();
  }

  /**
   * @param attendanceTypes the function will recive the dynamic columns form the backend Endoint then set it to the columnDefs in ag grid table.
   */
  buildColumn(attendanceTypes: any[]) {
    this.columnDefs = this.attendanceColumns(attendanceTypes);
    this.columnDefs.push({
      field: 'action',
      headerComponentParams: this.DateUrl,
      headerComponent: WeekReportAction,
      width: 60,
      pinned: 'right',
    });
    this.gridOptions.api.setColumnDefs(this.columnDefs);
  }

  initAgGrid() {
    this.weekReportService.getWeekReports(this.paginationConfig?.current_page, this.paginationConfig).subscribe({
      next: ({ data, meta }) => {
        this.id_Week = data?.employees?.week?.id;
        const dateUrl = new Date(data.to);
        this.DateUrl = {
          date: { start: data.start, end: data.end },
          year: dateUrl.getFullYear(),
          month: dateUrl.getMonth() + 1,
          week: data.week,
        };
        this.buildColumn(data.attendanceTypes);
        this.overTimeSetting = data.overTimeSetting.over_time_setting;
        this.dateStart = data.from;
        this.dateEnd = data.to;
        this.gridOptions?.api.setRowData(data.employees);
        this.gridOptions.api?.refreshHeader();
        this.dateInfo = { start: data.end, end: data.start };
        if (!this.showDate.year) {
          /** get the current values to pass it to the app-datePicker component in HTML */
          const date = new Date(data.to);
          this.showDate = { year: date.getFullYear(), month: date.getMonth() + 1, week: data.week };
          this.paginationConfig = { ...this.paginationConfig, ...this.showDate };
        }
        this.paginationConfig = { ...this.paginationConfig, last_page: meta.last_page };
      },
      error: () => {
        this.gridOptions.api.setRowData([]);
      },
    });
  }

  openFilter(): void {
    this.drawer.toggle();
  }
}
