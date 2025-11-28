import { UntypedFormGroup } from '@angular/forms';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
/**
 * Custom validator service for range validation in Angular reactive forms.
 * @class
 * @name RangValidator
 */
@Injectable()
export class RangValidator {
  
  constructor(
    private notifier: notifierService,
    private translate: TranslateService
  ) {}

  /**
   * Applies range validation to the specified controls in a form group.
   * @function
   * @name applyValid
   * @param {string} controlName - The name of the control representing the start of the range.
   * @param {string} matchingControlName - The name of the control representing the end of the range.
   * @param {boolean} withEqualValues - Flag indicating whether equal values are considered valid.
   * @param {boolean} hideNotifier - Flag indicating whether to hide notifications.
   * @returns {Function} - A validation function to be used in a reactive form group.
   */
  applyValid(
    controlName: string,
    matchingControlName: string,
    withEqualValues: boolean = false,
    hideNotifier: boolean = false
  ) {
    return (formGroup: UntypedFormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];

      // Check if controls are valid and not already marked as having range errors
      if (
        !control ||
        !matchingControl ||
        ((control.invalid || matchingControl.invalid) &&
          !matchingControl.hasError('invalidRange') &&
          !control.hasError('invalidRange'))
      ) {
        return;
      }

      let start = control.value;
      let end = matchingControl.value;
      const equalCondition = withEqualValues ? end <= start : end < start;

      // Check if values form an invalid range
      if (typeof start === 'number' && typeof end === 'number' && equalCondition) {
        matchingControl.setErrors({ invalidRange: true });
        control.setErrors({ invalidRange: true });
        control.markAsUntouched();
        matchingControl.markAsUntouched();
        if (!hideNotifier) this.notifier.showNotification(this.translate.instant('input-validation.invalid-seq'));
      } else {
        matchingControl.setErrors(null);
        control.setErrors(null);
      }
    };
  }
}

/**
 * Custom validator function for range validation in Angular reactive forms.
 * @function
 * @name RangeValid
 * @param {string} controlName - The name of the control representing the start of the range.
 * @param {string} matchingControlName - The name of the control representing the end of the range.
 * @returns {Function} - A validation function to be used in a reactive form group.
 */
export function RangeValid(controlName: string, matchingControlName: string) {
  return (formGroup: UntypedFormGroup) => {
    const control = formGroup.controls[controlName];
    const matchingControl = formGroup.controls[matchingControlName];

    // Check if controls are valid and not already marked as having range errors
    if (
      !control ||
      !matchingControl ||
      ((control.invalid || matchingControl.invalid) &&
        !matchingControl.hasError('invalidRange') &&
        !control.hasError('invalidRange'))
    ) {
      return;
    }

    let start = control.value;
    let end = matchingControl.value;

    // Check if values form an invalid range
    if (typeof start === 'number' && typeof end === 'number' && end <= start) {
      matchingControl.setErrors({ invalidRange: true });
      control.setErrors({ invalidRange: true });
    } else {
      matchingControl.setErrors(null);
      control.setErrors(null);
    }
  };
}
