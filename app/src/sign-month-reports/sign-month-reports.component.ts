import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ColDef } from 'ag-grid-community';
import { Subscription } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { MonthDialogComponent } from '../summary-month-report/summary-month-report.component';
import { SignatureService } from '../services/signature.service';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { MultiFilter } from '../interfaces/month-report/multi-filter.interface';
import { NotApprovedReportsHeadAction } from '../shared/cellRenderer/not-approved-reports-head-action';
import { ApprovedReportsListAction } from '../shared/cellRenderer/approved-report-list-action';
/**
 * For displaying the Approved / Not approved yet pages.
 */
@Component({
  selector: 'app-sign-month-reports',
  templateUrl: './sign-month-reports.component.html',
  styleUrls: ['./sign-month-reports.component.scss'],
})
export class SignMonthReportsComponent extends AgGridComponent implements OnInit {
  @ViewChild('drawer') drawer;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.notApprovedReports;
  private routerSubscription: Subscription;
  public columnDefs: ColDef[];
  private currentPage: number = 1;
  public showDate = { year: null, month: null };
  public monthInfo = { monthEndDate: '', monthStart: '' };
  public date: any;
  month = new Date();
  year = new Date();
  dateUrl = { year: null, month: null };
  public listOfInputs = {
    employee_name: { name: 'employee-name', type: 'input', control: 'employee_name' },
    department_id: {
      name: 'department',
      type: 'selector',
      control: 'department_id',
      withId: true,
      multiple: true,
      callApiFunction: () => this.getDepartments(),
    },
    confirmed: {
      name: 'status',
      type: 'enum',
      control: 'confirmed',
      translate: true,
      data: [
        { value: 1, key: 'confirmed' },
        { value: 2, key: 'not-confirmed' },
      ],
    },
  };
  public currentQuery: MultiFilter = {
    date: { year: null, month: null },
    formValue: null,
    current_page: 1,
    last_page: 1,
    reset: true,
  };
  get getReports() {
    return this.gridOptions.rowData;
  }

  constructor(
    private router: Router,
    private dialogService: DialogService,
    public translateChild: TranslateService,
    private signService: SignatureService
  ) {
    super(translateChild);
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
        if (rows.length > 0) {
          this.dialogService
            .openDialog(
              MonthDialogComponent,
              {
                size: 'xl',
                panelClass: 'custom-dialog-container',
                backdropClass: 'backdropBackground',
                data: { showFooter: false, id: rows[0].id, api: this.gridOptions.api },
              },
              this.gridOptions.api
            )
            .subscribe(res => {
              if (res === 'delete') this.gridOptions?.api?.applyTransaction({ remove: [{ id: rows[0].id }] });
              else if (typeof res === 'number' && res > 0) this.getMonthReports();
            });
        }
      },
    };
  }

  /**
   * Overrides the `ngOnInit` lifecycle hook of the base class.
   */
  override ngOnInit(): void {
    super.ngOnInit();
    this.handleRouterChanges(this.router.url);
    // Subscribe to router events for handling navigation changes
    this.routerSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.handleRouterChanges(event.urlAfterRedirects);
      }
    });
  }

  /**
   * Handles changes in the router URL and updates the current page accordingly.
   * @param {string} url - The current router URL.
   */
  handleRouterChanges(url: string) {
    if (url.includes(availableRoutes.notApprovedReports)) {
      this.currentPage = 0;
    } else {
      delete this.listOfInputs['confirmed'];
      this.currentPage = 1;
    }
  }

  /**
   * Handles the filter data emitted from the child component.
   * @param {any} data - The filter form value.
   */
  catchFilter(data) {
    this.catchFilterData(data?.formValue);
    this.currentQuery.formValue = data?.formValue;
    this.currentQuery.current_page = 1;
    this.getMonthReports(true);
  }

  /**
   * Handles the page data emitted from the child component.
   * @param {number} data - The selected page.
   */
  catchPage(data) {
    this.currentQuery.current_page = data;
    this.getMonthReports();
  }

  /**
   * Handles the date data emitted from the child component.
   * @param {CustomDate} date - The selected date.
   */
  catchDate(date: CustomDate) {
    this.currentQuery.date = date;
    this.currentQuery.current_page = 1;
    this.getMonthReports(true);
  }

  /**
   * Builds the column definitions for the grid based on attendance types.
   * @param {any[]} attendanceTypes - The list of attendance types.
   */
  buildColumn(attendanceTypes: any[]) {
    this.columnDefs = this.attendanceColumns(attendanceTypes, false);
    this.columnDefs.push({
      field: 'action',
      headerComponentParams: this.dateUrl,
      headerComponent: this.currentPage ? ApprovedReportsListAction : NotApprovedReportsHeadAction,
      width: 60,
      pinned: 'right',
    });
    this.gridOptions.api.setColumnDefs(this.columnDefs);
  }

  /**
   * Fetches month reports from the server based on the current query parameters.
   * @param {boolean} reset - Indicates whether to reset the query parameters.
   */
  getMonthReports(reset?: boolean) {
    if (reset) this.currentQuery = { ...this.currentQuery, reset };
    this.signService.getMonthReports(this.currentQuery, this.currentPage).subscribe({
      next: reports => {
        const month = new Date(reports.monthEndDate).getMonth() + 1;
        const year = new Date(reports.monthEndDate).getFullYear();
        this.dateUrl.year = year;
        this.dateUrl.month = month;
        this.buildColumn(reports.attendanceTypes);
        this.gridOptions?.api.setRowData(reports.data);
        this.currentQuery.current_page = reports.meta.current_page;
        this.currentQuery.last_page = reports.meta.last_page;
        this.monthInfo = { monthEndDate: reports.monthEndDate, monthStart: reports.monthStart };
        if (!this.showDate.year) {
          const date = new Date(reports.monthEndDate);
          this.showDate = { year: date.getFullYear(), month: date.getMonth() + 1 };
        }
      },
      error: () => {
        this.gridOptions?.api.setRowData([]);
      },
    });
  }

  /**
   * Opens the filter drawer.
   */
  openFilter(): void {
    this.drawer.toggle();
  }

  /**
   * Overrides the `ngOnDestroy` lifecycle hook of the base class.
   */
  override ngOnDestroy(): void {
    super.ngOnDestroy();
    this.routerSubscription.unsubscribe();
  }
}
