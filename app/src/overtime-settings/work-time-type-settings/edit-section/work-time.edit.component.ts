import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { NumberValidator } from 'src/app/shared/validators/must-number';
import { WhiteSpaceValidator } from 'src/app/shared/validators/whiteSpace.validator';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';
import { workTimeTypeColors } from '../../../shared/constants/work-time-type-colors';
import { Subscription, skip } from 'rxjs';

@Component({
  selector: 'm4-work-edit-section',
  templateUrl: './work-time.edit.component.html',
  styleUrls: ['./work-time.edit.component.scss'],
})
export class WorkTimeTypesEditComponent implements OnInit {
  @ViewChild('workTimeTypeContainer') workTimeTypeContainer: ElementRef;
  sub: Subscription;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  workTimeTypeSettingsForm: UntypedFormGroup;
  workTimeTypeColors = workTimeTypeColors;

  /**
   * Gets the `workTimeTypes` as an UntypedFormArray.
   */
  get workTimeTypes(): UntypedFormArray {
    return this.workTimeTypeSettingsForm.get('workTimeTypes') as UntypedFormArray;
  }

  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
    private detect: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.workTimeTypeSettingsForm = this.fb.group({
      workTimeTypes: this.fb.array([]),
      workTimeTypesDelete: [[]],
    });

    // Initialize the form with existing work time types if available
    if (this.overTime.overtimeData?.work_time_types) {
      let work_time_type = this.overTime.overtimeData?.work_time_types;
      for (let i = 0; i < work_time_type.length; i++) {
        let newWork = this.newWorkTimeType();
        newWork.patchValue(work_time_type[i]);
        this.workTimeTypes.push(newWork);
      }
      // Disable extra_percentage for the first work time type
      this.workTimeTypes.at(0)?.get('extra_percentage')?.disable();
    }

    // Subscribe to changes in work types to fill the workTimeTypes array.
    this.sub = this.overTime.workType$.pipe(skip(1)).subscribe(attendanceTypes => {
      this.workTimeTypes.clear();
      this.workTimeTypes.setValue([]);
      for (let i = 0; i < attendanceTypes.length; i++) {
        let type = this.newWorkTimeType();
        type.patchValue(attendanceTypes[i]);
        this.workTimeTypes.push(type);
      }
    });
  }

  /**
   * Gets the form field by name.
   * @param {string} field - The name of the form field.
   * @returns {UntypedFormControl} The UntypedFormControl associated with the given field name.
   */
  FormField(field: string): UntypedFormControl {
    return this.workTimeTypeSettingsForm.get(field) as UntypedFormControl;
  }

  /**
   * Gets an array of work time types controls.
   * @returns {UntypedFormGroup[]} An array of UntypedFormGroup representing work time types.
   */
  get workTimeTypesControls(): UntypedFormGroup[] {
    return (this.workTimeTypes as UntypedFormArray).controls as UntypedFormGroup[];
  }

  /**
   * Gets the form field value at the specified index.
   * @param {number} index - The index of the work time type.
   * @param {string} field - The name of the field to retrieve.
   * @returns {any} The value of the specified field in the work time type at the given index.
   */
  getField(index: number, field: string): any {
    return this.workTimeTypesControls[index].get(field)?.value;
  }

  /**
   * Adds a new work time type to the form then scroll to the bottom of the card.
   */
  addNewWorkTimeType(): void {
    this.workTimeTypes.push(this.newWorkTimeType());
    this.detect.detectChanges();
    this.workTimeTypes.at(0).get('extra_percentage').disable();
    this.workTimeTypes.at(0).get('work_type')?.setValue(1);
    this.overTime.scrollToBottom(this.workTimeTypeContainer);
  }

  /**
   * Validates the unqiue constains for the 'name_id' field on typing  when we add a new one.
   */
  validateId(): void {
    this.overTime.typing(this.workTimeTypes, 'name_id');
  }

  /**
   * Validates the unqiue constains for the 'title' field on typing  when we add a new one.
   */
  validateTitle(): void {
    this.overTime.typing(this.workTimeTypes, 'title');
  }

  /**
   * Creates a new UntypedFormGroup representing a work time type.
   * @returns {UntypedFormGroup} The new UntypedFormGroup representing a work time type.
   */
  newWorkTimeType(): UntypedFormGroup {
    return this.fb.group({
      id: [''],
      name_id: ['', [Validators.required, WhiteSpaceValidator.noWhiteSpace, c => FieldLengthValidator.max(c, 2)]],
      title: ['', [Validators.required, WhiteSpaceValidator.noWhiteSpace, FieldLengthValidator.max]],
      work_type: [2, [Validators.required, WhiteSpaceValidator.noWhiteSpace]],
      color: [null, [Validators.required]],
      extra_percentage: [
        0,
        [
          Validators.required,
          Validators.min(0),
          Validators.max(100),
          NumberValidator.floatValidator,
          WhiteSpaceValidator.noWhiteSpace,
        ],
      ],
      description: ['', [c => FieldLengthValidator.maxNotRequired(c, 50)]],
      is_used: [false],
    });
  }

  /**
   * Deletes a work time type at the specified index.
   * @param {number} index - The index of the work time type to delete.
   */
  deleteWorkTimeType(index: number): void {
    if (this.workTimeTypesControls[index].value?.is_used) return;
    if (!this.workTimeTypesControls[index].value?.id) this.workTimeTypes.removeAt(index);
    else {
      let ids = this.FormField('workTimeTypesDelete').value;
      (ids as Array<number>).push(this.workTimeTypesControls[index].value?.id);
      this.FormField('workTimeTypesDelete').setValue(ids);
      this.workTimeTypes.removeAt(index);
    }
    this.overTime.checkValueUnique(this.workTimeTypes, 'name_id');
    this.overTime.checkValueUnique(this.workTimeTypes, 'title');
  }

  /**
   * Saves changes made to work time types.
   */
  save(): void {
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res === true) {
        if (this.workTimeTypeSettingsForm.value.workTimeTypes[0]) {
          this.workTimeTypeSettingsForm.value.workTimeTypes[0]['extra_percentage'] = 0;
        }
        this.overTime.editWorkTimeType(this.workTimeTypeSettingsForm.value);
      }
    });
  }
}
