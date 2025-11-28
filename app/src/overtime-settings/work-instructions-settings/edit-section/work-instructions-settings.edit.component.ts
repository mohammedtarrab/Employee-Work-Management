import { Component, OnInit } from '@angular/core';
import {
  AbstractControlOptions,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { availableRoutes } from 'src/app/core/constants/routes';
import { RangValidator } from '../../../shared/day-type-timeline/range.validator';
/**
 * Component for editing work instructions default times.
 * @export
 * @class TimeSettingsBreaksEditComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-work-instructions-settings-edit-section',
  templateUrl: './work-instructions-settings.edit.component.html',
  styleUrls: ['./work-instructions-settings.edit.component.scss'],
  providers: [RangValidator],
})
export class WorkInstructionsSettingsEditComponent implements OnInit {
  createWorkInstructionsSettingsForm: UntypedFormGroup;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
    public valid: RangValidator
  ) {}

  ngOnInit(): void {
    const fb = this.fb;
    this.createWorkInstructionsSettingsForm = fb.group(
      {
        start_time: [this.overTime.start_work_instruction, [Validators.required]],
        end_time: [this.overTime.end_work_instruction, [Validators.required]],
      },
      {
        validators: [this.valid.applyValid('start_time', 'end_time', true, true)],
      } as AbstractControlOptions
    );
  }

  /**
   * Retrieves the form control for a specific field.
   * @param {string} field - The field for which the form control is retrieved.
   * @returns {UntypedFormControl} The form control for the specified field.
   */
  getController(field: string): UntypedFormControl {
    return this.createWorkInstructionsSettingsForm.get(field) as UntypedFormControl;
  }

  /**
   * Saves the changes made to the work instructions settings.
   */
  save(): void {
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res) this.overTime.createWorkInstructionsSettings(this.createWorkInstructionsSettingsForm.value);
    });
  }
}
