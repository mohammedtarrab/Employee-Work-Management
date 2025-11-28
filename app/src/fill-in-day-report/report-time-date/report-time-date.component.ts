import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, FormGroupDirective } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { EntryType } from '../../interfaces/overtime/entry-type.interface';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { Subscription, skip, take } from 'rxjs';
@Component({
  selector: 'app-report-time-date',
  templateUrl: './report-time-date.component.html',
  styleUrls: ['./report-time-date.component.scss'],
})
/**
 * This class responsible for edit arrival & departure times.
 */
export class ReportTimeDateComponent implements OnInit, OnDestroy, OnChanges {
  @Input() formGroupName!: string;
  @Input() report;
  @Input() attendanceControl: any;
  @Input() disableCard: boolean = false;
  attendanceTime;
  workInstructions: { starts_at: number; ends_at: number };
  slotTime: number;
  timeStep: number;
  timeDateForm!: UntypedFormGroup;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;
  actualArrival: string;
  actualDeparture: string;
  currentDate: string;
  invalidTime: boolean = false;
  departureBug: boolean = false;
  sub: Subscription;
  sub2: Subscription;
  sub3: Subscription;
  sub4: Subscription;
  sub5: Subscription;

  constructor(
    private rootFormGroup: FormGroupDirective,
    public translate: TranslateService,
    private auth: AuthenticationService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.initCard();
    /**
     * This is for listen to edit_arrival & edit_departure times and who the messages and warnings depending on the following validations inside the subscriptions.
     */
    this.sub = this.timeDateForm.valueChanges.subscribe(value => {
      const entries: EntryType[] = this.timeDateForm.parent?.value?.report_entries?.entries || [];
      if (typeof value.edit_departure === 'number' && value.edit_arrival >= value.edit_departure)
        this.invalidTime = true;
      if (typeof value.edit_departure == 'number' && value.edit_departure < entries[entries.length - 1]?.ends_at) {
        this.departureBug = true;
      } else {
        this.invalidTime = false;
        this.departureBug = false;
      }
    });

    /**
     * this is for watching the actual_arrival & actual_departure and ciel of edit_arrival & edit_departure times then patch it to the dayReportForm.
     * notice that it will listen only to the changes except the first one by using skip(1).
     */
    this.sub2 = this.auth.attendanceTime.pipe(skip(1)).subscribe(attendance => {
      if (attendance && attendance?.id == this.report?.id) {
        this.geTimeDateControl('actual_arrival').setValue(attendance.actual_arrival);
        this.geTimeDateControl('actual_departure').setValue(attendance.actual_departure);
        this.geTimeDateControl('edit_arrival').setValue(attendance.edit_arrival);
        this.geTimeDateControl('edit_departure').setValue(attendance.edit_departure);
        if (
          typeof attendance?.actual_arrival === 'number' &&
          typeof this.geTimeDateControl('edit_arrival').value !== 'number'
        ) {
          this.geTimeDateControl('edit_arrival').setValue(
            this.customCeilTime(
              this.timeStep,
              typeof attendance?.edit_arrival === 'number' ? attendance?.edit_arrival : attendance?.actual_arrival
            )
          );
        }
        if (
          typeof attendance?.actual_departure === 'number' &&
          typeof this.geTimeDateControl('edit_departure').value !== 'number'
        )
          this.geTimeDateControl('edit_departure').setValue(
            this.customCeilTime(
              this.timeStep,
              typeof attendance?.edit_departure === 'number' ? attendance?.edit_departure : attendance?.actual_departure
            )
          );
      }
    });

    /**
     * This is for listen to the attendance time changes.
     */
    this.sub3 = this.auth.attendanceTime.subscribe(attendance => {
      if (attendance && attendance?.id == this.report?.id) this.attendanceTime = attendance;
    });

    /**
     * this is for watching the actual_arrival & actual_departure and ciel of edit_arrival & edit_departure times then patch it to the dayReportForm.
     * notice that it will listen only to the first change by using take(1).
     */
    this.sub5 = this.auth.attendanceTime.pipe(take(1)).subscribe(attendance => {
      if (attendance && attendance?.id == this.report?.id) {
        this.geTimeDateControl('actual_arrival').setValue(attendance.actual_arrival, { emitEvent: false });
        this.geTimeDateControl('actual_departure').setValue(attendance.actual_departure, { emitEvent: false });
        this.geTimeDateControl('edit_arrival').setValue(attendance.edit_arrival, { emitEvent: false });
        this.geTimeDateControl('edit_departure').setValue(attendance.edit_departure, { emitEvent: false });
        if (
          typeof attendance?.actual_arrival === 'number' &&
          typeof this.geTimeDateControl('edit_arrival').value !== 'number'
        ) {
          this.geTimeDateControl('edit_arrival').setValue(
            this.customCeilTime(
              this.timeStep,
              typeof attendance?.edit_arrival === 'number' ? attendance?.edit_arrival : attendance?.actual_arrival
            ),
            { emitEvent: false }
          );
        }

        if (
          typeof attendance?.actual_departure === 'number' &&
          typeof this.geTimeDateControl('edit_departure').value !== 'number'
        )
          this.geTimeDateControl('edit_departure').setValue(
            this.customCeilTime(
              this.timeStep,
              typeof attendance?.edit_departure === 'number' ? attendance?.edit_departure : attendance?.actual_departure
            ),
            { emitEvent: false }
          );
      }
    });
  }

  /**
   * Get time and date attributes to show it in the Time Settings card.
   */
  initCard() {
    const setting = this.report.overTimeSetting.over_time_setting;
    this.workInstructions = this.report.workInstruction
      ? this.report.workInstruction
      : { starts_at: setting.day_start, ends_at: setting.day_end };
    this.slotTime = setting.slot_time;
    this.timeStep = setting.attendance_step;
    this.currentDate = this.report.date;
    this.timeDateForm = this.rootFormGroup.control?.get(this.formGroupName) as UntypedFormGroup;
  }

  /**
   * check if the employee Start his current day report.
   * @returns boolean.
   */
  checkIfNotStart(): boolean {
    if (typeof this.getTimeDateValue('actual_arrival') == 'number') return true;
    return false;
  }

  /**
   * Check if the employee has edit arrival time or not.
   * @returns boolean
   */
  checkIfDeparture(): boolean {
    return this.getTimeDateValue('edit_arrival') === null;
  }

  /**
   *
   * @param field field name
   * @returns form control field
   */
  geTimeDateControl(field: string) {
    return this.timeDateForm.get(field) as UntypedFormControl;
  }

  getTimeDateValue(field: string): number {
    return this.geTimeDateControl(field).value;
  }

  /**
   * Actual arrival time checker.
   * @returns boolean that explains if the Actual arrival time exisits or not.
   */
  getActualArrival() {
    return typeof this.geTimeDateControl('actual_arrival').value !== 'number';
  }

  /**
   * Responsible for apply ceil on times.
   * @param slotTime the time slot determined by overtime setting page in (Time Settings card).
   * @param time the time like (edit_arrival, edit_departure) you want to apply ceil on it.
   * @returns the time value that we will apply ceil on it.
   */
  customCeilTime(slotTime: number, time: number): number {
    const timeArr = time.toString().split('.');
    const minutes = time % 1;
    let floatTime = +timeArr[0] * 1.0;
    const closest = (Math.ceil(minutes / slotTime) * slotTime) % 60;
    floatTime += closest;
    if (minutes !== 0 && closest === 0) floatTime++;
    return floatTime;
  }

  /**
   * Unsubscribe from all this component subscriptions.
   */
  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.sub2?.unsubscribe();
    this.sub3?.unsubscribe();
    this.sub4?.unsubscribe();
    this.sub5?.unsubscribe();
  }
}
