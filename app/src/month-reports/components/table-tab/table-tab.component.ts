import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ColDef } from 'ag-grid-community';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { availableRoutes } from 'src/app/core/constants/routes';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { DateTranslateCell } from 'src/app/shared/components/ag-grid/cellRenderer/date-translate-cell';
import { MonthReport } from '../../../interfaces/month-report/month-report.interface';
import { TotalsMonthReport } from '../../../interfaces/month-report/totals-month-report.interface';
import { MonthReportService } from '../../services/month-reports.service';
import { OverPeriodMonthCell } from '../../../shared/cellRenderer/overPeriod.component';
import { StatusMonthCell } from '../../../shared/cellRenderer/status.component';
import { MonthDialogComponent } from '../../../summary-month-report/summary-month-report.component';
import { Subscription } from 'rxjs';
import { AnuualReportHeadAction } from '../../../shared/cellRenderer/annual-report-action';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { permissions } from 'src/app/core/constants/permissions';

@Component({
  selector: 'm4-table-tab',
  templateUrl: './table-tab.component.html',
  styleUrls: ['./table-tab.component.scss'],
})
/**
 * This is for showing the table tab that contains the employees month reports for spific date (by default for the current year).
 */
export class TableTabComponent extends AgGridComponent implements OnInit, OnChanges, OnDestroy {
  @Input() dateRange;
  @Input() firstTime;
  @Input() employeeId;
  @Output() date = new EventEmitter<{ from: string; to: string }>();
  @Output() employee = new EventEmitter<any>();
  public columnDefs: ColDef[];
  public monthReports: MonthReport[];
  public totals: TotalsMonthReport;
  public currentYear: CustomDate;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.monthReports;
  public attendanceTypes;
  public monthSymbol: string;
  public requestedBefore = 0;
  public sub: Subscription;
  dates: any;
  public listOfInput: {};

  // public listOfInputs = {
  //   nameEmployee: {
  //     name: 'employee-name',
  //     type: 'searchable-dropdown',
  //     control: 'employee_id',
  //     apiEndpoint: 'employee',
  //     label: 'employee-name',
  //     placeholder: 'search-for-employee',
  //     showProperties: ['nameFamilyKanji', 'nameKanji'],
  //   },
  //   datePickerRange: { name: 'from-to-date', type: 'date_picker_range', control: 'fromToDate' },
  // };

  override ngOnDestroy(): void {
    super.ngOnDestroy();
    this.sub?.unsubscribe();
  }

  /**
   * Here we catch the inputs changes that comes from the parent component [app-month-report] to the needed Endpoint to request.
   */
  ngOnChanges(changes: SimpleChanges) {
    if (
      changes['employeeId']?.currentValue ||
      changes['dateRange']?.currentValue?.from?.year ||
      changes['dateRange']?.currentValue?.to?.year
    ) {
      this.monthReportsService.employeeId = changes['employeeId']?.currentValue;
      ++this.requestedBefore;
      if (this.requestedBefore > 1) this.getReports();
    } else if (!changes['employeeId']?.currentValue && this.monthReportsService.employeeId) {
      this.getReports(this.monthReportsService.employeeId);
    }
  }

  constructor(
    private monthReportsService: MonthReportService,
    private dialogService: DialogService,
    public translateChild: TranslateService,
    private auth: AuthenticationService
  ) {
    translateChild.onLangChange.subscribe((lang: string) => {
      this.gridOptions?.api?.redrawRows();
    });
    super(translateChild);
    this.gridOptions = {
      defaultColDef: {
        ...this.defaultOption,
        ...this.defaultGridOptions,
        headerValueGetter: this.localizeHeader.bind(this),
      },
      context: { translate: this.accessTranslation, componentParent: this },
      columnDefs: this.columnDefs,
      rowSelection: 'single',
      /**
       * Handle row click to open the employee month report.
       */
      onRowClicked: e => {
        const rows = this.gridOptions.api.getSelectedRows();
        if (rows.length > 0) {
          this.dialogService
            .openDialog(
              MonthDialogComponent,
              {
                size: 'xl',
                panelClass: 'custom-dialog-container',
                backdropClass: 'backdropBackground',
                /**
                 * fromAnnual to know from any page the dialog of month reports open comes.
                 */
                data: { showFooter: false, id: rows[0].id, api: this.gridOptions.api, fromAnnual: true },
              },
              this.gridOptions.api
            )
            .subscribe(res => {
              if (res > 0) this.getReports(this.monthReportsService.employeeId);
            });
        }
      },
    };
    this.buildlistOfInput();
  }

  /**
   * handle building columns in Month reports table.
   * @param attendanceTypes
   *  this rows must be viewed as a dynamic columns in ag grid so we should
   *  build the static columns then loop on dynamic toi build.
   */
  buildColumn(attendanceTypes: any[]) {
    this.columnDefs = [
      {
        headerName: 'month',
        field: 'date',
        cellRenderer: DateTranslateCell,
        cellRendererParams: { withoutDay: true, isPinned: true },
      },
      {
        headerName: 'holidays',
        field: 'holiday_count',
      },
      {
        headerName: 'working-days',
        field: 'working_count',
      },
      {
        field: 'action',
        headerComponentParams: this.dates,
        headerComponent: AnuualReportHeadAction,
        width: 60,
        pinned: 'right',
      },
    ];
    attendanceTypes.forEach(attendance => {
      this.columnDefs.push({
        headerName: attendance.name,
        field: `attendance_types.${attendance.id}`,
        headerComponentParams: {
          skipTrans: true,
        },
        cellRenderer: params => {
          return `<div>${params.value >= 0 ? params.value : '0'}</div>`;
        },
      });
    });
    this.columnDefs.push(
      ...([
        {
          headerName: 'business-trip-near',
          field: 'near_prefecture_trip_count',
        },
        {
          headerName: 'business-trip-same',
          field: 'same_prefecture_trip_count',
        },
        {
          headerName: 'business-trip-far',
          field: 'far_prefecture_trip_count',
        },
        {
          field: 'night_shift_allowance',
          headerName: 'night-shift',
        },
        {
          headerName: 'come-directly',
          field: 'come_directly_count',
        },
        {
          headerName: 'leave-directly',
          field: 'leave_directly_count',
        },
        {
          headerName: 'meetings-count',
          field: 'private_meetings',
        },
        {
          headerName: 'special-work-count',
          field: 'special_tasks',
        },
        {
          headerName: 'total-break-time',
          field: 'total_break_sum',
        },
        {
          headerName: 'total-working-time',
          field: 'total_working_sum',
        },
        {
          headerName: 'late-come',
          field: 'late_come',
        },
        {
          headerName: 'early-leave',
          field: 'early_leave',
        },
        {
          headerName: 'day-overtime',
          field: 'day_over_time',
        },
        {
          headerName: 'night-overtime',
          field: 'night_over_time',
        },
        {
          headerName: 'total-overtime',
          field: 'total_over_time',
          cellRenderer: OverPeriodMonthCell,
        },
        {
          headerName: 'status',
          field: 'status',
          cellRenderer: StatusMonthCell,
          width: 150,
        },
      ] as ColDef[])
    );

    this.gridOptions.api.setColumnDefs(this.columnDefs);
  }
  buildlistOfInput() {
    if (
      this.auth.checkPermission(permissions.m4_approve_month_report) &&
      this.auth.checkPermission(permissions.m4_confirm_month_report)
    ) {
      this.listOfInput = {
        nameEmployee: {
          name: 'employee-name',
          type: 'searchable-dropdown',
          control: 'employee_id',
          apiEndpoint: 'employee',
          label: 'employee-name',
          placeholder: 'search-for-employee',
          showProperties: ['nameFamilyKanji', 'nameKanji'],
        },
        datePickerRange: { name: 'from-to-date', type: 'date_picker_range', control: 'fromToDate' },
      };
    } else {
      this.listOfInput = {
        datePickerRange: { name: 'from-to-date', type: 'date_picker_range', control: 'fromToDate' },
      };
    }
  }
  gridReady(e) {
    this.getReports();
  }

  updateFilter(e) {
    this.catchFilterData(e?.formValue);
    this.getReports();
  }

  /**
   * Request endpoint to get the month reports with a spicific date (from-to) and employee (id).
   * @param id represent the id for the employee to know which month reports I need to request for.
   */
  getReports(id?: number) {
    this.monthReportsService.getMyMonthReports(this.paginationConfig?.filter).subscribe({
      next: res => {
        this.dates = res.date;
        this.attendanceTypes = res.attendanceTypes;
        this.buildColumn(res.attendanceTypes);
        this.monthReports = res.monthReport;
        this.date.emit(res.date);
        this.employee.emit(res.employee);
        this.monthReportsService.employeeId = res.employee.id;
        this.totals = res.total;
        let dynamic = { attendance_types: {} };
        this.attendanceTypes?.forEach(attendance => {
          dynamic['attendance_types'][attendance.id] = attendance.total;
        });
        /**
         * To aviod the issue with wating the data until it comes we used setTimeout to build the columns more safety in ag-grid.
         */
        setTimeout(() => {
          this.gridOptions.api.setRowData(res?.monthReport);
          this.gridOptions.api.setPinnedBottomRowData([{ ...this.totals, ...dynamic }]);
        }, 0);
        this.gridOptions.api?.refreshHeader();
        if (!this.currentYear) this.currentYear = { year: +res.monthEndDate?.split('-')[0] };
        if (this.dateRange?.from || this.dateRange?.to) {
          this.dateRange.from = {
            year: +res.date.from.split('-')[0],
            month: +res.date.from.split('-')[1],
          };
          this.dateRange.to = {
            year: +res.date.to.split('-')[0],
            month: +res.date.to.split('-')[1],
          };
        }
      },
      error: error => {
        this.gridOptions.api.setRowData([]);
        this.gridOptions.api.setPinnedBottomRowData([]);
      },
    });
  }
}
