import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ColDef, GridReadyEvent, ICellRendererParams } from 'ag-grid-community';
import { permissions } from 'src/app/core/constants/permissions';
import { availableRoutes } from 'src/app/core/constants/routes';
import { weekDaysLetter, weekDays } from 'src/app/core/constants/weekDays';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { MonthDialogComponent } from '../../summary-month-report/summary-month-report.component';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { WeekReportService } from '../../week-reports/service/week-reports.service';
import { WeekReportDialogAction } from '../cellRenderer/week-report-dialog-action';
import { ActualDepartureTime } from '../cellRenderer/actual-departure-time';
import { DaySummaryMonthReport } from '../cellRenderer/day-summary-month-report';
import { WeekDaySummaryMonthReport } from '../cellRenderer/week-day-summary-month-report';
/**
 * For displaying the Week dialog that view the table of week days statistics.
 */
@Component({
  selector: 'app-week-dialog',
  templateUrl: './week-dialog.component.html',
  styleUrls: ['./week-dialog.component.scss'],
})
export class WeekDialogComponent extends AgGridComponent implements OnInit {
  private columnDefs: ColDef[];
  public hasPermission: boolean;
  public weekDaysLetter = weekDaysLetter;
  public employeeData;
  public gridData = {
    total: {},
    data: [],
  };
  rangeDate!: { start: string; end: string };
  public accessTranslation = availableRoutes.employeeTimeManagement + '.day-report-dialog';
  public monthReportView: 'table' | 'chart' | 'summary' = 'table';
  public dateUrl: {date:any, year: null; month: null; week: null; id: null };
  constructor(
    public transChild: TranslateService,
    private weekReportService: WeekReportService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<MonthDialogComponent>,
    private authService: AuthenticationService
  ) {
    super(transChild);
    this.rangeDate = {
      start: data.dateStart,
      end: data.dateEnd,
    };
    this.dateUrl = {
      date:this.data.dateUrl,
      year: data.paginationConfig.year,
      month: data.paginationConfig.month,
      week: data.paginationConfig.week,
      id: data.id_Week,
    };
    this.columnDefs = [
      {
        headerName: 'day',
        field: 'day',
        maxWidth: 80,
        cellRenderer: DaySummaryMonthReport,
        pinned:'left',
        width:100
      },
      {
        headerName: 'week-day',
        field: 'week_day',
        maxWidth: 80,
        cellRenderer: WeekDaySummaryMonthReport,
        pinned:'left',
        width:100
      },

      {
        headerName: 'attendance-status',
        field: 'attendance_status',
        minWidth: 300,
        cellRenderer: params => {
          return `
          <span> ${params.data.attendance_status?.name ? params.data.attendance_status.name : ''}</span>
          <span> ${
            params.data.is_real_save === 0 && params.data.attendance_status !== null
              ? `(${transChild.instant(availableRoutes.employeeTimeManagement + '.day-reports.not-completed-yet')})`
              : ''
          }</span>
          `;
        },
      },
      {
        headerName: 'near-prefecture-trip',
        field: 'near_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<span>${params.value === 0 || typeof params.value !== 'number' ? '-' : 1}</span>`;
        },
      },
      {
        headerName: 'same-prefecture-trip',
        field: 'same_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<span>${params.value === 0 || typeof params.value !== 'number' ? '-' : 1}</span>`;
        },
      },
      {
        headerName: 'far-prefecture-trip',
        field: 'far_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<span>${params.value === 0 || typeof params.value !== 'number' ? '-' : 1}</span>`;
        },
      },
      {
        field: 'night_shift_allowance',
        headerName: 'night-shift',
      },
      {
        headerName: 'come-directly',
        field: 'come_directly',
        cellRenderer: (params: ICellRendererParams) => {
          return `<span>${params.value === 0 || typeof params.value !== 'number' ? '-' : 1}</span>`;
        },
      },
      {
        headerName: 'leave-directly',
        field: 'leave_directly',
        cellRenderer: (params: ICellRendererParams) => {
          return `<span>${params.value === 0 || typeof params.value !== 'number' ? '-' : 1}</span>`;
        },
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
        headerName: 'day-type',
        field: 'day_type',
      },
      {
        headerName: 'arrival-time-actual',
        field: 'actual_arrival',
      },
      {
        headerName: 'arrival-time-edited',
        field: 'edit_arrival',
      },
      {
        headerName: 'departure-time-actual',
        field: 'actual_departure',
        cellRenderer: ActualDepartureTime,
      },
      {
        headerName: 'departure-time-edited',
        field: 'edit_departure',
        cellRenderer: ActualDepartureTime,
      },
      {
        headerName: 'break-time',
        field: 'total_break',
      },
      {
        headerName: 'total-working-hours',
        field: 'total_working',
      },
      // {
      //   headerName: 'paid-holidays-time',
      //   field: 'paid_holiday_time',
      // },
      // {
      //   headerName: 'paid-holidays-count',
      //   field: 'paid_holiday_count',
      // },
      {
        headerName: 'late-come',
        field: 'late_come',
        cellRenderer: (params: ICellRendererParams) => {
          if (params.value === '-' || params.node.rowPinned || params.value === '00:00')
            return `<div> ${params.value} </div>`;
          else if (params.data.justified_late_come)
            return `<div style="background: #86ff74; width: fit-content"> ${params.value} </div>`;
          else return `<div style="background: #ff8080; width: fit-content"> ${params.value} </div>`;
        },
      },
      {
        headerName: 'early-leave',
        field: 'early_leave',
        cellRenderer: (params: ICellRendererParams) => {
          if (params.value === '-' || params.node.rowPinned || params.value === '00:00')
            return `<div> ${params.value} </div>`;
          else if (params.data.justified_early_leave)
            return `<div style="background: #86ff74; width: fit-content"> ${params.value} </div>`;
          else return `<div style="background: #ff8080; width: fit-content"> ${params.value} </div>`;
        },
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
      },

      {
        headerName: 'notes',
        width: 400,
        field: 'note',
        tooltipField: 'note',
      },
      {
        field: 'action',
        headerComponentParams: this.dateUrl,
        headerComponent: WeekReportDialogAction,
        width: 60,
        pinned: 'right',
      },
    ];
    this.gridOptions = {
      rowSelection: 'single',
      defaultColDef: {
        ...this.defaultOption,
        headerValueGetter: this.localizeHeader.bind(this),
      },
      columnDefs: this.columnDefs,
      context: { translate: this.accessTranslation, componentParent: this },
    };
  }
  /**
   * Overrides the `ngOnInit` lifecycle hook of the base class.
   */
  override ngOnInit(): void {
    super.ngOnInit();
    // Check permissions
    this.hasPermission = this.authService.atLeastPermission([
      permissions.m4_confirm_month_report,
      permissions.m4_approve_month_report,
    ]);

    // Fetch week report table data
    this.weekReportService.getWeekReportTable(this.data.id, this.data.paginationConfig).subscribe(({ data }) => {
      this.employeeData = {
        ...data.employee,
        date: data.date,
        employee: data.employee,
        month_report_id: data.month_report_id,
      };
      // Set grid data
      this.gridData.total = data.totals;
      this.gridData.data = data.days;

      this.gridData.data.forEach(el => {
        if (!el.id) el['id'] = 'id_' + crypto.randomUUID();
      });

      // Set row data and pinned bottom row data for the grid
      this.gridOptions.api.setRowData(this.gridData.data);
      this.gridOptions.api.setPinnedBottomRowData([this.gridData.total]);
    });
  }

  isManager() {
    return this.authService.checkPermission(permissions.m4_approve_month_report);
  }

  isSupervisor() {
    return this.authService.checkPermission(permissions.m4_confirm_month_report);
  }

  gridReady(params: GridReadyEvent) {
    this.gridOptions.api.refreshHeader();
    if (this.gridData) {
      this.gridOptions.api.setRowData(this.gridData.data);
      this.gridOptions.api.setPinnedBottomRowData([this.gridData.total]);
    }
  }
  closeDialog() {
    this.dialogRef.close();
  }
}
