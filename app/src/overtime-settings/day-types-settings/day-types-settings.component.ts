import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import {
  AbstractControl,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatExpansionPanel } from '@angular/material/expansion';
import { Subscription } from 'rxjs';
import { ENTER, SPACE } from '@angular/cdk/keycodes';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WhiteSpaceValidator } from 'src/app/shared/validators/whiteSpace.validator';
import { DatesSetting } from '../../interfaces/overtime/dates-settings.interface';
import { DayType } from '../../interfaces/overtime/day-type.interface';
import { WorkTime } from '../../interfaces/overtime/work-time-type.interface';
import { OverTimePage } from '../overtime-settings.listener.component';
import { NumberValidator } from 'src/app/shared/validators/must-number';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';

@Component({
  selector: 'm4-day-types-settings',
  templateUrl: './day-types-settings.component.html',
  styleUrls: ['./day-types-settings.component.scss'],
})
export class DayTypesSettingsComponent implements OnInit, OnDestroy {
  dayTypesForm: UntypedFormGroup;
  existSamePage = true;
  separatorKeysCodes: number[] = [ENTER, SPACE];
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  cardName = 'day-types';
  overTimeSetting: DatesSetting;
  workTimeTypes: WorkTime[];
  dayTypes: DayType[];
  daySubs: Subscription;

  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.dayTypesForm = this.fb.group({
      dayType: this.fb.array([]),
    });
    this.daySubs = this.overTime.dayType.subscribe(dayTypes => {
      this.initializeDayTypesPage(dayTypes);
    });
  }

  /** Scrolls to card bottom after adding new day type */
  scrollMain() {
    const element = document.getElementById('main');
    element.scrollTo(0, element.scrollHeight);
  }

  /**
   * Initialized the provieded Day types
   * @param {DayType[]} dayTypes to init the needed values
   */
  initializeDayTypesPage(dayTypes: DayType[]) {
    this.getDayTypes().clear();
    dayTypes.forEach(({ id, name, color, workTimeTypes, is_used, day_type_num, type }) => {
      let day_type = this.fb.group({
        id: [id],
        name: [name, [Validators.required, FieldLengthValidator.maxNotRequired]],
        overtime_setting_id: [this.overTime.overtimeData?.over_time_setting?.id],
        color: [color],
        workTimeTypes: this.fb.array([]),
        editMode: [false],
        day_type_num: [
          day_type_num.toString(),
          [
            Validators.required,
            NumberValidator.numberValidator,
            (control: AbstractControl) => FieldLengthValidator.maxLengthNumber(control, 20),
          ],
        ],
        type: [+type],
        is_used: [is_used],
      });
      workTimeTypes.forEach(work => {
        let work_group = this.fb.group({
          id: [work.id],
          title: [work.title],
          name_id: [work.name_id],
          color: [work.color],
          extra_percentage: [work.extra_percentage],
          work_type: [work.work_type],
          description: [''],
          work_time_type_id: [work.id],
          ends_at: [work.ends_at],
          starts_at: [work.starts_at],
        });
        (day_type.get('workTimeTypes') as UntypedFormArray).push(work_group);
      });
      this.getDayTypes().push(day_type);
    });
  }

  getDayTypesControls(): UntypedFormControl[] {
    return this.getDayTypes().controls as UntypedFormControl[];
  }

  getDayTypes() {
    return this.dayTypesForm.get('dayType') as UntypedFormArray;
  }

  getDayType(index: number): UntypedFormGroup {
    return this.getDayTypes().controls[index] as UntypedFormGroup;
  }

  getWorkTimeTypes(control: UntypedFormGroup) {
    return control.get('workTimeTypes');
  }

  checkOpened() {
    return this.overTime.currentCardOpened === this.cardName;
  }

  /** Add new day type after checking the role and existing of the Work time types in overtime setting. */
  addDayType() {
    if (!this.overTime.isTimeManager() || !this.overTime.overtimeData) return;
    if (this.overTime.overtimeData.work_time_types.length === 0) {
      this.overTime.notifyChild.showNotification(
        this.overTime.translateChild.instant(this.translationAccess + '.no-work-time-type')
      );
      return;
    }
    if (!this.overTime.currentCardOpened) {
      this.getDayTypes().push(
        this.fb.group({
          id: [''],
          name: ['', [Validators.required, WhiteSpaceValidator.noWhiteSpace, FieldLengthValidator.maxNotRequired]],
          day_type_num: [
            '',
            [Validators.required, NumberValidator.numberValidator, FieldLengthValidator.maxNotRequired],
          ],
          color: [null, Validators.required],
          type: [1],
          overtime_setting_id: [this.overTime.overtimeData?.over_time_setting?.id],
          workTimeTypes: this.fb.array([]),
          editMode: [true],
          is_used: [false],
        })
      );
      /** to see the new day type then scroll to it. */
      this.cdr.detectChanges();
      this.scrollMain();
    } else {
      this.overTime.notifyMessage();
    }
  }

  /**
   * Expands or collapses the MatExpansionPanel based on the provided event.
   * @param {MatExpansionPanel} matExpansionPanel - The MatExpansionPanel to toggle.
   * @param {Event} event - The event triggering the action.
   */
  expandPanel(matExpansionPanel: MatExpansionPanel, event: Event): void {
    if (!this._isExpansionIndicator(event.target)) {
      matExpansionPanel.toggle();
    }
  }

  /**
   * Checks if the provided target is an expansion indicator.
   * @private
   * @param {EventTarget | any} target - The target of the event.
   * @returns {boolean} - True if the target is an expansion indicator, false otherwise.
   */
  private _isExpansionIndicator(target: EventTarget | any): boolean {
    const expansionIndicatorClass = 'mat-expansion-indicator';
    return target.classList && target.classList.contains(expansionIndicatorClass);
  }

  getControl(control, field: string) {
    return control.get(field);
  }

  pickColor(color, control) {
    control.get('color')?.setValue(color);
  }
  /** checks the unique for the provided field type */
  validateName() {
    this.overTime.typing(this.getDayTypes(), 'name');
  }
  /** checks the unique for the provided field type */
  validateNumber() {
    this.overTime.typing(this.getDayTypes(), 'day_type_num');
  }

  ngOnDestroy(): void {
    this.daySubs?.unsubscribe();
  }
}
