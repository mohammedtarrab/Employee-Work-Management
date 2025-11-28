import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControlOptions,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { WorkTime } from 'src/app/modules/employee-work-management/interfaces/overtime/work-time-type.interface';
import { OverTimePage } from 'src/app/modules/employee-work-management/overtime-settings/overtime-settings.listener.component';
import { RangValidator } from '../../day-type-timeline/range.validator';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-time-slot',
  templateUrl: './add-time-slot.component.html',
  styleUrls: ['./add-time-slot.component.scss'],
  providers: [RangValidator],
})
export class AddTimeSlotComponent implements OnInit, OnDestroy {
  timeSlotForm: UntypedFormGroup;
  selectedTimeSlot: TimeSlot;
  workTimeTypes: WorkTime[];
  showIsUsed = false;
  seqValidity = false;
  sub1: Subscription;
  sub2: Subscription;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { workTimeTypesForm: UntypedFormArray; timeSlotIndex: number; workTimeTypes: any },
    private fb: UntypedFormBuilder,
    private dialogRef: MatDialogRef<AddTimeSlotComponent>,
    public overtime: OverTimePage,
    private validator: RangValidator
  ) {}

  ngOnInit(): void {
    this.getWorkTimeTypes();
    this.getCurrentSlotValues();
    this.buildForm();
  }

  getWorkTimeTypes() {
    this.workTimeTypes = this.overtime.overtimeData?.work_time_types;
  }

  getStartDay() {
    return this.overtime.day_start;
  }

  getEndDay() {
    return this.overtime.day_end;
  }

  getSlot() {
    return this.overtime.slot_time;
  }

  getCurrentSlotValues() {
    const timeSlots = this.data.workTimeTypesForm.value;
    if (this.data.timeSlotIndex >= 0) this.selectedTimeSlot = timeSlots[this.data.timeSlotIndex];
  }

  buildForm() {
    this.timeSlotForm = this.fb.group(
      {
        work_time_type_id: [
          this.selectedTimeSlot?.work_time_type_id
            ? this.selectedTimeSlot.work_time_type_id
            : this.workTimeTypes && this.workTimeTypes[0]?.id,
          [Validators.required],
        ],
        starts_at: [
          typeof this.selectedTimeSlot?.starts_at === 'number' ? this.selectedTimeSlot?.starts_at : '',
          [Validators.required],
        ],
        ends_at: [
          typeof this.selectedTimeSlot?.ends_at === 'number' ? this.selectedTimeSlot.ends_at : '',
          [Validators.required],
        ],
      },
      {
        validator: this.validator.applyValid('starts_at', 'ends_at', true, true),
      } as AbstractControlOptions
    );

    this.sub1 = this.getControl('starts_at').valueChanges.subscribe(res => {
      this.seqValidity = this.getSeqValidity();
    });
    this.sub2 = this.getControl('ends_at').valueChanges.subscribe(res => {
      this.seqValidity = this.getSeqValidity();
    });
  }

  /**
   * Checks the validity of the sequence to avoid the conflict and displays a message if the form is not valid.
   * @returns {boolean} - Whether the form is valid by checking start and end constrains of slot.
   */
  getSeqValidity() {
    const exist: boolean = this.selectedTimeSlot === undefined ? true : false;
    let slot = {
      starts_at: this.timeSlotForm.get('starts_at').value,
      ends_at: this.timeSlotForm.get('ends_at').value,
      work_time_type_id: this.timeSlotForm.get('work_time_type_id').value,
    };
    const copyWorkTimeTypesArray = JSON.parse(JSON.stringify(this.data.workTimeTypesForm.value));
    /** Existing Slot */
    if (exist) copyWorkTimeTypesArray.push(slot);
    /** New Slot */
    if (!exist) copyWorkTimeTypesArray[this.data.timeSlotIndex] = slot;
    /** Validate conflict between Slots */
    if (!this.validateTimeSlot(copyWorkTimeTypesArray)) {
      this.showIsUsed = true;
    } else {
      this.showIsUsed = false;
    }
    return +this.getControl('starts_at').value >= +this.getControl('ends_at').value;
  }

  getWorkTimeTypesFormGroup(): UntypedFormGroup {
    return this.data.workTimeTypesForm.at(this.data.timeSlotIndex) as UntypedFormGroup;
  }

  getControl(field: string): UntypedFormControl {
    return this.timeSlotForm?.get(field) as UntypedFormControl;
  }

  /**
   * Pushs a new slots or Patches to update an existing slot.
   * All of that done after validate the conflicting of the slots.
   * @returns Nothing
   */
  saveTimeSlot() {
    const exist: boolean = this.selectedTimeSlot === undefined ? true : false;
    const copyWorkTimeTypesArray = JSON.parse(JSON.stringify(this.data.workTimeTypesForm.value));
    if (exist) copyWorkTimeTypesArray.push(this.timeSlotForm.value);
    if (!exist) copyWorkTimeTypesArray[this.data.timeSlotIndex] = this.timeSlotForm.value;
    if (copyWorkTimeTypesArray[0].ends_at === copyWorkTimeTypesArray[0].starts_at) {
      return;
    }
    if (!this.validateTimeSlot(copyWorkTimeTypesArray)) {
      this.showIsUsed = true;
      return;
    } else {
      this.showIsUsed = false;
    }
    exist ? this.pushNewSlot(this.data.workTimeTypesForm) : this.patchSlot(this.getWorkTimeTypesFormGroup());
    this.sortTimeSlots();
    this.closeDialog();
  }

  /**
   * Add new slot.
   * @param form Slot formGroup you want to push and add.
   */
  pushNewSlot(form: UntypedFormArray) {
    const selected: WorkTime = this.getSelectedWorkTimeType();
    form.push(
      this.fb.group({
        id: null,
        work_time_type_id: this.getControl('work_time_type_id').value,
        starts_at: this.getControl('starts_at').value,
        ends_at: this.getControl('ends_at').value,
        title: selected.title,
        color: selected.color,
        name_id: selected.name_id,
        extra_percentage: selected.extra_percentage,
        work_type: selected.work_type,
        description: selected.description || '',
      })
    );
  }
  /**
   * Edit existing slot.
   * @param form Slot formGroup you want to patch and update.
   */
  patchSlot(form: UntypedFormGroup) {
    const selected: WorkTime = this.getSelectedWorkTimeType();
    form.patchValue({
      id: selected.id,
      work_time_type_id: this.getControl('work_time_type_id').value,
      starts_at: this.getControl('starts_at').value,
      ends_at: this.getControl('ends_at').value,
      title: selected.title,
      color: selected.color,
      name_id: selected.name_id,
      extra_percentage: selected.extra_percentage,
      work_type: selected.work_type,
      description: selected.description || '',
    });
  }

  /**
   *
   */
  sortTimeSlots() {
    let x = this.data.workTimeTypesForm?.value;
    x?.sort((a: any, b: any) => {
      return a.starts_at - b.starts_at;
    });
    this.data.workTimeTypesForm.setValue(x, { emitEvent: true });
  }
  /**
   * Gets the selected work time type based on the value of the 'work_time_type_id' form control.
   * @returns {WorkTime} - The selected work time type.
   */
  getSelectedWorkTimeType(): WorkTime {
    let selectedWorkTimeType: WorkTime;
    this.workTimeTypes.forEach(w => {
      if (w.id === this.getControl('work_time_type_id').value) {
        selectedWorkTimeType = w;
      }
    });
    return selectedWorkTimeType;
  }

  /**
   * Validates the time slot to ensure there are no overlaps with existing time slots.
   * @param {TimeSlot[]} workTimeTypes - Array of time slots to validate.
   * @returns {boolean} - Whether the time slot is valid (no overlaps).
   */
  validateTimeSlot(workTimeTypes: TimeSlot[]): boolean {
    let valid = true;
    for (let i = 0; i < workTimeTypes.length; i++) {
      const timeSlot = workTimeTypes[i];
      for (let j = 0; j < workTimeTypes.length; j++) {
        if (i === j) {
          continue;
        }
        const secondTimeSlot = workTimeTypes[j];
        const startInTimeSlot =
          timeSlot.starts_at > secondTimeSlot.starts_at && timeSlot.starts_at < secondTimeSlot.ends_at;
        const endInTimeSlot = timeSlot.ends_at > secondTimeSlot.starts_at && timeSlot.ends_at < secondTimeSlot.ends_at;
        const sameTimeTimeSlot =
          timeSlot.ends_at === secondTimeSlot.ends_at && timeSlot.starts_at === secondTimeSlot.starts_at;
        if (startInTimeSlot || endInTimeSlot || sameTimeTimeSlot) {
          valid = false;
        }
      }
    }
    return valid;
  }

  closeDialog() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.sub1?.unsubscribe();
    this.sub2?.unsubscribe();
  }
}
