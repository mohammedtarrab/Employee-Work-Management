import { ChangeContext, Options } from '@angular-slider/ngx-slider';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayTimeLine } from 'src/app/modules/employee-work-management/interfaces/overtime/day-timeline.interface';
import { EntryType } from 'src/app/modules/employee-work-management/interfaces/overtime/entry-type.interface';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { OverTimePage } from 'src/app/modules/employee-work-management/overtime-settings/overtime-settings.listener.component';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { AddTimeSlotComponent } from '../dialogs/add-time-slot/add-time-slot.component';

/**
 * Day type timeline Component represent a timeline-wrapper for handles the Day timeline show & logic
 */
@Component({
  selector: 'app-day-type-timeline',
  templateUrl: './day-type-timeline.component.html',
  styleUrls: ['./day-type-timeline.component.scss'],
})
export class dayTypeTimelineComponent implements AfterViewInit, OnInit, OnDestroy {
  @Input() dayTimeLineConfig: DayTimeLine = {
    color: '',
    id: '',
    work_time_type: [],
    editable: false,
    name: '',
    step: 1,
  };
  @Input() timelineForm: UntypedFormGroup;
  enableTableEdit: boolean = false;
  showDetails: boolean = false;
  workTimeTypesBackup: TimeSlot[] = [];
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  slotsSub$: Subscription;
  editSub$: Subscription;
  constructor(
    private cdRef: ChangeDetectorRef,
    private elementRef: ElementRef,
    private notify: notifierService,
    private dialog: DialogService,
    public overTime: OverTimePage,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.dayTimeLineConfig.work_time_type = [];
    /**
     * Get the WorkTimeTypes array value then set the WorkTimeTypes titles on the timeline.
     */
    if (this.getWorkTimeTypes()?.valid) {
      this.dayTimeLineConfig.work_time_type = this.getWorkTimeTypes().value;
      this.setTitles();
    }
    /**
     * watch the changes to view the WorkTimeTypes with its titles again.
     */
    this.slotsSub$ = this.getWorkTimeTypes()?.valueChanges?.subscribe(newWorkTimeTypes => {
      if (this.getWorkTimeTypes().valid) {
        this.dayTimeLineConfig.work_time_type = newWorkTimeTypes;
        this.setTitles();
      }
    });
    /**
     * trigger the WorkTimeTypes set titles when editMode changes.
     */
    this.editSub$ = this.timelineForm.get('editMode').valueChanges?.subscribe(value => {
      this.setTitles();
    });
  }

  ngAfterViewInit(): void {
    this.setTitles();
  }

  ngOnDestroy(): void {
    this.slotsSub$?.unsubscribe();
    this.editSub$?.unsubscribe();
  }

  getWorkTimeTypes(): UntypedFormArray {
    return this.timelineForm.get('workTimeTypes') as UntypedFormArray;
  }

  getTimelineFormControl(field: string) {
    return this.timelineForm.get(field);
  }

  /**
   * Calls adding new WorkTimeTypes dialog
   */
  addWorkTimeType() {
    const workTimeTypesForm = this.getWorkTimeTypes();
    this.dialog.openDialog(AddTimeSlotComponent, {
      size: 'm',
      data: { workTimeTypesForm, timeSlotIndex: null },
    });
  }

  getWorkTimeTypesControls(filed: string, index: number) {
    return this.getWorkTimeTypes().controls[index].get(filed) as UntypedFormControl;
  }

  /**
   * Sets titles for the ngx-slider elements based on the configuration.
   * This method dynamically generates buttons with titles for each time slot and attaches event listeners.
   * @returns {void}
   */
  setTitles(): void {
    // Detecting changes in the component
    this.cdRef.detectChanges();

    // Selecting all ngx-slider-selection elements
    let elements = [...this.elementRef.nativeElement.querySelectorAll('.ngx-slider-selection')];

    // Iterating through each element
    elements.forEach((element, index) => {
      // Extracting extra percentage or defaulting to '00'
      let extra =
        this.dayTimeLineConfig.work_time_type[index]?.extra_percentage === 0
          ? '00'
          : this.dayTimeLineConfig.work_time_type[index]?.extra_percentage;

      // Creating the title to be displayed on the button
      let title = `${this.dayTimeLineConfig.work_time_type[index]?.name_id}-${extra}%`;

      // Dynamically updating the inner HTML of the element based on editMode status
      if (this.timelineForm.get('editMode').value) {
        element.innerHTML = `<div class="title"><button id="${index}" class="editBtn" title=${title}>
                          ${title}</button></div>`;
      } else {
        element.innerHTML = `<div class="title"><button id="${index}" class="disabled-btn" title=${title}>
                          ${title}</button></div>`;
      }
    });
    // Detecting changes again to ensure proper rendering
    this.cdRef.detectChanges();
    // Selecting all buttons with the 'editBtn' class
    const buttons = [...this.elementRef.nativeElement.querySelectorAll('.editBtn')];
    // Adding click event listeners to each button
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        // Opening the AddTimeSlotComponent in a dialog when a button is clicked
        if (this.timelineForm.get('editMode').value) {
          const workTimeTypesForm = this.getWorkTimeTypes();
          const timeSlotIndex = +button.id;
          this.dialog.openDialog(AddTimeSlotComponent, {
            size: 'm',
            data: { workTimeTypesForm, timeSlotIndex },
          });
        }
      });
    });
  }

  /**
   * Gets the ngx-slider slot config
   * @param timeSlot represent the Work Time Type
   * @returns config object
   */
  workTimeTypeOptions(timeSlot: TimeSlot): Options {
    return {
      floor: this.overTime.overtimeData?.over_time_setting?.day_start,
      ceil: this.overTime.overtimeData?.over_time_setting?.day_end,
      step: this.overTime.overtimeData?.over_time_setting?.slot_time,
      draggableRange: true,
      showTicks: true,
      tickStep: 1,
      showTicksValues: true,
      noSwitching: true,
      minRange: this.overTime.overtimeData?.over_time_setting?.slot_time,
      pushRange: true,
      getSelectionBarColor: (): string => {
        if (timeSlot.hasOwnProperty('color')) {
          return this.hexToRgbaString(timeSlot['color']);
        } else {
          return '';
        }
      },
      readOnly: this.timelineForm.get('editMode').value ? false : true,
    };
  }

  /**
   * Converts a hex color code to an RGBA string with full opacity to fit with ngx-slider library.
   * @param {string} hex - The input hex color code (e.g., "#RRGGBB").
   * @returns {string} - The resulting RGBA string.
   */
  hexToRgbaString(hex: string): string {
    // Extracting the red, green, and blue components from the hex color code
    const { r, g, b } = this.hexToRgba(hex);

    // Setting opacity to 1 (full opacity) and returning the RGBA string
    const opacity = 1;
    return `rgba(${r},${g},${b},${opacity})`;
  }

  /**
   * Converts a hex color code to an object with separate red, green, and blue components.
   * @param {string} hex - The input hex color code (e.g., "#RRGGBB").
   * @returns {{r: number, g: number, b: number} | null} - An object with red, green, and blue components, or null if the input is invalid.
   */
  hexToRgba(hex: string): { r: number; g: number; b: number } | null {
    // Regular expression to extract components from the hex color code
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    // Checking if the regular expression matched
    return result
      ? {
          // Parsing and converting hex values to decimal for red, green, and blue components
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null; // Returning null if the input is invalid
  }

  changeDayColor(event): void {
    this.getTimelineFormControl('color').setValue(event);
    this.dayInfo();
  }

  deleteWorkTimeType(index: number): void {
    this.getWorkTimeTypes().removeAt(index);
  }

  /**
   * Validates whether a set of time slots or entry types have overlapping time Work instrctions.
   * @param {TimeSlot[] | EntryType[]} workTimeTypes - The array of time slots or entry types to validate.
   * @returns {boolean} True if there are no overlapping intervals, false if overlaps exist.
   */
  validateTimeSlot(workTimeTypes: TimeSlot[] | EntryType[]): boolean {
    let valid = true;

    // Iterate over each time slot or entry type
    for (let i = 0; i < workTimeTypes.length; i++) {
      const timeSlot = workTimeTypes[i];

      // Compare with every other time slot or entry type
      for (let j = 0; j < workTimeTypes.length; j++) {
        if (i === j) {
          continue; // Skip self-comparison
        }
        const secondTimeSlot = workTimeTypes[j];

        // Check for different overlap scenarios
        const startInTimeSlot =
          timeSlot.starts_at > secondTimeSlot.starts_at && timeSlot.starts_at < secondTimeSlot.ends_at;
        const endInTimeSlot = timeSlot.ends_at > secondTimeSlot.starts_at && timeSlot.ends_at < secondTimeSlot.ends_at;
        const sameTimeTimeSlot =
          timeSlot.ends_at === secondTimeSlot.ends_at && timeSlot.starts_at === secondTimeSlot.starts_at;

        // If any overlap is found, set validity to false
        if (startInTimeSlot || endInTimeSlot || sameTimeTimeSlot) {
          valid = false;
        }
      }
    }
    return valid;
  }

  /**
   * For taking backups in every starting change on timeline work time types happens.
   * @param changeContext event from ngx-slider.
   */
  onUserChangeStart(changeContext: ChangeContext): void {
    this.tackBackUp();
  }
  /**
   * For taking backups in every ending change on timeline work time types happens.
   * @param changeContext event from ngx-slider.
   */
  onUserChangeEnd(changeContext: ChangeContext): void {
    if (this.arraysEqual(this.dayTimeLineConfig.work_time_type, this.workTimeTypesBackup)) {
      return;
    }

    if (!this.validateTimeSlot(this.dayTimeLineConfig.work_time_type)) {
      this.goBack();
    } else {
      this.sortTimeSlots();
      this.getWorkTimeTypes()?.setValue(this.dayTimeLineConfig.work_time_type, { emitEvent: false });
    }
    this.setTitles();
  }

  /**
   * Sort for WorkTimeTypes
   */
  sortTimeSlots() {
    this.dayTimeLineConfig.work_time_type?.sort((a: any, b: any) => {
      return a.starts_at - b.starts_at;
    });
  }

  tackBackUp(): void {
    this.workTimeTypesBackup = JSON.parse(JSON.stringify(this.dayTimeLineConfig.work_time_type));
  }

  /**
   * if any wrong happen then we restore last valid status by getting the last backup value
   */
  goBack(): void {
    this.dayTimeLineConfig.work_time_type = JSON.parse(JSON.stringify(this.workTimeTypesBackup));
    this.getWorkTimeTypes().setValue(this.dayTimeLineConfig.work_time_type, { emitEvent: false });
    this.notify.showNotification(this.translate.instant('input-validation.range-is-used'));
  }

  /**
   * Number to time converter
   * @param num number you want to convert
   * @returns Time after Convert
   */
  convertNumberToTime(num: number): string {
    const hour = Math.floor(num);
    const min = ((+(num % 1).toFixed(2) * 60) / 100).toFixed(2);
    const time = hour < 10 ? `0${hour}:${min.split('.')[1]}` : `${hour}:${min.split('.')[1]}`;
    return time;
  }

  dayInfo() {
    this.dayTimeLineConfig.name = this.getTimelineFormControl('name').value;
    this.dayTimeLineConfig.color = this.getTimelineFormControl('color').value;
  }

  editDayType() {
    this.dayTimeLineConfig.editable = true;
    this.enableTableEdit = !this.enableTableEdit;
    this.showDetails = true;
  }

  /**
   * Compares two arrays of objects for equality, considering the equality of object properties.
   * @param {Array} a - The first array to compare.
   * @param {Array} b - The second array to compare.
   * @returns {boolean} - True if arrays are equal, false otherwise.
   */
  arraysEqual(a, b) {
    // Check for reference equality
    if (a === b) return true;

    // Check for null or undefined
    if (a == null || b == null) return false;

    // Check for different array lengths
    if (a.length !== b.length) return false;

    // Iterate over each object in the array
    for (var i = 0; i < a.length; ++i) {
      // Check if all properties in the object are equal
      let flag = Object.keys(a[i]).every(key => a[i][key] === b[i][key]);

      // If any object property is not equal, return false
      if (!flag) return false;
    }

    // Arrays are equal
    return true;
  }
}
