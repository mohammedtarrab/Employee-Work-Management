import { Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ColDef } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
import { MonthReport } from '../interfaces/month-report/month-report.interface';
import { TotalsMonthReport } from '../interfaces/month-report/totals-month-report.interface';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { UntypedFormControl } from '@angular/forms';
import { OverTimePage } from '../overtime-settings/overtime-settings.listener.component';
import { MatMenu } from '@angular/material/menu';
import { Subscription } from 'rxjs';
import { MonthReportService } from './services/month-reports.service';
import { ActivatedRoute } from '@angular/router';

/**
 * This is responsible for showing the annula months reports.
 */
@Component({
  selector: 'app-month-report',
  templateUrl: './month-reports.component.html',
  styleUrls: ['./month-reports.component.scss'],
})
export class MonthReportComponent implements OnInit, OnDestroy {
  @ViewChild(MatMenu) menu: MatMenu;
  public currentTab = 'table';
  public employeeData;
  public columnDefs: ColDef[];
  public monthReports: MonthReport[];
  public totals: TotalsMonthReport;
  public currentYear: CustomDate;
  public dateRange: { from: string; to: string };
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.monthReports;
  public monthSymbol: string;
  public fromDate: { year: number; month: number };
  public toDate: { year: number; month: number };
  public copyFrom: { year: number; month: number };
  public copyTo: { year: number; month: number };
  public employee = new UntypedFormControl('');
  public img: any;
  public nameEmployee: string;
  public showDateHint = false;
  public appliedFilter: any;
  public firstFill: boolean = true;
  public sub$: Subscription;
  flag = -1;
  private rt = inject(ActivatedRoute)
  constructor(
    public translateChild: TranslateService,
    public overTime: OverTimePage,
    public translate: TranslateService,
    private monthService: MonthReportService,
  ) {}

  ngOnDestroy(): void {
    this.sub$?.unsubscribe();
    this.monthService.firstTime = true;
    this.monthService.employeeId = null;
    this.flag = -1;
  }

  ngOnInit(): void {}

  /**
   * Handle the date updates fron-to
   * @param e event represent the new choosen date
   * @param type from or to chatched as a string.
   */
  updateDate(e, type) {
    type === 'from' ? (this.fromDate = e) : (this.toDate = e);
    if (this.fromDate?.year && this.toDate?.year) this.checkDateValidity();
  }

  /**
   * Handle the tab changes.
   * @param e represent event to know the current tab clicked.
   */
  changeTab(e) {
    this.currentTab = e.value;
  }

  /**
   * handle the date changes
   * @param date receive date as from/to attributes to who it in the first tab "reports table tab"
   */
  dateChanges(date: { from: string; to: string }) {
    this.fromDate = { year: +date.from.split('-')[0], month: +date.from.split('-')[1] };
    this.toDate = { year: +date.to.split('-')[0], month: +date.to.split('-')[1] };
    this.copyFrom = this.fromDate;
    this.copyTo = this.toDate;
    this.dateRange = {
      from: `${this.fromDate.year}-${this.fromDate.month}`,
      to: `${this.toDate.year}-${this.toDate.month}`,
    };
  }

  /**
   * Handle the employee changing to show the current employee data.
   * @param employee catching the employee when user choose from the serachable dropdown employee.
   */
  employeeChanges(employee) {
    for(let query in this.rt.snapshot.queryParams){
      if(query==='employee_id'){
        this.nameEmployee = employee.nameFamilyKanji + '   ' + employee.nameKanji;
      }
      else
      this.nameEmployee=null
    }
    if (this.firstFill) this.employee.setValue(employee.id);
    this.employeeData = employee;
    this.firstFill = false;
  }
  /**
   * Applying the filter from-to range after changing its shape
   * to send [appliedFilter] with the other components in HTML as an Input then request the needed Endpoint.
   */
  applyFilter() {
    this.appliedFilter = { from: this.fromDate, to: this.toDate };
    this.copyFrom = { ...this.fromDate };
    this.copyTo = { ...this.toDate };
    this.dateRange = {
      from: `${this.fromDate.year}-${this.fromDate.month}`,
      to: `${this.toDate.year}-${this.toDate.month}`,
    };
  }

  /**
   * Handling the show date message validation.
   */
  checkDateValidity() {
    const from = new Date(`${this.fromDate?.year} ${this.fromDate?.month} 1`);
    const to = new Date(`${this.toDate?.year} ${this.toDate?.month} 1`);
    if (to <= from) this.showDateHint = true;
    else this.showDateHint = false;
  }

  /**
   * Empty the filter attributes.
   */
  cancelFilter() {
    this.fromDate = this.copyFrom;
    this.toDate = this.copyTo;
    this.showDateHint = false;
  }
}
