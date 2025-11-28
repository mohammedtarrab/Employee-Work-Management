import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  Validators,
  AbstractControlOptions,
  UntypedFormControl,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { AddTimeSlotComponent } from '../add-time-slot/add-time-slot.component';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { Subscription } from 'rxjs';
import { FillInReportService } from '../../../services/fil-in-report.service';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { Break } from '../../../interfaces/overtime/break.interface';
import { Project } from '../../../interfaces/overtime/project.interface';
import { RangValidator } from '../../day-type-timeline/range.validator';

@Component({
  selector: 'app-add-entry',
  templateUrl: './add-entry.component.html',
  styleUrls: ['./add-entry.component.scss'],
  providers: [RangValidator],
})
export class AddEntryComponent implements OnInit, OnDestroy {
  timeSlotForm: UntypedFormGroup;
  selectedTimeSlot: TimeSlot;
  entryTypes: { projects: any[]; breaks: any[] };
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  m4translationAccess = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;
  model = 'project';
  optionSelectedOfEntry: Project | Break;
  sub$: Subscription;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: {
      config;
      entryTypesForm: UntypedFormArray;
      timeSlotIndex: number;
      entryTypes: { projects: any[]; breaks: any[] };
      unAvailableTimes;
      pins;
    },
    private fb: UntypedFormBuilder,
    private dialogRef: MatDialogRef<AddTimeSlotComponent>,
    private notify: notifierService,
    private fillInReportService: FillInReportService,
    private translate: TranslateService,
    private valid: RangValidator
  ) {}

  ngOnInit(): void {
    this.entryTypes = this.data.entryTypes;
    this.getCurrentSlotValues();
    this.initialize();
    if (!this.timeSlotForm.get('model').value) {
      this.timeSlotForm.get('model').setValue('project');
    }
    this.sub$ = this.timeSlotForm.get('model').valueChanges.subscribe(data => {
      this.timeSlotForm.markAsUntouched();
    });
  }

  reset(e: any) {
    this.timeSlotForm.get('model_id').reset(null);
    this.timeSlotForm.get('model_object').reset(null);
    this.timeSlotForm.get('project_type').reset(0);
    if (typeof this.data.timeSlotIndex !== 'number') {
      this.timeSlotForm.get('starts_at').reset(null);
      this.timeSlotForm.get('ends_at').reset(null);
    }
  }
  /**
   * Handles the selection of an option for the entry and updates the form controls accordingly.
   * @param {any} optionValue - Selected option value.
   * @param {'break' | 'project'} from - Source of the option (break or project).
   */
  onSelectOption(optionValue: any, from: 'break' | 'project') {
    this.optionSelectedOfEntry = optionValue;
    if (from === 'break') {
      if (typeof (this.optionSelectedOfEntry as Break).start_time === 'number')
        this.timeSlotForm.get('starts_at').setValue((this.optionSelectedOfEntry as Break).start_time);
      if (typeof (this.optionSelectedOfEntry as Break).start_time === 'number')
        this.timeSlotForm.get('ends_at').setValue((this.optionSelectedOfEntry as Break).end_time);
    }
  }

  /**
   * Handles the change in project type and resets related form controls.
   * @param {any} e - Event parameter.
   */
  projectTypeChange(e) {
    this.timeSlotForm.get('model_id').setValue(null);
  }
  /**
   * Gets the current values of the selected time slot from the entry types form.
   */
  getCurrentSlotValues() {
    const timeSlots = this.data.entryTypesForm.value;
    this.selectedTimeSlot = timeSlots[this.data.timeSlotIndex];
  }

  initialize() {
    this.timeSlotForm = this.fb.group(
      {
        model_id: [this.selectedTimeSlot?.model_id, [Validators.required]],
        model: [this.selectedTimeSlot?.model],
        model_object: [this.selectedTimeSlot?.model_object],
        name: [this.selectedTimeSlot?.name],
        project_type: [
          typeof this.selectedTimeSlot?.project_type == 'number' ? this.selectedTimeSlot?.project_type : 0,
          [Validators.required],
        ],
        starts_at: [
          typeof this.selectedTimeSlot?.starts_at === 'number' ? this.selectedTimeSlot.starts_at : null,
          [Validators.required],
        ],
        ends_at: [
          typeof this.selectedTimeSlot?.ends_at === 'number' ? this.selectedTimeSlot.ends_at : null,
          [Validators.required],
        ],
        color: [this.selectedTimeSlot?.color],
      },
      {
        validator: this.valid.applyValid('starts_at', 'ends_at', true, true),
      } as AbstractControlOptions
    );
  }

  /**
   * Gets the form group of entry types for the current time slot.
   * @returns {UntypedFormGroup} - Form group of entry types for the current time slot.
   */
  getEntryTypesFormGroup(): UntypedFormGroup {
    return this.data.entryTypesForm.controls[this.data.timeSlotIndex] as UntypedFormGroup;
  }

  /**
   * Gets the specified form control from the time slot form.
   * @param {string} field - Name of the form control.
   * @returns {UntypedFormControl} - The specified form control from the time slot form.
   */
  getControl(field: string): UntypedFormControl {
    return this.timeSlotForm?.get(field) as UntypedFormControl;
  }

  /**
   * Saves the time slot by either adding a new slot or updating an existing one.
   * Validates the time slot before saving and displays a notification if invalid.
   */
  saveTimeSlot() {
    const exist: boolean = this.selectedTimeSlot === undefined ? true : false;
    const copyEntryTypesArray = JSON.parse(JSON.stringify(this.data.entryTypesForm.value));
    if (exist) copyEntryTypesArray.push(this.timeSlotForm.value);
    if (!exist) copyEntryTypesArray[this.data.timeSlotIndex] = this.timeSlotForm.value;
    if (!this.fillInReportService.validateTimeSlot(copyEntryTypesArray, this.data.unAvailableTimes, this.data.pins)) {
      this.notify.showNotification(this.translate.instant(`input-validation.invalid-action`));
      return;
    }
    exist ? this.pushNewSlot() : this.patchSlot();
    this.sort();
    this.closeDialog();
  }
  /**
   * Sorts the time slots in the entry types form based on the 'starts_at' property.
   */
  sort() {
    const x = this.data.entryTypesForm?.value;
    x?.sort((a: any, b: any) => {
      return a.starts_at - b.starts_at;
    });
    this.data.entryTypesForm.setValue(x);
  }
  /**
   * Pushes a new time slot to the entry types array in the form.
   */
  pushNewSlot() {
    let group = this.fb.group({
      id: null,
      model_id: this.getControl('model_id').value.id,
      model_object: this.getControl('model_id').value,
      model: this.getControl('model').value,
      project_type: this.getControl('project_type').value,
      starts_at: this.getControl('starts_at').value,
      ends_at: this.getControl('ends_at').value,
      name: this.getControl('model_id').value.name,
      color: this.getControl('model_id').value.color,
      canEditEntry: [true],
    });
    this.data.entryTypesForm.push(group);
  }
  /**
   * Patches the selected time slot in the entry types form with updated values.
   */
  patchSlot() {
    let model =
      typeof this.getControl('model_id').value !== 'object'
        ? this.selectedTimeSlot.model_object
        : this.getControl('model_id').value;
    this.getEntryTypesFormGroup().patchValue({
      model_id: model.id,
      model_object: model,
      model: this.getControl('model').value,
      project_type: this.getControl('project_type').value,
      starts_at: this.getControl('starts_at').value,
      ends_at: this.getControl('ends_at').value,
      name: model.name,
      color: model.color,
      canEditEntry: [true],
    });
  }
  /**
   * Checks if the form is valid by comparing 'starts_at' and 'ends_at' values.
   * @returns {boolean} - Whether the form is valid.
   */
  checkIfValid(): boolean {
    if (this.timeSlotForm.get('ends_at').value) {
      if (this.timeSlotForm.get('ends_at').value <= this.timeSlotForm.get('starts_at').value) return false;
    }
    return true;
  }

  closeDialog() {
    this.dialogRef.close();
  }
  /**
   * Lifecycle hook that is called when the component is destroyed.
   * Unsubscribes from form value changes subscription.
   */
  ngOnDestroy(): void {
    this.sub$?.unsubscribe();
  }
}
