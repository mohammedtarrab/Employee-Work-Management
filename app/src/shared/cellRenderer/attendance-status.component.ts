import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ChangeDetectorRef, Component, OnDestroy, ViewChild } from '@angular/core';
import { ICellRendererParams } from 'ag-grid-community';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { AttendanceStatusChangeConfirmDialog } from '../dialogs/attendance-status-change-confirm/attendance-status-change-confirm.dialog';
import { UntypedFormBuilder } from '@angular/forms';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { Observable, Subscription } from 'rxjs';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { MatSelect } from '@angular/material/select';
import { FillInReportService } from '../../services/fil-in-report.service';
import { DayReportsService } from '../../services/day-reports.service';
import * as moment from 'moment';
import { SignatureService } from '../../services/signature.service';

@Component({
  template: `
    <mat-form-field
      [ngClass]="{
        notFound: handleAttendanceStatus()
      }"
      *ngIf="
        viewStatus &&
        (!needWorkInstruction ||
          (needWorkInstruction && !cell.data?.id?.toString().includes('id') && !cell?.node?.rowPinned)) &&
        cell?.data?.is_active
      "
      appearance="outline"
      (click)="getData($event)">
      <mat-spinner [diameter]="20" *ngIf="isLoading" matSuffix> </mat-spinner>
      <mat-select
        [disabled]="confirm"
        #select
        [matTooltipPosition]="'right'"
        [matTooltip]="confirm ? (translationAccess + '.month-report-is-either-approved-or-confirmed' | translate) : ''"
        (valueChange)="attendanceTypesChanges($event)"
        [(ngModel)]="attValue"
        md-container-class="mySelect"
        panelClass="dropDown-overlay">
        <mat-option disabled [value]="cell.data.attendance_status" *ngIf="cell.data.attendance_status?.id">
          {{ cell.data.attendance_status?.name }}
        </mat-option>
        <mat-option [value]="option" *ngFor="let option of options">{{ option.name }}</mat-option>
      </mat-select>
    </mat-form-field>
    <div *ngIf="!viewStatus">{{ cell.data.attendance_status ? cell.data.attendance_status?.name : '-' }}</div>
  `,
  styles: [
    `
      mat-form-field {
        width: 160px;
      }
      ::ng-deep {
        .mat-form-field.notFound .mat-form-field-wrapper .mat-form-field-flex .mat-form-field-outline,
        .mat-form-field.notFound .mat-select-arrow-wrapper .mat-select-arrow {
          color: red !important;
          outline: red !important;
        }
        .mat-form-field.disabled .mat-form-field-wrapper .mat-form-field-flex .mat-form-field-outline,
        .mat-form-field.disabled .mat-select-arrow-wrapper .mat-select-arrow {
          color: black !important;
          outline: black !important;
        }
        .mat-form-field-appearance-outline:not(.textarea) .mat-form-field-flex {
          height: 35px !important;
        }
        .dropDown-overlay {
          border-radius: 10px;
          border: 1px solid gray;
          position: absolute;
          top: 30px;
        }
      }
    `,
  ],
})
export class AttendanceStatusSelectCell implements ICellRendererAngularComp, OnDestroy {
  /** The parameters of the Ag-Grid cell. */
  public translateDialog = availableRoutes.employeeTimeManagement + '.' + availableRoutes.monthReports;
  public cell?: ICellRendererParams;
  protected accessTranslation = availableRoutes.overtimeManagement + '.' + availableRoutes.overtimeList;
  public availableRoutes = availableRoutes;
  public fb: UntypedFormBuilder;
  attValue: any;
  needWorkInstruction: boolean;
  componentParent: any;
  public isLoading: boolean = false;
  public hasPermissionFillAttendance: boolean;
  options$: Observable<any[]>;
  sub$: Subscription;
  @ViewChild('select') select: MatSelect;
  public options: any[] = [];
  public optionsCopy: any[] = [];
  public status: any[] = [];
  public confirm: boolean;
  public viewStatus: boolean;
  public translationAccess = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;
  authEmployee: any;
  otherEmployee: any;
  constructor(
    public translate: TranslateService,
    private dialog: DialogService,
    public auth: AuthenticationService,
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService,
    private cdk: ChangeDetectorRef,
    private fillInReportService: FillInReportService,
    private dayReportsService: DayReportsService,
    private signatureService: SignatureService
  ) {}

  /**
   * Initializes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   */
  agInit(params: ICellRendererParams): void {
    this.cell = params;
    this.updateStatus();
    this.watchMonthReportStatus();
    this.signatureService;
    this.authEmployee = this.auth.user.getValue().id;
    this.otherEmployee = this.cell?.context?.componentParent.employeeData?.employee?.employee_id;
    this.viewStatus = this.authEmployee === this.otherEmployee ? true : false;
    this.needWorkInstruction = this.cell.context.componentParent.employeeData?.employee?.need_work_instruction
      ? true
      : false;
    if (this.cell.data.attendance_status?.id) this.attValue = this.cell.data.attendance_status;
    this.componentParent = params.context.componentParent;
  }

  watchMonthReportStatus() {
    this.sub$ = this.signatureService.updateMonthReportStatus$.subscribe(v => {
      if (typeof v === 'boolean') {
        if (v) {
          this.confirm = true;
        } else {
          this.confirm = false;
        }
      }
    });
  }

  updateStatus() {
    this.status = this.cell?.context?.componentParent.employeeData?.status;

    if (this.status) {
      this.status.forEach(obj => {
        if (obj.id) this.confirm = true;
      });
    }
  }

  /**
   * Refreshes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   * @returns {boolean} - Indicates if the refresh was successful.
   */
  refresh(params: ICellRendererParams): boolean {
    this.cell = params;
    return true;
  }

  attendanceTypesChanges(e: Event) {
    if (this.confirm) {
      e.stopPropagation();
      return;
    }
    const attendance_status1 = this.cell?.data?.attendance_status;
    const date = this.cell.context.componentParent.employeeData.date;
    const { year, month, day } = {
      year: date.year.toString(),
      month: date.month.toString(),
      day: this.cell?.data?.day.toString(),
    };
    const dateLarge31 = moment(year + '-' + month + '-' + day, 'YYYY-MM-DD')
      .add(1, 'months')
      .format('YYYY-MM-DD');
    const currentDate: Date = new Date(dateLarge31);
    const yearU: any = currentDate.getFullYear();
    const monthU: any = currentDate.getMonth() + 1;
    const dayU: any = currentDate.getDate();
    /**
     * Need Work Instuction
     */
    if (this.needWorkInstruction && !this.cell.data.id.toString().includes('id')) {
      this.dialog
        .openDialog(AttendanceStatusChangeConfirmDialog, {
          width: '40%',
          height: '30vh',
          panelClass: 'custom-dialog-container',
          backdropClass: 'backdropBackground',
          data: {
            translate: this.translateDialog,
            reportComplete: this.cell.data.is_real_save,
            attValue: this.attValue,
          },
        })
        .subscribe(res => {
          if (res) {
            this.fillInReportService
              .saveAttendanceStatusChange({
                id: this.cell.data.id,
                attendance_status: this.attValue.id,
                is_holiday: true,
              } as any)
              .subscribe(() => {
                this.cell.data.attendance_status = this.attValue;
              });
          } else {
            this.attValue = attendance_status1;
          }
        });
    } else if (!this.needWorkInstruction) {
      /**
       * No Need Work Instruction
       */
      this.dialog
        .openDialog(AttendanceStatusChangeConfirmDialog, {
          width: '40%',
          height: '30vh',
          panelClass: 'custom-dialog-container',
          backdropClass: 'backdropBackground',
          data: {
            translate: this.translateDialog,
            reportComplete: this.cell.data.is_real_save,
            attValue: this.attValue,
          },
        })
        .subscribe(res => {
          if (res) {
            /**
             * Days >= 21
             */
            if (this.cell?.data?.day >= 21) {
              /**
               * Days Contain ID
               */
              if (!this.cell.data.id?.toString().includes('id')) {
                this.fillInReportService
                  .saveAttendanceStatusChange({ id: this.cell.data.id, attendance_status: this.attValue.id })
                  .subscribe(() => {
                    this.cell.data.attendance_status = this.attValue;
                  });
              } else {
                /**
                 * Days Not Id
                 */
                this.dayReportsService.canFillDayReport([year, month, day], null, false).subscribe(res => {
                  this.cell.data.id = res.data.id;
                  this.fillInReportService
                    .saveAttendanceStatusChange({ id: res.data.id, attendance_status: this.attValue.id })
                    .subscribe(() => {
                      this.cell.data.attendance_status = this.attValue;
                      this.cell.data.id = res.data.id;
                    });
                });
              }
            } else {
              /**
               * Days From 1 To 20
               */
              /**
               * Days have ID
               */
              if (!this.cell?.data?.id?.toString().includes('id')) {
                this.fillInReportService
                  .saveAttendanceStatusChange({ id: this.cell.data.id, attendance_status: this.attValue.id })
                  .subscribe(() => {
                    this.cell.data.attendance_status = this.attValue;
                  });
              } else {
                /**
                 * Days Not have Id
                 */
                this.dayReportsService.canFillDayReport([yearU, monthU, dayU], null, false).subscribe(res => {
                  this.cell.data.id = res.data.id;
                  this.fillInReportService
                    .saveAttendanceStatusChange({ id: res.data.id, attendance_status: this.attValue.id })
                    .subscribe(res => {
                      this.cell.data.attendance_status = this.attValue;
                    });
                });
              }
            }
          } else
          /**
           * click cancle on dialog in status no need
           */
            this.attValue = attendance_status1;
        });
    }
  }

  getData(e) {
    if (this.confirm) {
      e.stopPropagation();
      return;
    }
    if (this.options.length > 0) {
      this.options = this.optionsCopy.filter(option => option?.id !== this.attValue?.id);
      return;
    }
    this.isLoading = true;
    this.getAttendanceStatuses().subscribe(res => {
      this.isLoading = false;
      this.options = res.data;
      this.optionsCopy = res.data;
      if (this.attValue) {
        this.options = this.optionsCopy.filter(option => option?.id !== this.attValue?.id);
      } else {
        this.select.open();
        this.cdk.detectChanges();
      }
      this.select.open();
      this.cdk.detectChanges();
    });
  }

  getAttendanceStatuses(): Observable<any> {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['attendance-types', 'holiday']);
    return this.apiHttpService.get(url, { headers: { skip: 'true' } });
  }

  handleAttendanceStatus(): boolean {
    return (
      (!this.needWorkInstruction && !this?.attValue && !this.cell?.data?.id?.toString().includes('id')) ||
      (this.needWorkInstruction && !this?.attValue && !this.cell?.data?.id?.toString().includes('id'))
    );
  }

  ngOnDestroy(): void {
    this.sub$?.unsubscribe();
  }
}
