import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { availableRoutes } from 'src/app/core/constants/routes';
import { NumberValidator } from 'src/app/shared/validators/must-number';

/**
 * Component for editing date settings.
 * @export
 * @class DateSettingsEditComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-dates-edit-section',
  templateUrl: './dates-section.edit.component.html',
  styleUrls: ['./dates-section.edit.component.scss'],
})
export class DateSettingsEditComponent implements OnInit {
  /**
   * Creates an instance of DateSettingsEditComponent.
   * @param {UntypedFormBuilder} fb - The form builder for creating the form group.
   * @param {OverTimePage} overTime - The overTime page for handling overtime data.
   */
  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
  ) {}

  /**
   * Form group for date settings.
   * @type {UntypedFormGroup}
   */
  datesSettingsForm: UntypedFormGroup;

  /**
   * Translation access string.
   * @type {string}
   */
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  /**
   * Lifecycle hook called after Angular initializes the component.
   */
  ngOnInit(): void {
    const fb = this.fb;
    this.datesSettingsForm = fb.group(
      {
        day_start: [
          this.overTime.day_start,
          [Validators.required, Validators.min(0), Validators.max(23), Validators.pattern(/^[0-9]\d*$/)],
        ],
        slot_time: [this.overTime.slot_time, [Validators.required]],
        work_step: [this.overTime.work_step],
        month_end_day: [
          this.overTime.month_end_day,
          [Validators.required, Validators.min(1), Validators.max(27), Validators.pattern(/^[0-9]\d*$/)],
        ],
        year_end_month: [
          this.overTime.year_end_month,
          [Validators.required, Validators.min(1), Validators.max(12), Validators.pattern(/^[0-9]\d*$/)],
        ],
        attendance_step: [this.overTime.attendance_step, [Validators.required]],
      },
      {
        validator: NumberValidator.NumberRange(
          'slot_time',
          'work_step',
          false,
          this.translationAccess + '.slot-time',
          this.translationAccess + '.work-step'
        ),
      } as any
    );
  }

  /**
   * Gets the form control for a specific field in the date settings form.
   * @param {string} field - The field name.
   * @returns {UntypedFormControl}
   */
  getController(field: string): UntypedFormControl {
    return this.datesSettingsForm.get(field) as UntypedFormControl;
  }

  /**
   * Saves changes to the date settings by using createDateSettings function from overtime parent class.
   */
  save(): void {
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res) this.overTime.createDateSettings(this.datesSettingsForm.value);
    });
  }
}
