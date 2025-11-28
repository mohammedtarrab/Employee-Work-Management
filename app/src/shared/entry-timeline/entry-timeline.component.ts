import { ChangeContext, LabelType, Options } from '@angular-slider/ngx-slider';
import { ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { delay, of, Subscription } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayType } from 'src/app/modules/employee-work-management/interfaces/overtime/day-type.interface';
import { EntryType } from 'src/app/modules/employee-work-management/interfaces/overtime/entry-type.interface';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { FillInReportService } from 'src/app/modules/employee-work-management/services/fil-in-report.service';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { FloatPipe } from 'src/app/shared/pipes/float-to-time.pipe';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { AddEntryComponent } from '../dialogs/add-entry/add-entry.component';
/**
 * Timline component for viewing the slots (Work time types, entries, and breaks) inside of it.
 */
@Component({
  selector: 'app-entry-timeline',
  templateUrl: './entry-timeline.component.html',
  styleUrls: ['./entry-timeline.component.scss'],
  providers: [FloatPipe],
})
export class EntryTimelineComponent implements OnInit, OnDestroy {
  @Input() dayTimeLineConfig;
  @Input() settingOptions;
  @Input() formGroup: UntypedFormGroup;
  @Input() timesForm: UntypedFormGroup;
  @Input() typesForm: UntypedFormGroup;
  @Input() entryTypes: EntryType[];
  @Input() dayTypes: DayType[];
  @Input() dayReport;
  entryTypesBackup: TimeSlot[] = [];
  unAvailableTimes;
  overtimeSettings;
  selectedDayType;
  subPins: Subscription;
  pins: { comeTime: number | null; leaveTime: number | null } = {
    comeTime: null,
    leaveTime: null,
  };
  pinsBackUp: { comeTime: number | null; leaveTime: number | null } = {
    comeTime: null,
    leaveTime: null,
  };
  entryTypeForm: UntypedFormGroup;
  slotsSub$: Subscription;
  pinsSub$: Subscription;
  settingSub$: Subscription;
  translateSub$: Subscription;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  translationAccessFillIn: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;

  constructor(
    private cdRef: ChangeDetectorRef,
    private elementRef: ElementRef,
    private notify: notifierService,
    private dialog: DialogService,
    private translate: TranslateService,
    private fillInReportService: FillInReportService,
    private FloatToTimePipe: FloatPipe
  ) {}

  /**
   * Retrieves the form control from entryTypeForm based on the specified field.
   * @param {string} field - The field for which to retrieve the form control.
   * @returns {AbstractControl} The form control associated with the specified field.
   */
  getEntryTypeFormControls(field: string) {
    return this.entryTypeForm.get(field) as AbstractControl;
  }

  /**
   * Checks the validity of a specific field by verifying if its value is divisible by the slot time in the day timeline configuration.
   * @param {string} field - The field to check for validity.
   * @returns {boolean} True if the field value is not divisible by the slot time; otherwise, false.
   */
  isValid(field: string): boolean {
    return this[field].value % this.dayTimeLineConfig.slot_time !== 0;
  }

  /**
   * Initializes the timeline and triggers a translate event on language change.
   */
  ngOnInit(): void {
    // Initializes the timeline.
    this.initTimeline();
    // Listens for a language change event and triggers a resize event on the window.
    this.translateSub$ = this.translate.onLangChange.subscribe(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }

  /**
   * Initializes the timeline configuration based on the provided options and settings.
   * This function sets up the editable state, unavailable times, and other properties for the timeline.
   */
  initTimeline() {
    // Set editable to false if explicitly provided, otherwise, set it to true.
    this.dayTimeLineConfig.editable = this.dayTimeLineConfig.editable === false ? false : true;

    // Configure unavailable times based on the settingOptions (Work instrcutions) or default values.
    if (this.settingOptions) {
      this.unAvailableTimes = [
        { starts_at: this.dayTimeLineConfig.day_start, ends_at: this.settingOptions.starts_at },
        { starts_at: this.settingOptions.ends_at, ends_at: this.dayTimeLineConfig.day_end },
      ];
    } else {
      this.unAvailableTimes = [
        { starts_at: this.dayTimeLineConfig.day_start, ends_at: this.dayTimeLineConfig.day_start },
        { starts_at: this.dayTimeLineConfig.day_end, ends_at: this.dayTimeLineConfig.day_end },
      ];
    }

    // If in the view mode of the summary day report, set up specific configurations for view mode only.
    if (!(this.formGroup && this.typesForm) && this.dayReport) {
      this.selectedDayType = this.dayTypes[0];
      this.overtimeSettings = this.dayTypes[0]?.workTimeTypes;
      this.setTitles();
      this.pins.comeTime =
        typeof this.dayReport.report_time_date.edit_arrival == 'number' &&
        !Number.isNaN(this.dayReport.report_time_date.edit_arrival)
          ? this.dayReport.report_time_date.edit_arrival
          : null;
      this.pins.leaveTime =
        typeof this.dayReport.report_time_date.edit_departure == 'number' &&
        !Number.isNaN(this.dayReport.report_time_date.edit_departure)
          ? this.dayReport.report_time_date.edit_departure
          : null;
      this.takePinBackUp();
      return;
    }

    // Configure the timeline based on the selected day type and update relevant properties.
    this.selectedDayType = this.getSelectedDayType();
    this.overtimeSettings = this.selectedDayType?.workTimeTypes;
    this.updateTimelineSlots();
    this.updatePinsValue();
    this.updateSetting();
  }

  ngOnDestroy(): void {
    if (this.formGroup && this.typesForm) {
      // You Are | Not | In The View Mode
      this.slotsSub$?.unsubscribe();
      this.pinsSub$?.unsubscribe();
    }
    this.translateSub$?.unsubscribe();
    this.settingSub$?.unsubscribe();
  }

  /**
   * Gets the selected day type based on the current value of the 'day_type_id' control in the typesForm.
   * @returns {DayType | undefined} The selected day type, or undefined if not found.
   */
  getSelectedDayType() {
    let selectedDayType: DayType;
    this.dayTypes.forEach(dayType => {
      if (this.typesForm.get('day_type_id').value === dayType.id) selectedDayType = dayType;
    });
    return selectedDayType;
  }

  /**
   * Updates the overtime settings and titles based on the selected day type in the typesForm.
   * Subscribes to changes in the 'day_type_id' control.
   */
  updateSetting() {
    if (this.typesForm.get('day_type_id').value) {
      if (this.getSelectedDayType()) {
        this.selectedDayType = this.getSelectedDayType();
        this.overtimeSettings = this.selectedDayType.workTimeTypes;
        this.setTitles();
        // this.setColors();
      }
    }
    this.settingSub$ = this.typesForm.get('day_type_id').valueChanges.subscribe(dayTypeId => {
      if (this.getSelectedDayType()) {
        this.selectedDayType = this.getSelectedDayType();
        this.overtimeSettings = this.selectedDayType.workTimeTypes;
        this.setTitles();
        // this.setColors();
      }
    });
  }

  /**
   * Updates the pins values based on the initial values from the timesForm.
   * Subscribes to changes in the 'edit_arrival' and 'edit_departure' controls in timesForm.
   */
  updatePinsValue() {
    // First Time Value.
    typeof this.timesForm.value?.edit_arrival === 'number' && !Number.isNaN(this.timesForm.value?.edit_arrival)
      ? ((this.pins.comeTime = this.timesForm.value?.edit_arrival),
        (this.pinsBackUp.comeTime = this.timesForm.value?.edit_arrival))
      : '';
    typeof this.timesForm.value?.edit_departure === 'number' && !Number.isNaN(this.timesForm.value?.edit_departure)
      ? ((this.pins.leaveTime = this.timesForm.value?.edit_departure),
        (this.pinsBackUp.leaveTime = this.timesForm.value?.edit_departure))
      : '';
    // When values Changes.
    this.pinsSub$ = this.timesForm.valueChanges.subscribe(newValue => {
      const entries: EntryType[] = this.getEntries().value;
      typeof newValue.edit_arrival === 'number' && !Number.isNaN(newValue.edit_arrival)
        ? (this.pins.comeTime = newValue.edit_arrival)
        : '';
      typeof newValue.edit_departure === 'number' && !Number.isNaN(newValue.edit_departure)
        ? (this.pins.leaveTime = newValue.edit_departure)
        : '';
      if (entries.length !== 0) {
        this.validatePinsWithEntries();
      } else {
        if (typeof newValue.edit_arrival === 'number' && typeof newValue.edit_departure === 'number') {
          if (newValue.edit_arrival >= newValue.edit_departure) {
            if (this.pinsBackUp) {
              this.goPinBack();
              this.notify.showNotification(this.translate.instant('input-validation.invalid-action'));
            }
            // else {
            //   this.notify.showNotification('errors');
            // }
          } else this.takePinBackUp();
        } else this.takePinBackUp();
      }
    });
  }

  /**
   * Callback function when the user starts changing the pin values.
   * Takes a backup of the pins' values.
   * @param {ChangeContext} changeContext - The context of the change event.
   */
  onUserChangePinStart(changeContext: ChangeContext): void {
    this.takePinBackUp();
  }

  /**
   * Callback function when the user ends changing the pin values.
   * Validates the pins with the entries.
   * @param {ChangeContext} changeContext - The context of the change event.
   */
  onUserChangePinEnd(changeContext: ChangeContext): void {
    this.validatePinsWithEntries();
  }

  /**
   * Validates the pins with the entries. Checks if the pins are within the start and end times of the entries.
   */
  validatePinsWithEntries() {
    const entries: EntryType[] = this.getEntries().value;
    if (entries.length !== 0) {
      if (
        this.pins.comeTime > entries[0].starts_at ||
        (typeof this.pins.leaveTime == 'number' && this.pins.leaveTime < entries[entries.length - 1].ends_at)
      ) {
        this.notify.showNotification(this.translate.instant('input-validation.invalid-action'));
        this.goPinBack();
      } else {
        this.validatePins();
      }
    } else this.validatePins();
  }

  /**
   * Validates the pins with the setting options. Checks if the pins are within the starts_at and ends_at of the settingOptions (Work instrcutions).
   */
  validatePins() {
    if (!this.settingOptions) {
      this.takePinBackUp();
      return;
    } else {
      if (
        (typeof this.pins.comeTime === 'number' &&
          (this.settingOptions.starts_at > this.pins.comeTime || this.settingOptions.ends_at < this.pins.comeTime)) ||
        (typeof this.pins.leaveTime === 'number' &&
          (this.settingOptions.starts_at > this.pins.leaveTime || this.settingOptions.ends_at < this.pins.leaveTime))
      ) {
        this.notify.showNotification(this.translate.instant('input-validation.invalid-action'));
        this.goPinBack();
      } else this.takePinBackUp();
    }
  }

  /**
   * Takes a backup of the pins' values and set (edit_arrival, edit_departure) values.
   */
  takePinBackUp() {
    this.pinsBackUp = JSON.parse(JSON.stringify(this.pins));
    if (this.timesForm) {
      this.timesForm?.get('edit_arrival').setValue(this.pinsBackUp.comeTime, { emitEvent: false });
      this.timesForm?.get('edit_departure').setValue(this.pinsBackUp.leaveTime, { emitEvent: false });
    }
  }

  /**
   * Reverts the pins' values to the backup values.
   */
  goPinBack(): void {
    this.pins = JSON.parse(JSON.stringify(this.pinsBackUp));
    this.pins.comeTime = this.pinsBackUp.comeTime;
    this.pins.leaveTime = this.pinsBackUp.leaveTime;
    this.subPins?.unsubscribe();
    this.subPins = of(1)
      .pipe(delay(10))
      .subscribe(() => {
        this.timesForm?.get('edit_arrival').setValue(this.pins.comeTime, { emitEvent: false });
        this.timesForm?.get('edit_departure').setValue(this.pins.leaveTime, { emitEvent: false });
      });
  }

  updateTimelineSlots() {
    // First Time Value.
    if (this.getEntries().value) this.dayTimeLineConfig.entry_types = this.getEntries().value;
    // When values Changes.
    this.slotsSub$ = this.getEntries().valueChanges?.subscribe(newEntryTypesArray => {
      this.dayTimeLineConfig.entry_types = newEntryTypesArray;
      this.setTitles();
      //  this.setColors();
      this.formGroup.get('entries').setValue(newEntryTypesArray, { emitEvent: false });
    });
  }

  getEntries() {
    return this.formGroup.get('entries') as UntypedFormGroup;
  }

  /**
   * Sets titles for the timeline entries and settings.
   * This method updates the HTML elements with appropriate titles and buttons.
   * It uses Angular's ChangeDetectorRef to manually trigger change detection.
   */
  setTitles(): void {
    // Detect changes to ensure the view is up-to-date
    this.cdRef.detectChanges();

    // Update titles for settings elements
    const settingsEls = [...this.elementRef.nativeElement.querySelectorAll('.setting span span.ngx-slider-selection')];
    settingsEls.forEach((e, i) => {
      e.innerHTML = `<div class="title"><span id="${i}">${this.overtimeSettings[i].name_id} - ${this.overtimeSettings[i].extra_percentage}%</span></div>`;
    });

    // Detect changes again
    this.cdRef.detectChanges();

    // Update titles and buttons for timeline entries
    const els = [
      ...this.elementRef.nativeElement.querySelectorAll('.fill-custom-entry span span.ngx-slider-selection'),
    ];
    els.forEach((e, i) => {
      if (!this.dayTimeLineConfig.editable) {
        // Display disabled button for non-editable timeline
        e.innerHTML = `<div class="title"><button id="${i}" class="disabled" title="${this.dayTimeLineConfig.entry_types[i].name}">
        ${this.dayTimeLineConfig.entry_types[i].name} </button></div>`;
      } else {
        // Display editable button for editable timeline
        e.innerHTML = `<div class="title"><button id="${i}" class="editBtn" title="${this.dayTimeLineConfig.entry_types[i].name}">
          ${this.dayTimeLineConfig.entry_types[i].name} </button></div>`;
      }
    });

    // Detect changes again for viewing the buttons with titles
    this.cdRef.detectChanges();

    // Add click event listeners to the editable buttons
    const buttons = [...this.elementRef.nativeElement.querySelectorAll('.editBtn')];

    this.cdRef.detectChanges();
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Open dialog for adding/editing timeline entry
        if (this.dayTimeLineConfig.editable) {
          this.dialog.openDialog(AddEntryComponent, {
            size: 'm',
            data: {
              config: this.dayTimeLineConfig,
              entryTypesForm: this.getEntries(),
              timeSlotIndex: +btn.id,
              entryTypes: this.entryTypes,
              unAvailableTimes: this.unAvailableTimes,
              pins: this.pins,
            },
          });
        }
      });
    });
  }

  /**
   * Generates options for the ngx-slider component for displaying entry types on the timeline.
   * @param {TimeSlot} timeSlot - The time slot for which the options are generated.
   * @returns {Options} Options for the ngx-slider component.
   */
  entryTypeOptions(timeSlot: TimeSlot): Options {
    return {
      floor: this.dayTimeLineConfig.day_start,
      ceil: this.dayTimeLineConfig.day_end,
      step: this.dayTimeLineConfig.slot_time,
      draggableRange: true,
      showTicks: true,
      tickStep: 1,
      showTicksValues: true,
      noSwitching: true,
      minRange: this.dayTimeLineConfig.slot_time,
      pushRange: true,
      getSelectionBarColor: (): string => {
        if (timeSlot.hasOwnProperty('color')) {
          return this.hexToRgbaString(timeSlot.color);
        } else {
          return '';
        }
      },
      readOnly: !this.dayTimeLineConfig.editable,
    };
  }

  /**
   * Generates options for the ngx-slider component for displaying pins on the timeline.
   * @returns {Options} Options for the ngx-slider component.
   */
  pinsOptions(): Options {
    return {
      floor: this.dayTimeLineConfig.day_start,
      ceil: this.dayTimeLineConfig.day_end,
      step: this.dayTimeLineConfig.attendance_step,
      draggableRange: true,
      noSwitching: true,
      minRange: this.dayTimeLineConfig.slot_time,
      pushRange: true,
      readOnly: !this.dayTimeLineConfig.editable,
      translate: (value: number, label: LabelType): string => {
        switch (label) {
          case LabelType.Low:
            return `<b>${this.translate.instant(
              availableRoutes.employeeTimeManagement + '.fill-in-day-report.arrival'
            )}</b>(${this.FloatToTimePipe.transform(value)})`;
          case LabelType.High:
            return `<b>${this.translate.instant(
              availableRoutes.employeeTimeManagement + '.fill-in-day-report.departure'
            )}</b>(${this.FloatToTimePipe.transform(value)})`;
          default:
            return '';
        }
      },
    };
  }

  /**
   * Generates options for the ngx-slider component for displaying unavailable times on the timeline (Work instrcutions in gray color).
   * @returns {Options} Options for the ngx-slider component.
   */
  unAvailableTimeOptions(): Options {
    return {
      floor: this.dayTimeLineConfig.day_start,
      ceil: this.dayTimeLineConfig.day_end,
      step: this.dayTimeLineConfig.slot_time,
      draggableRange: false,
      showTicks: true,
      tickStep: 1,
      showTicksValues: true,
      noSwitching: true,
      minRange: this.dayTimeLineConfig.slot_time,
      pushRange: true,
      getSelectionBarColor: () => '#0000004D',
      readOnly: true,
    };
  }

  /**
   * Generates options for the ngx-slider component for displaying settings on the timeline.
   * @param {any} setting - The setting for which the options are generated.
   * @returns {Options} Options for the ngx-slider component.
   */
  settingsOptions(setting): Options {
    return {
      floor: this.dayTimeLineConfig.day_start,
      ceil: this.dayTimeLineConfig.day_end,
      step: this.dayTimeLineConfig.slot_time,
      draggableRange: false,
      showTicks: false,
      tickStep: 1,
      showTicksValues: false,
      noSwitching: true,
      minRange: this.dayTimeLineConfig.slot_time,
      pushRange: true,
      getSelectionBarColor: () => setting.color,
      readOnly: true,
    };
  }

  /**
   * Converts a hex color code to its corresponding RGBA format with a default opacity of 1.
   * @param {string} hex - The hex color code to convert.
   * @returns {string} The RGBA format of the color with default opacity or a default gray color if conversion fails.
   */
  hexToRgbaString(hex: string): string {
    if (this.hexToRgba(hex)) {
      const { r, g, b } = this.hexToRgba(hex);
      const opacity = 1;
      return `rgba(${r},${g},${b},${opacity})`;
    } else {
      return `rgba(${200},${200},${200},${1})`;
    }
  }

  /**
   * Converts a hex color code to its corresponding RGBA format.
   * @param {string} hex - The hex color code to convert.
   * @returns {{ r: number, g: number, b: number } | null} The object containing the RGB values or null if conversion fails.
   */
  hexToRgba(hex: string): { r: number; g: number; b: number } | null {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }

  /**
   * Checks the validity of the entry type form based on the configured slot time.
   * @returns {boolean} Returns true if the form is valid; otherwise, returns false.
   */
  checkFormValidity(): boolean {
    let valid = true;
    const values: TimeSlot | EntryType = this.entryTypeForm.value;

    if (values.ends_at - values.starts_at < this.dayTimeLineConfig.slot_time) {
      valid = false;
    }
    return valid;
  }

  /**
   * Handles the start of user interaction with the timeline slider by taking a backup of entry types and pins.
   */
  onUserChangeStart(changeContext: ChangeContext): void {
    this.takeBackUp();
    this.takePinBackUp();
  }

  /**
   * Handles the end of user interaction with the timeline slider.
   * @param {ChangeContext} changeContext - The context of the change event.
   * @param {boolean} [canEditEntry=true] - Indicates whether the entry can be edited.
   */
  onUserChangeEnd(changeContext: ChangeContext, canEditEntry?: boolean): void {
    if (!canEditEntry) {
      this.goBack(true);
      this.setTitles();
    }
    this.sortTimeSlots();
    if (this.arraysEqual(this.dayTimeLineConfig.entry_types, this.entryTypesBackup)) {
      return;
    }
    if (
      !this.fillInReportService.validateTimeSlot(this.dayTimeLineConfig.entry_types, this.unAvailableTimes, this.pins)
    ) {
      this.goBack();
    } else {
      this.sortTimeSlots();
      this.getEntries().setValue(this.dayTimeLineConfig.entry_types);
      //  this.setColors();
    }
    this.setTitles();
  }

  /**
   * Takes a backup of entry types before user interaction.
   */
  takeBackUp(): void {
    this.entryTypesBackup = JSON.parse(JSON.stringify(this.dayTimeLineConfig.entry_types));
  }

  /**
   * Reverts to the backup of entry types in case of an invalid action.
   * @param {boolean} [canEditEntry=true] - Indicates whether the entry can be edited.
   */
  goBack(canEditEntry = true): void {
    this.dayTimeLineConfig.entry_types = JSON.parse(JSON.stringify(this.entryTypesBackup));
    if (canEditEntry)
      this.notify.showNotification(this.translate.instant(`${this.translationAccessFillIn}.cannot-edit-entry`));
    else this.notify.showNotification(this.translate.instant(`${this.translationAccessFillIn}.invalid-action`));
  }

  /**
   * Sorts the entry types based on their start times.
   */
  sortTimeSlots() {
    this.dayTimeLineConfig.entry_types?.sort((a: any, b: any) => {
      return a.starts_at - b.starts_at;
    });
  }

  // setColors() {
  //   this.dayTimeLineConfig.entry_types?.forEach((ts: TimeSlot) => {
  //     let color = '#23c0a3';
  //     this.overtimeSettings.forEach(c => {
  //       if (ts.starts_at >= c.starts_at && ts.ends_at <= c.ends_at) {
  //         color = c.color;
  //       }
  //     });
  //     ts.color = color;
  //   });
  //   window.dispatchEvent(new Event('resize'));
  // }

  /**
   * Compares two arrays for equality.
   * @param {Array<any>} a - The first array.
   * @param {Array<any>} b - The second array.
   * @returns {boolean} Returns true if the arrays are equal, otherwise false.
   */
  arraysEqual(a: Array<any>, b: Array<any>): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (a.length !== b.length) return false;

    // Compare arrays by converting them to JSON strings
    let flag = JSON.stringify(a) === JSON.stringify(b);

    return flag;
  }
}
