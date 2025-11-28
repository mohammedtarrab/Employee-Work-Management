import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import {
  AbstractControl,
  AbstractControlOptions,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { Subscription, skip } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { WhiteSpaceValidator } from 'src/app/shared/validators/whiteSpace.validator';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';
import { RangValidator } from '../../../shared/day-type-timeline/range.validator';
import { RequiredIfValidator } from 'src/app/shared/validators/date.validator';
/**
 * Component for editing time settings breaks.
 * @export
 * @class TimeSettingsBreaksEditComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-time-settings-breaks-edit',
  templateUrl: './time-settings-breaks-edit.component.html',
  styleUrls: ['./time-settings-breaks-edit.component.scss'],
  providers: [RangValidator],
})
export class TimeSettingsBreaksEditComponent implements OnInit {
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  breaksForm: UntypedFormGroup;
  sub: Subscription;
  @ViewChild('entryWrapper') entryWrapper: ElementRef<HTMLDivElement>;
  public Breaks() {
    return this.breaksForm.get('breakTypes') as UntypedFormArray;
  }
  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
    public valid: RangValidator,
    private cdk: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.breaksForm = this.fb.group({
      breakTypes: this.fb.array([]),
      breakTypesDelete: [[]],
    });
    /**
     * Fill the existing Break types.
     */
    if (this.overTime.overtimeData?.breaks) {
      let breaks = this.overTime.overtimeData?.breaks;
      for (let i = 0; i < breaks.length; i++) {
        let br = this.newBreak();
        br.patchValue(breaks[i]);
        this.breaks().push(br);
      }
    }
    /**
     * Push the new Break types on each change (first change skipped).
     */
    this.sub = this.overTime.entryType.pipe(skip(1)).subscribe(breaks => {
      this.Breaks().clear();
      this.breaksForm.get('breakTypesDelete').setValue([]);
      for (let i = 0; i < breaks.length; i++) {
        let entry = this.newBreak();
        entry.patchValue(breaks[i]);
        this.Breaks().push(entry);
      }
    });
  }

  breaks() {
    return this.breaksForm.get('breakTypes') as UntypedFormArray;
  }

  /**
   * Adding new formGroup for new Break.
   * @returns Form group represent the new Break controls.
   */
  newBreak() {
    return this.fb.group(
      {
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
        color: [null],
        start_time: [null],
        end_time: [null],
      },
      {
        // validators: [this.valid.applyValid('start_time', 'end_time'), RequiredIfValidator('start_time', 'end_time')],
        validators: [
          this.valid.applyValid('start_time', 'end_time', true, true),
          RequiredIfValidator('start_time', 'end_time'),
        ],
      } as AbstractControlOptions
    );
  }

  getControl(index: number, field: string) {
    return this.breaks().controls[index].get(field) as UntypedFormControl;
  }

  /**
   * Add new break then scroll to the bottom of card.
   */
  addBreak() {
    this.breaks().push(this.newBreak());
    this.cdk.detectChanges();
    this.entryWrapper.nativeElement.scrollTop = this.entryWrapper.nativeElement.scrollHeight;
  }

  /**
   * Delete existing break if this break type not used.
   */
  deleteBreak(control, index) {
    if (control.value?.is_used) return;
    if (!control.value?.id) this.breaks().removeAt(index);
    else {
      let ids = this.breaksForm.get('breakTypesDelete').value;
      (ids as Array<number>).push(control.value?.id);
      this.breaksForm.get('breakTypesDelete').setValue(ids);
      this.breaks().removeAt(index);
    }
  }

  // checkType(control) {
  //   return control.get('type')?.value;
  // }

  /**
   * Checks the unique validation when add new Break type on typing
   */
  applyType() {
    this.overTime.typing(this.breaks(), 'name');
  }

  /**
   * Saves changes to the Break types.
   */
  save() {
    if (
      this.breaksForm.get('breakTypesDelete').value?.length === 0 &&
      this.breaksForm.get('breakTypes').value?.length === 0
    ) {
      this.overTime.notifyChild.showNotification(
        this.overTime.translateChild.instant(this.accessTranslation + '.stop')
      );
      return;
    }
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res) this.overTime.editBreaks(this.breaksForm.value);
    });
  }
}
