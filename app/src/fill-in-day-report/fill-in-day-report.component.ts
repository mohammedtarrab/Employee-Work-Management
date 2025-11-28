import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import {
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { DayReport } from '../interfaces/day-report/day-report.interface';
import { ReportForm } from '../interfaces/day-report/report-form.interface';
import { DayReportsService } from '../services/day-reports.service';
import { FillInReportService } from '../services/fil-in-report.service';
import { ConfirmSaveReportComponent } from '../shared/dialogs/confirm-save.dialog';
import { CanComponentDeactivate } from './can-deactivate.guard';
import { EntryType } from '../interfaces/overtime/entry-type.interface';
import { Subscription } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayType } from '../interfaces/overtime/day-type.interface';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { DepartureConfirmComponent } from '../shared/dialogs/departure-confirm/departure-confirm.component';
import { AttendanceManagementService } from '../../attendance-management/services/attendance-management.service';
import { AttendanceType } from '../interfaces/overtime/attendance-types.interface';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';

@Component({
  selector: 'app-fill-in-day-report',
  templateUrl: './fill-in-day-report.component.html',
  styleUrls: ['./fill-in-day-report.component.scss'],
})
/**
 * This is where the employee fill his day report.
 */
export class FillInDayReportComponent implements OnInit, CanComponentDeactivate, OnDestroy {
  @HostListener('window:beforeunload', ['$event'])
  showMessage($event) {
    $event.returnValue = '';
  }
  isToday: boolean = true;
  dayReportForm: UntypedFormGroup;
  attendanceTypes: AttendanceType[];
  dayTypes: DayType[];
  entryTypes: any[];
  dayType: DayType;
  fillSetting: any;
  reportId: number;
  dayTypeId: number;
  allowRedirect: boolean = true;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;
  s1: Subscription;
  s3: Subscription;

  constructor(
    private fb: UntypedFormBuilder,
    private fillInReportService: FillInReportService,
    private route: ActivatedRoute,
    private router: Router,
    private dayReportsService: DayReportsService,
    private matDialog: MatDialog,
    private translate: TranslateService,
    private authService: AuthenticationService,
    private dialog: DialogService,
    private attendanceService: AttendanceManagementService
  ) {
    this.attendanceService.reportId = +this.route.snapshot.params['id'];
  }

  ngOnInit(): void {
    this.reportId = +this.route.snapshot.paramMap.get('id');
    this.initializeParentForm();
    this.dayReportsService.reportEntries = (this.dayReportForm.get('report_entries') as UntypedFormGroup).get(
      'entries'
    ) as UntypedFormArray;
    this.canFillReport();
    /**
     * This will listen if the employee click on the departure icon then we will know if he want to save his day report as a temporary or complete saving mode.
     */
    this.s3 = this.attendanceService.departure$.pipe().subscribe(report => {
      if (report) {
        this.dialog
          .openDialog(DepartureConfirmComponent, {
            size: 's',
          })
          .subscribe(res => {
            if (res === 'save') this.temporarySaveReport(true);
            else if (res === 'completeSave') {
              this.finalSaveReport(true);
            }
          });
      }
    });
  }

  attendanceControl() {
    return this.dayReportForm.get('report_types').get('attendance_status');
  }

  ngOnDestroy(): void {
    this.attendanceService.departure$.next(null);
    this.s3.unsubscribe();
  }

  getTime() {
    return this.dayReportForm.get('report_time_date') as UntypedFormGroup;
  }

  getFieldValue(field: string) {
    return this.dayReportForm.get('report_time_date').get(field).value;
  }

  /**
   *
   * @param event
   * @returns boolean value to know if its disabled or not if the work instructions start = end that is mean he can not set the come and leave times.
   * always return false
   */
  checkIfDisabled(event?: Event): boolean {
    const wi = this.fillSetting.workInstruction;
    if (wi.starts_at === wi.ends_at) {
      if (event) event.stopPropagation();
      return true;
    } else {
      return false;
    }
  }

  initializeParentForm() {
    const fb = this.fb;
    this.dayReportForm = fb.group({
      report_time_date: fb.group({
        actual_arrival: [null],
        actual_departure: [null],
        edit_arrival: [null, [Validators.required]],
        edit_departure: [null, [Validators.required]],
      }),
      report_types: fb.group({
        day_type_id: [null, [Validators.required]],
        attendance_status: [null, [Validators.required]],
        day_types: [null, [Validators.required]],
        leave_directly: [null],
        come_directly: [null],
        near_prefecture_trip: [false],
        far_prefecture_trip: [false],
        same_prefecture_trip: [false],
        private_meetings: [0],
        special_tasks: [0],
        night_shift_allowance: [false],
      }),
      report_notes: fb.group({
        note: [null, [(control: AbstractControl) => FieldLengthValidator.maxNotRequired(control, 200)]],
      }),
      report_entries: fb.group({
        entries: fb.array([]),
      }),
    });
  }

  canFillReport() {
    const year = this.route.snapshot.queryParamMap.get('year');
    const month = this.route.snapshot.queryParamMap.get('month');
    const day = this.route.snapshot.queryParamMap.get('day');
    const id = +this.route.snapshot.paramMap.get('id');
    const _self = this;
    this.dayReportsService.canFillDayReport([year, month, day], id, true).subscribe({
      next: res => {
        this.fillExistingReport(id);
      },
      error: err => {
        _self.allowRedirect = false;
        _self.backToCalender();
      },
    });
  }

  /**
   * This is for fill employee day report by getting the data from the Endpoint and patch it the day report form "dayReportForm"
   * @param repId the report id should be passed to know the report that will be filled.
   */
  fillExistingReport(repId: number) {
    this.fillInReportService.getExistingReport(repId).subscribe(res => {
      this.fillSetting = res.data;
      this.dayType = this.fillSetting.workInstruction.dayType;
      this.isToday = this.fillSetting.is_today;
      this.dayTypes = res.data.overTimeSetting.day_types;
      this.entryTypes = res.data.report_entries;
      this.attendanceTypes = res.attendanceTypes;
      const projects = (res.data['report_entries'].projects as EntryType[]) || [];
      const breaks = (res.data['report_entries'].breaks as EntryType[]) || [];
      this.dayReportForm.patchValue({
        report_time_date: res.data['report_time_date'],
        report_types: {
          ...res.data['report_types'],
          private_meetings:
            res.data['report_types'].private_meetings != null ? res.data['report_types'].private_meetings : 0,
          special_tasks: res.data['report_types'].special_tasks != null ? res.data['report_types'].special_tasks : 0,
          day_type_id: res.data.workInstruction.dayType.id,
          attendance_status: res.data['report_types'].attendance_status?.id
            ? res.data['report_types'].attendance_status?.id
            : this.attendanceTypes[0].id,
        },
        report_notes: res.data['report_notes'],
      });
      let entries = [...projects, ...breaks];
      entries.sort((a: any, b: any) => {
        return a.starts_at - b.starts_at;
      });
      entries.forEach(entry => {
        ((this.dayReportForm.get('report_entries') as UntypedFormGroup).get('entries') as UntypedFormArray).push(
          this.fb.group({
            model: [entry.model_type],
            model_id: [entry.model_id, [Validators.required]],
            model_object: [entry.model_object, [Validators.required]],
            project_type: [entry.project_type],
            id: [entry.id],
            name: [entry.name, [Validators.required]],
            ends_at: [entry.ends_at, [Validators.required]],
            starts_at: [entry.starts_at, [Validators.required]],
            color: [entry.color],
            canEditEntry: [entry?.canEditEntry],
          })
        );
      });
    });
  }

  backToCalender() {
    this.router.navigateByUrl(
      `${availableRoutes.layout}/${availableRoutes.employeeTimeManagement}/${availableRoutes.listOfDayReport}`
    );
  }

  /**
   * This is for temporary saving the employee day report
   * @param withDeparture if this was ture that's mean the employe temporary save his report by clicking on departure icon and choose save.
   */
  temporarySaveReport(withDeparture?: boolean) {
    let report = this.equipToPost();
    this.fillInReportService.temporarySaveReport(report, withDeparture).subscribe({
      next: res => {
        if (res.data.id === this.authService.attendanceTime.getValue()?.id) {
          this.authService.attendanceTime.next(res.data);
        }
        const report = res.data;
        if (report.is_real_save === 1) return;
        this.allowRedirect = false;
        this.matDialog.closeAll();
        this.router.navigate([`/${availableRoutes.layout}/${availableRoutes.employeeTimeManagement}`]);
      },
    });
  }

  getAttendanceStatus() {
    return this.getFormGroup('report_types').get('attendance_status') as UntypedFormControl;
  }

  getFormGroup(field: string) {
    return this.dayReportForm.get(field) as UntypedFormGroup;
  }

  realSaveReport() {
    this.checkIfHaveEntries();
  }

  /**
   * check the report if dose not has any entry then a dialog will appear to confirm the save transaction.
   * @returns Nothing
   */
  checkIfHaveEntries() {
    if (!this.checkAttendanceStatusIfHoliday()) {
      if (!this.checkIfDisabled() && this.checkTimesValue()) return;
    }

    if (this.getFormGroup('report_entries').get('entries').value.length === 0) {
      this.dialog
        .openDialog(ConfirmSaveReportComponent, {
          size: 's',
        })
        .subscribe((result: string) => {
          if (result === 'save') this.finalSaveReport();
          else this.matDialog.closeAll();
        });
    } else {
      this.finalSaveReport();
    }
  }

  /**
   * This is for final saving the employee day report
   * @param withDeparture if this was ture that's mean the employe final save his report by clicking on departure icon and choose complete.
   */
  finalSaveReport(withDeparture?: boolean) {
    if (!this.checkAttendanceStatusIfHoliday()) {
      if (!this.checkIfDisabled() && this.checkTimesValue() && !withDeparture) return;
    }
    if (this.checkDepartureTime()) return;
    this.fillInReportService.realSaveReport(this.equipToPost(), withDeparture).subscribe({
      next: res => {
        if (res.data.id === this.authService.attendanceTime.getValue()?.id)
          this.authService.attendanceTime.next(res.data);
        const report = res.data;
        this.allowRedirect = false;
        this.matDialog.closeAll();
        this.router.navigateByUrl(
          `${availableRoutes.layout}/${availableRoutes.employeeTimeManagement}/${availableRoutes.listOfDayReport}/day-report-summary/${report.id}`
        );
      },
    });
  }

  checkTimesValue() {
    return this.getFieldValue('edit_arrival') === null || this.getFieldValue('edit_departure') === null;
  }
  checkDepartureTime() {
    const arr = this.dayReportForm.get('report_entries').get('entries') as UntypedFormArray;
    const ends_at = arr?.value[arr.length - 1]?.ends_at;
    const edit_departure = this.dayReportForm.get('report_time_date').get('edit_departure').value;
    return ends_at > edit_departure ? true : false;
  }
  checkAttendanceStatusIfHoliday() {
    let isHoliday = this.attendanceTypes.find(type => {
      return type.id === this.getAttendanceStatus().value;
    }).is_holiday;
    return (
      (this.getAttendanceStatus().value === 2 || isHoliday) &&
      (this.getFieldValue('edit_arrival') == null &&
        this.getFieldValue('actual_arrival') == null &&
        this.getFieldValue('actual_departure') == null &&
        this.getFieldValue('edit_departure')) == null
    );
  }

  /**
   *  Just a helper to make up the shape of the attributes and make it ready to post to the API Endpoint
   * @returns Employee report after make up his attributes and make it ready to post to the API Endpoint.
   */
  equipToPost() {
    const report: ReportForm = this.dayReportForm.getRawValue();
    let reportObj = {
      note: report.report_notes.note,
      entries: report.report_entries.entries,
      ...report.report_time_date,
      ...report.report_types,
      id: this.reportId,
    };
    // if (this.checkAttendanceStatusIfHoliday()) {
    //   ['entries', 'actual_arrival', 'actual_departure', 'edit_arrival', 'edit_departure'].forEach(value => {
    //     delete reportObj[value];
    //   });
    // }
    return reportObj as DayReport;
  }

  /**
   * This is for make sure if you will navigate away the fillin day report page then a popup confirm will appear to make sure the entered data will be lost if the employee did not save it.
   * @returns boolean value to know if the employee navigate away from Day report page.
   * note that this is form this gurad file (can-deactivate.guard.ts).
   */
  canDeactivate(): boolean {
    if (this.allowRedirect) {
      let confirmLeave = confirm(this.translate.instant(`${this.translationAccess}.confirm-leave-msg`));
      if (!confirmLeave) return false;
      else {
        if (!this.fillSetting?.report_types?.need_work_instruction && !this.fillSetting.is_filled)
          this.fillInReportService.deleteReport(this.fillSetting.id).subscribe();
      }
      // if (!this.fillSetting?.report_types?.need_work_instruction && !this.fillSetting.is_filled)
      //   this.fillInReportService.deleteReport(this.fillSetting.id).subscribe();
      return confirmLeave;
    } else return true;
  }
}
