import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ColDef, GetRowIdParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { MonthDialogComponent } from '../summary-month-report/summary-month-report.component';
import { OverPeriodMonthCell } from '../shared/cellRenderer/overPeriod.component';
import { StatusMonthCell } from '../shared/cellRenderer/status.component';

@Component({
  selector: 'm4-not-approved-reports',
  templateUrl: './not-approved-reports.component.html',
  styleUrls: ['./not-approved-reports.component.scss'],
})
/**
 * !! Not Implemented !!
 */
export class NotApprovedReportsComponent extends AgGridComponent implements OnInit {
  public columnDefs: ColDef[];
  public listOfInputs = {
    employee_name: { name: 'employee-name', type: 'input', control: 'employee_name' },
    department_id: {
      name: 'department',
      type: 'department',
      control: 'department_id',
    },
    confirmed: {
      name: 'status',
      type: 'enum',
      control: 'confirmed',
      data: [
        { value: true, key: 'confirmed' },
        { value: false, key: 'not-confirmed' },
      ],
      translate: true,
    },
  };

  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.notApprovedReports;
  @ViewChild('drawer') drawer;
  constructor(
    private dialogService: DialogService,
    private translateChild: TranslateService
  ) {
    super(translateChild);
    this.columnDefs = [
      {
        headerName: 'employee-name',
        field: 'employee_name',
        width: 100,
      },
      {
        headerName: 'department',
        field: 'department.name',
        width: 90,
      },
      {
        headerName: 'holidays',
        field: 'holidays',
        width: 90,
      },
      {
        headerName: 'working-days',
        field: 'working_days',
        width: 90,
      },
      {
        headerName: 'business-trip',
        field: 'business_trip',
        width: 140,
      },
      {
        headerName: 'leave-come-directly',
        field: 'leave_come_directly',
        width: 255,
      },
      {
        headerName: 'total-break-time',
        field: 'total_break',
        width: 140,
      },
      {
        headerName: 'total-working-time',
        field: 'total_work',
        width: 160,
      },
      // {
      //   headerName: 'paid-holidays-time',
      //   field: 'paid_holidays_time',
      //   width: 160,
      // },
      // {
      //   headerName: 'paid-holidays-count',
      //   field: 'paid_holidays_count',
      //   width: 160,
      // },
      {
        headerName: 'late-early-leave',
        field: 'late_early_leave',
        width: 130,
      },
      {
        headerName: 'day-overtime',
        field: 'day_overtime',
        width: 100,
      },
      {
        headerName: 'night-overtime',
        field: 'night_overtime',
        width: 130,
      },
      {
        headerName: 'total-overtime',
        field: 'total_overtime',
        width: 150,
        cellRenderer: OverPeriodMonthCell,
      },
      {
        headerName: 'status',
        field: 'status',
        cellRenderer: StatusMonthCell,
        width: 150,
      },
    ];
    this.gridOptions = {
      defaultColDef: {
        ...this.defaultOption,
        headerValueGetter: this.localizeHeader.bind(this),
      },
      ...this.defaultGridOptions,
      columnDefs: this.columnDefs,

      context: { translate: this.accessTranslation },
      getRowId: (params: GetRowIdParams) => {
        return params.data.id;
      },
      onSelectionChanged: () => {
        let rows = this.gridOptions.api.getSelectedRows();
        if (rows.length > 0) {
          this.dialogService.openDialog(
            MonthDialogComponent,
            {
              size: 'xl',
              panelClass: 'custom-dialog-container',
              backdropClass: 'backdropBackground',
            },
            this.gridOptions.api
          );
        }
      },
    };
  }

  getMonthReports() {}
  handleQuery(date: CustomDate) {
    //  date;
  }
  openFilter(): void {
    this.drawer.toggle();
  }
}
