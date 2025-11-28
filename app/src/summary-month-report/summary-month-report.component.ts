import { Component, OnInit, Inject, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ColDef, GridReadyEvent, ICellRendererParams, RowNode } from 'ag-grid-community';
import { MonthReportService } from '../month-reports/services/month-reports.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { permissions } from 'src/app/core/constants/permissions';
import { SignatureService } from '../services/signature.service';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { ApproveDialogComponent } from 'src/app/modules/employee-work-management/shared/dialogs/approve-dialog.component';
import { weekDays, weekDaysLetter } from 'src/app/core/constants/weekDays';
import { EarlyCheckboxCell } from 'src/app/modules/employee-work-management/shared/cellRenderer/early-checkbox-cell.component';
import { LateCheckboxCell } from '../shared/cellRenderer/late-checkbox-cell.component';
import { AttendanceStatusSelectCell } from '../shared/cellRenderer/attendance-status.component';
import { MonthReportHeadAction } from '../shared/cellRenderer/month-report-head';
import { ActualDepartureTime } from '../shared/cellRenderer/actual-departure-time';
import { WeekDaySummaryMonthReport } from '../shared/cellRenderer/week-day-summary-month-report';
import { DaySummaryMonthReport } from '../shared/cellRenderer/day-summary-month-report';

@Component({
  selector: 'app-month-report-dialog',
  templateUrl: './summary-month-report.component.html',
  styleUrls: ['./summary-month-report.component.scss'],
})
/**
 * This is for Month dialog that contains the month reports list for specific employees.
 */
export class MonthDialogComponent extends AgGridComponent implements OnInit, OnDestroy {
  private columnDefs: ColDef[];
  public hasPermission: boolean;
  public weekDaysLetter = weekDaysLetter;
  public employeeData;
  public gridData = {
    total: {},
    data: [],
  };
  public justifyCounter = 0;
  public isApproved = false;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.day-report-dialog';
  public monthReportView: 'table' | 'chart' | 'summary' = 'table';
  constructor(
    public transChild: TranslateService,
    private monthReportsService: MonthReportService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<MonthDialogComponent>,
    private dialog: DialogService,
    private authService: AuthenticationService,
    private signService: SignatureService
  ) {
    super(transChild);
    this.columnDefs = [
      {
        headerName: 'day',
        field: 'day',
        cellRenderer: DaySummaryMonthReport,
        pinned: true,
        width: 100,
      },
      {
        headerName: 'week-day',
        field: 'week_day',
        cellRenderer: WeekDaySummaryMonthReport,
        pinned: true,
        width: 100,
      },
      {
        headerName: 'attendance-status',
        field: 'attendance_status',
        cellRenderer: AttendanceStatusSelectCell,
      },
      {
        headerName: 'near-prefecture-trip',
        field: 'near_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<div>${params.value === 0 || typeof params.value !== 'number' ? '-' : params.value}</div>`;
        },
      },
      {
        headerName: 'same-prefecture-trip',
        field: 'same_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<div>${params.value === 0 || typeof params.value !== 'number' ? '-' : params.value}</div>`;
        },
      },
      {
        headerName: 'far-prefecture-trip',
        field: 'far_prefecture_trip',
        cellRenderer: (params: ICellRendererParams) => {
          return `<div>${params.value === 0 || typeof params.value !== 'number' ? '-' : params.value}</div>`;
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
          return `<div>${params.value === 0 || typeof params.value !== 'number' ? '-' : params.value}</div>`;
        },
      },
      {
        headerName: 'leave-directly',
        field: 'leave_directly',
        cellRenderer: (params: ICellRendererParams) => {
          return `</div>${params.value === 0 || typeof params.value !== 'number' ? '-' : params.value}</div>`;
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
      {
        headerName: 'late-come',
        field: 'late_come',
        cellRenderer: LateCheckboxCell,
      },
      {
        headerName: 'early-leave',
        field: 'early_leave',
        cellRenderer: EarlyCheckboxCell,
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
        headerComponentParams: data.id,
        headerComponent: MonthReportHeadAction,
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

  override ngOnInit(): void {
    super.ngOnInit();
    /**
     * Check the employee permissions.
     */
    this.hasPermission = this.authService.atLeastPermission([
      permissions.m4_confirm_month_report,
      permissions.m4_approve_month_report,
    ]);
    /**
     * Request the monthe report summary endpoint with setting the bottom row data.
     */
    this.monthReportsService.getMonthReportSummary(this.data.id).subscribe(res => {
      this.employeeData = { ...res.employee, date: res.date, status: res.status, employee: res.employee };
      this.gridData['total'] = res.total;
      this.gridData['data'] = res.data;
      this.gridOptions.api.setPinnedBottomRowData([this.gridData.total]);
      res.data.forEach((d, index) => {
        d.id = d.id ? d.id : 'id_' + crypto.randomUUID();
      });
      this.gridOptions.api.setRowData(this.gridData.data);
    });
  }

  /**
   * Role checker.
   * @returns boolean to know if the employee has the Manager role.
   */
  isManager() {
    let check = this.authService.checkPermission(permissions.m4_approve_month_report);
    return check;
  }

  /**
   * Role checker.
   * @returns boolean to know if the employee has the Supervisor role.
   */
  isSupervisor() {
    return this.authService.checkPermission(permissions.m4_confirm_month_report);
  }

  /**
   * For showing the Approve of the month report confirmation dialog and then do the month report approve only by the Manager.
   */
  approve() {
    let check = this.authService.checkPermission(permissions.m4_approve_month_report);
    if (check) {
      this.dialog
        .openDialog(ApproveDialogComponent, {
          width: '40%',
          height: '30vh',
          panelClass: 'custom-dialog-container',
          backdropClass: 'backdropBackground',
          data: { approve: true, name: this.employeeData.employee },
        })
        .subscribe(res => {
          if (res === true)
            this.signService.approveMonthReport(this.data.id).subscribe(res => {
              this.isApproved = true;
              if (!this.data.fromAnnual) this.dialogRef.close('delete');
              this.employeeData.status = res.status.sort((s: { index: number }, ss: { index: number }) => {
                s.index - ss.index;
              });
              let row = this.data.api?.getRowNode(this.data.id) as RowNode<any>;
              let data = { ...row.data, status: this.employeeData.status };
              row.setData(data);
            });
        });
    }
  }

  /**
   * For Confirm the month report only by Supervisor.
   */
  confirm(index: number) {
    if (this.isSupervisor()) {
      this.signService.confirmMonthReport(this.data.id, index).subscribe(res => {
        this.signService.updateMonthReportStatus$.next(true);
        this.employeeData.status = res.status.sort((s, ss) => {
          s.index - ss.index;
        });
        let row = this.data.api?.getRowNode(this.data.id) as RowNode<any>;
        let data = { ...row.data, status: this.employeeData.status };
        row.setData(data);
      });
    }
  }

  /**
   * For cancel the Confirm of the month report only by Supervisor.
   */
  unConfirm(index: number, user_id: number, status_id: number) {
    let check = this.authService.checkPermission(permissions.m4_un_confirm_month_report);
    if (check && this.authService.user?.getValue()?.id === user_id) {
      this.signService.unConfirmMonthReport(this.data.id, status_id, index).subscribe(res => {
        this.employeeData.status = res.status.sort((s, ss) => {
          s.index - ss.index;
        });
        let row = this.data.api?.getRowNode(this.data.id) as RowNode<any>;
        let data = { ...row.data, status: this.employeeData.status };
        row.setData(data);
        this.signService.updateMonthReportStatus$.next(false);
      });
    }
  }

  /**
   * approve report checker.
   * @returns boolean to know if the report approved or not.
   */
  approved() {
    return this.employeeData?.status[3].id;
  }

  gridReady(params: GridReadyEvent) {
    this.gridOptions.api.refreshHeader();
    if (this.gridData) {
      this.gridOptions.api.setPinnedBottomRowData([this.gridData.total]);
      this.gridOptions.api.setRowData(this.gridData.data);
    }
  }
  override ngOnDestroy() {
    super.ngOnDestroy();
    /** if the Supervisor justify/unjustify any value then we send the counter to know that
     *  after the dialog on the month report closed we should request an API to update our statistics
     *  depending on where the current page know we're in.
     */
    if (!this.isApproved) this.dialogRef.close(this.justifyCounter);
  }
}
