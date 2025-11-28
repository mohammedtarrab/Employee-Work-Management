import { Component, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Subscription, skip } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { WhiteSpaceValidator } from 'src/app/shared/validators/whiteSpace.validator';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';

/**
 * Component for editing and managing attendance types.
 * @export
 * @class AttendanceTypesEditComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-attendance-types-edit',
  templateUrl: './attendance-types-edit.component.html',
  styleUrls: ['./attendance-types-edit.component.scss'],
})
export class AttendanceTypesEditComponent implements OnInit {
  accessTranslation: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  attendanceTypesForm: UntypedFormGroup;
  sub: Subscription;

  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage
  ) {}
  public attendanceTypes(): UntypedFormArray {
    return this.attendanceTypesForm.get('attendanceTypes') as UntypedFormArray;
  }

  /**
   * Returns the form array for deleted attendance types.
   * @returns {UntypedFormArray}
   */
  public deletedAttendanceTypes(): UntypedFormArray {
    return this.attendanceTypesForm.get('attendanceTypesDelete') as UntypedFormArray;
  }

  /**
   * Lifecycle hook called after Angular initializes the component.
   */
  ngOnInit(): void {
    this.attendanceTypesForm = this.fb.group({
      attendanceTypes: this.fb.array([]),
      attendanceTypesDelete: [[]],
    });

    /**
     * Push the existing attendance types to the form Array.
     */
    if (this.overTime.overtimeData?.attendance_types) {
      const attendanceTypes = this.overTime.overtimeData?.attendance_types;
      for (let i = 0; i < attendanceTypes.length; i++) {
        let type = this.newAttendanceTypes();
        type.patchValue(attendanceTypes[i]);
        this.attendanceTypes().push(type);
      }
    }
    /**
     * Push the new attendance types when changes to the form Array.
     */
    this.sub = this.overTime.attendanceType$.pipe(skip(1)).subscribe(attendanceTypes => {
      this.attendanceTypes().clear();
      this.attendanceTypesForm.get('attendanceTypes').setValue([]);
      this.attendanceTypesForm.get('attendanceTypesDelete').setValue([]);
      for (let i = 0; i < attendanceTypes.length; i++) {
        let type = this.newAttendanceTypes();
        type.patchValue(attendanceTypes[i]);
        this.attendanceTypes().push(type);
      }
    });
  }

  /**
   * Creates a new attendance types form group.
   * @returns {UntypedFormGroup}
   */
  newAttendanceTypes(): UntypedFormGroup {
    return this.fb.group({
      id: [null],
      name: [
        null,
        [
          Validators.required,
          WhiteSpaceValidator.noWhiteSpace,
          (control: AbstractControl) => FieldLengthValidator.max(control, 50),
        ],
      ],
      is_used: [null],
      is_default: [null],
      is_holiday: [false],
    });
  }

  /**
   * Gets a specific control from the attendance types form array.
   * @param {number} index - The index of the control.
   * @param {string} field - The field name of the control.
   * @returns {AbstractControl}
   */
  getControl(index: number, field: string): AbstractControl {
    return this.attendanceTypes().controls[index].get(field);
  }

  /**
   * Adds a new attendance type to the form array.
   */
  addAttendanceType(): void {
    this.attendanceTypes().push(this.newAttendanceTypes());
  }

  /**
   * Deletes an attendance type from the form array.
   * @param {AbstractControl} control - The control of the attendance type.
   * @param {number} index - The index of the attendance type.
   */
  deleteAttendanceType(control: AbstractControl, index: number): void {
    if (control.value?.is_used || control.value?.is_default) return;
    if (!control.value?.id) this.attendanceTypes().removeAt(index);
    else {
      const ids = this.attendanceTypesForm.get('attendanceTypesDelete').value;
      (ids as Array<number>).push(control.value?.id);
      this.attendanceTypesForm.get('attendanceTypesDelete').setValue(ids);
      this.attendanceTypes().removeAt(index);
    }
  }

  /**
   * Applies the needed unique validaitons to the attendance types on the 'name' field.
   */
  applyType(): void {
    this.overTime.typing(this.attendanceTypes(), 'name');
  }

  /**
   * Saves changes to the attendance types.
   */
  save(): void {
    if (
      this.attendanceTypesForm.get('attendanceTypesDelete').value?.length === 0 &&
      this.attendanceTypesForm.get('attendanceTypes').value?.length === 0
    ) {
      this.overTime.notifyChild.showNotification(
        this.overTime.translateChild.instant(this.accessTranslation + '.stop')
      );
      return;
    }
    this.overTime.saveChangesDialog().subscribe({
      next: res => {
        if (res) this.overTime.editAttendanceTypes(this.attendanceTypesForm.value);
      },
    });
  }
  preventCheckBox($event: Event, control: AbstractControl, index: number) {
    if (control.value?.is_used || control.value?.is_default) {
      $event.preventDefault();
    }
  }
}
