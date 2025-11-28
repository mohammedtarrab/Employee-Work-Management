import { Injectable } from '@angular/core';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { TranslateService } from '@ngx-translate/core';
import { EditModeSingleTon } from 'src/app/shared/services/edit-mode-single';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { Response } from 'src/app/shared/interfaces/response.interface';
import { OverTime } from '../interfaces/overtime/overtime.interface';
import { DatesSetting } from '../interfaces/overtime/dates-settings.interface';
import { WorkTime, WorkTimeAfterEdit, WorkTimeEdit } from '../interfaces/overtime/work-time-type.interface';
import { EntryType, EntryTypeEdit } from '../interfaces/overtime/entry-type.interface';
import { BehaviorSubject } from 'rxjs';
import { DayType } from '../interfaces/overtime/day-type.interface';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { permissions } from 'src/app/core/constants/permissions';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { SaveChangesComponent } from '../shared/dialogs/save-changes-report';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AttendanceType } from '../interfaces/overtime/attendance-types.interface';
/**
 * This is the Paren Overtime settings page (singleton) that we've inherited from it in the child pages
 */
@Injectable({
  providedIn: 'root',
})
export class OverTimePage extends EditModeSingleTon {
  dayType = new BehaviorSubject<DayType[]>([]);
  entryType = new BehaviorSubject<EntryType[]>([]);
  workType$ = new BehaviorSubject<WorkTime[]>([]);
  attendanceType$ = new BehaviorSubject<AttendanceType[]>([]);
  timeManager: boolean = false;
  overtimeData: OverTime;
  endMonthDays = [];
  payDays = [];
  months = [];
  startTime = [];
  slots = [
    { show: 15, real: 0.25 },
    { show: 30, real: 0.5 },
    { show: 60, real: 1 },
  ];
  workSteps = [
    { show: 15, real: 0.25 },
    { show: 30, real: 0.5 },
    { show: 60, real: 1 },
  ];
  attendanceSteps = [
    { show: 15, real: 0.25 },
    { show: 30, real: 0.5 },
    { show: 60, real: 1 },
  ];
  work_type = {
    1: 'regular',
    // 2: 'overtime',
    // 3: 'night',
  };
  show_work_type = {
    1: 'regular',
    2: 'overtime',
    3: 'night',
  };
  other_work_type = {
    2: 'overtime',
    3: 'night',
  };

  constructor(
    public notifyChild: notifierService,
    public translateChild: TranslateService,
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService,
    private auth: AuthenticationService,
    private dialog: DialogService,
    private authService: AuthenticationService
  ) {
    super(notifyChild, translateChild);
    for (let i = 1; i <= 27; i++) {
      this.endMonthDays.push(String(i));
    }
    for (let i = 1; i <= 31; i++) {
      this.payDays.push(String(i));
    }
    for (let i = 1; i <= 12; i++) {
      this.months.push(String(i));
    }
    for (let i = 0; i <= 23; i++) {
      this.startTime.push(String(i));
    }
    this.authService.user.subscribe(() => (this.timeManager = this.isTimeManager()));
  }

  /**
   * Getters region for make the fetching process more easly.
   */
  get day_start() {
    return this.overtimeData?.over_time_setting?.day_start;
  }

  get day_end() {
    return this.overtimeData?.over_time_setting?.day_end;
  }

  get slot_time() {
    return this.overtimeData?.over_time_setting?.slot_time;
  }

  get work_step() {
    return this.overtimeData?.over_time_setting?.work_step;
  }

  get month_end_day() {
    return this.overtimeData?.over_time_setting?.month_end_day;
  }

  get pay_day() {
    return this.overtimeData?.over_time_setting?.pay_day;
  }

  get year_end_month() {
    return this.overtimeData?.over_time_setting?.year_end_month;
  }

  get attendance_step() {
    return this.overtimeData?.over_time_setting?.attendance_step;
  }

  get start_work_instruction() {
    return this.overtimeData?.work_instruction_settings.start_time;
  }

  get end_work_instruction() {
    return this.overtimeData?.work_instruction_settings.end_time;
  }

  get attendance_types() {
    return this.overtimeData?.attendance_types;
  }

  /**
   * Manage the edit mode for cards.
   * @param cardName you want to open its edit mode.
   * @param isSuperVisor role checker
   * @returns Nothing.
   */
  override openEditMode(cardName: string, isSuperVisor: boolean = false) {
    if ((!this.isTimeManager() && !isSuperVisor) || (isSuperVisor && !this.isTimeSupervisor() && !this.isTimeManager()))
      return;
    if (!this.overtimeData?.over_time_setting) {
      this.getOverTime(cardName);
      return;
    }
    if (this.currentCardOpened === 'newDay') {
      this.notifyMessage();
      return;
    }
    super.openEditMode(cardName);
  }

  /** Shows card already opened notify message */
  notifyMessage() {
    this.notifyChild.showNotification(this.translateChild.instant('notification.already-edit-opened'));
  }

  /**
   * A confirmation dialog when savign the card data changes.
   * @returns Observable to subsribe to the confirmation dialog.
   */
  saveChangesDialog() {
    return this.dialog.openDialog(SaveChangesComponent, {
      width: '30%',
      height: '30vh',
      panelClass: 'custom-dialog-container',
      backdropClass: 'backdropBackground',
    });
  }

  /**
   * Checks the timline filled with 24 hours or not to show notify message.
   * @param array represents the work time types.
   * @returns boolean to know if filled with 24 or not.
   */
  checkFullTime(array: WorkTime[]) {
    let sum = 0;
    array.map(item => (sum += item.ends_at - item.starts_at));
    if (sum === 24) {
      return true;
    } else {
      this.notifyChild.showNotification(
        this.translateChild.instant(
          availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings + '.not-full'
        )
      );
      return false;
    }
  }

  /**
   * Gets the overtime page data when open the edit mode.
   * @param openCard card you want to open.
   */
  getOverTime(openCard?: string) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['overtime-setting']);
    this.apiHttpService.get(url).subscribe((overtime: Response<OverTime>) => {
      let workTimeTypes = this.fixWorkTimeTypes(overtime.data.work_time_types);
      overtime.data.work_time_types = workTimeTypes;
      this.overtimeData = overtime.data;
      this.dayType.next(overtime.data.over_time_setting['day_types']);
      this.openEditMode(openCard);
    });
  }

  /**
   * Simply order the workTimeTypes array
   * @param workTimeTypes work time types slots from the timline.
   * @returns the ordered array.
   */
  fixWorkTimeTypes(workTimeTypes: WorkTime[]) {
    for (let i = 0; i < workTimeTypes.length; i++) {
      if (workTimeTypes[i].work_type === 1) {
        [workTimeTypes[0], workTimeTypes[i]] = [workTimeTypes[i], workTimeTypes[0]];
        break;
      }
    }
    return workTimeTypes;
  }

  /**
   * Saves date settings using an HTTP POST request.
   * @param {DatesSetting} datesSettings The date settings to be saved.
   */
  createDateSettings(datesSettings: DatesSetting) {
    // Constructs the URL for saving date settings
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['overtime-setting']);

    // Makes an HTTP POST request to save date settings
    this.apiHttpService.post(url, datesSettings).subscribe((overtime: Response<OverTime>) => {
      // Updates the `overtimeData` property with the retrieved data
      this.overtimeData = overtime.data;

      // Notifies observers about the updated day types
      this.dayType.next(overtime.data.over_time_setting['day_types']);

      // Closes the edit mode after successfully saving date settings
      this.closeEditMode();
    });
  }

  /**
   * Saves settings using an HTTP POST request.
   * @param {DatesSetting} datesSettings The new data to be saved.
   */
  createWorkInstructionsSettings(datesSettings: DatesSetting) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['work-instruction-settings']);
    this.apiHttpService.put(url, datesSettings).subscribe({
      next: (overtime: any) => {
        this.overtimeData.work_instruction_settings = overtime.work_instruction_settings;
        this.closeEditMode();
      },
    });
  }

  /**
   * Saves settings using an HTTP POST request.
   * @param {WorkTimeEdit} workTime The new data to be saved.
   */
  editWorkTimeType(workTime: WorkTimeEdit) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['work-time-type']);
    this.apiHttpService.post(url, workTime).subscribe({
      next: (overtime: WorkTimeAfterEdit) => {
        this.overtimeData.work_time_types = overtime.workTimeType;
        this.dayType.next(overtime.dayTypes);
        this.closeEditMode();
      },
      error: error => {
        if (error.status === 422) {
          if (error.error.data) this.workType$.next(error.error.data);
        }
      },
    });
  }

  /**
   * Saves settings using an HTTP POST request.
   * @param {EntryTypeEdit} entries The new data to be saved.
   */
  editBreaks(entries: EntryTypeEdit) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['break-type']);
    this.apiHttpService.post(url, entries).subscribe({
      next: overtime => {
        this.overtimeData.breaks = overtime.data;
        this.closeEditMode();
      },
      error: error => {
        if (error.status === 422) {
          if (error.error.data) this.entryType.next(error.error.data);
        }
      },
    });
  }
  /**
   * Saves settings using an HTTP POST request.
   * @param {EntryTypeEdit} entries The new data to be saved.
   */
  editAttendanceTypes(entries: EntryTypeEdit) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['attendance-types']);
    this.apiHttpService.post(url, entries).subscribe({
      next: overtime => {
        this.overtimeData.attendance_types = overtime.data;
        this.closeEditMode();
      },
      error: error => {
        if (error.status === 422) {
          if (error.error.data) this.attendanceType$.next(error.error.data);
        }
      },
    });
  }

  /**
   * Edit a day type data.
   * @param formValue the edited data.
   * @param array Work time types array.
   * @returns Observable to suscribe.
   */
  editDayType(formValue, array) {
    if (this.checkFullTime(array)) {
      const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-type', formValue?.id]);
      return this.apiHttpService.put(url, formValue);
    } else {
      return null;
    }
  }

  /**
   * Add a new day type data.
   * @param formValue new Day type data.
   * @param array Work time types data.
   * @returns Observable to suscribe.
   */
  addDayType(formValue, array) {
    if (this.checkFullTime(array)) {
      const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-type']);
      return this.apiHttpService.post(url, formValue);
    } else {
      return null;
    }
  }

  /**
   * For deletes the day types
   * @param id of Day type you want to delete.
   * @returns Observable to suscribe.
   */
  deleteDayType(id: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-type', id]);
    return this.apiHttpService.delete(url);
  }

  /**
   * Just a role checker by checking on the permissions of the current user when do specific actions.
   * @returns Boolean to know the role
   */
  isTimeManager() {
    return this.auth.checkPermission(permissions.m4_edit_day_type);
  }

  /**
   * Just a role checker by checking on the permissions of the current user when do specific actions.
   * @returns Boolean to know the role
   */
  isTimeSupervisor() {
    return this.authService.checkPermission(permissions.m4_confirm_month_report);
  }
}
