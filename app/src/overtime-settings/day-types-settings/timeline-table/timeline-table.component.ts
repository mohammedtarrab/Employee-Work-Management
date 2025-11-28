import { Component, OnInit, ElementRef, Input, ViewChild } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { OverTimePage } from '../../overtime-settings.listener.component';
import { take } from 'rxjs/operators';
import { AddTimeSlotComponent } from '../../../shared/dialogs/add-time-slot/add-time-slot.component';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';

/**
 * Component for managing timeline table settings.
 * @export
 * @class TimelineTableComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-timeline-table',
  templateUrl: './timeline-table.component.html',
  styleUrls: ['./timeline-table.component.scss'],
})
export class TimelineTableComponent implements OnInit {
  @Input() timelineForm: UntypedFormGroup;
  @Input() formArray: UntypedFormArray;
  @Input() controlIndex: number;
  @ViewChild('tableTimeLine') tableTimeLine: ElementRef;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  /**
   * Backup of the timeline form value.
   * @type {*}
   */
  backup: any;

  /**
   * Index associated with the timeline form.
   * @type {string}
   */
  index: string = '';

  constructor(
    public overTime: OverTimePage,
    private dialog: DialogService,
    private fb: UntypedFormBuilder
  ) {}

  ngOnInit(): void {
    /** Taking backup for the timline slots (work time types) */
    this.tackBack();
    this.index = this.timelineForm.get('id')?.value;
    if (!this.index) {
      this.index = 'newDay';
      this.overTime.openEditMode(this.index);
    }
  }

  getWorkTimeTypes(): any[] {
    return this.getWorkArray()?.controls;
  }

  /**
   * Checks if the card can be opened.
   * @returns {boolean}
   */
  checkIfCanOpen(): boolean {
    return this.overTime.currentCardOpened == this.index;
  }

  /**
   * Opens the edit mode for the card.
   */
  openEdit(): void {
    if (!this.overTime.isTimeManager()) return;
    if (!this.overTime.currentCardOpened) {
      this.timelineForm.get('editMode').setValue(true);
      this.overTime.openEditMode(this.index);
    } else {
      /** For showing There is an edit mode for a card Already opened */
      this.overTime.notifyMessage();
    }
  }

  /**
   * Gets the work array from the timeline form.
   * @returns {UntypedFormArray}
   */
  getWorkArray(): UntypedFormArray {
    return this.timelineForm.get('workTimeTypes') as UntypedFormArray;
  }

  /**
   * Checks if it's a new day.
   * @returns {boolean}
   */
  isNewDay(): boolean {
    return this.checkIfCanOpen() && this.index === 'newDay';
  }

  /**
   * Closes the edit mode and restores the form values.
   */
  close(): void {
    this.getWorkArray().clear();
    this.backup?.workTimeTypes?.forEach((work, index) => {
      let work_group = this.fb.group({
        starts_at: [work.starts_at],
        ends_at: [work.ends_at],
        work_time_type_id: [work.work_time_type_id],
        id: [work.id],
        title: [work.title],
        name_id: [work.name_id],
        color: [work.color],
        work_type: [work.work_type],
        extra_percentage: [work.extra_percentage],
        description: [''],
      });
      this.getWorkArray().push(work_group, { emitEvent: index === this.backup?.workTimeTypes?.length - 1 });
    });
    this.timelineForm.get('editMode').setValue(false);
    this.timelineForm.get('color').setValue(this.backup.color);
    this.timelineForm.get('name').setValue(this.backup.name);
    this.timelineForm.get('day_type_num').setValue(this.backup.day_type_num);
    this.timelineForm.get('type').setValue(this.backup.type);
    this.overTime.closeEditMode();
  }

  /**
   * Gets the value of a specific field in a control.
   * @param {any} control - The control.
   * @param {string} field - The field name.
   * @returns {*}
   */
  getContValue(control: any, field: string): any {
    return control.get(field).value;
  }

  /**
   * Opens the add work time type dialog.
   */
  addWorkTimeType(): void {
    if (!this.overTime.isTimeManager()) return;
    this.dialog
      .openDialog(AddTimeSlotComponent, {
        size: 'm',
        data: {
          workTimeTypesForm: this.getWorkArray(),
          timeSlotIndex: null,
          workTimeTypes: this.overTime.overtimeData?.work_time_types,
        },
      })
      .pipe(take(1))
      .subscribe(res => {
        /** After add then Scroll to bottom */
        this.overTime.scrollToBottom(this.tableTimeLine);
      });
  }

  /**
   * Opens the edit work time type dialog.
   * @param {number} index - The index of the work time type.
   */
  editWorkTimeType(index: number): void {
    this.dialog.openDialog(AddTimeSlotComponent, {
      size: 'm',
      data: {
        workTimeTypesForm: this.getWorkArray(),
        timeSlotIndex: index,
        workTimeTypes: this.overTime.overtimeData?.work_time_types,
      },
    });
  }

  /**
   * Takes a backup of the timeline form slots (work time types).
   */
  tackBack(): void {
    this.backup = JSON.parse(JSON.stringify(this.timelineForm.value));
  }

  /**
   * Saves the day type changes.
   */
  saveDayType(): void {
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res === true) {
        if (!this.isNewDay()) {
          this.overTime.editDayType(this.timelineForm.value, this.getWorkArray()?.value)?.subscribe((overtime: any) => {
            this.tackBack();
            this.overTime.closeEditMode();
            this.timelineForm.get('editMode').setValue(false);
            /** Simply order the Work time types. */
            let data = this.overTime.fixWorkTimeTypes(overtime.workTimeTypes);
            this.overTime.overtimeData.work_time_types = data;
          });
        } else {
          this.overTime.addDayType(this.timelineForm.value, this.getWorkArray()?.value)?.subscribe((overtime: any) => {
            this.tackBack();
            this.overTime.closeEditMode();
            this.index = overtime.data.id;
            this.timelineForm.get('id').setValue(this.index);
            /** Simply order the Work time types. */
            let data = this.overTime.fixWorkTimeTypes(overtime.workTimeTypes);
            this.overTime.overtimeData.work_time_types = data;
            this.timelineForm.get('editMode').setValue(false);
          });
        }
      }
    });
  }

  /**
   * Deletes a work time slot at the specified index.
   * @param {number} index - The index of the work time slot (work time type).
   */
  deleteWork(index: number): void {
    this.getWorkArray().removeAt(index);
  }

  /**
   * Deletes the day type, triggering a confirmation dialog if applicable.
   */
  deleteDayType(): void {
    if (!this.overTime.isTimeManager() || this.timelineForm.get('is_used')?.value) return;

    if (this.isNewDay()) {
      this.overTime.closeEditMode();
      this.formArray.removeAt(this.formArray.length - 1);
    } else {
      this.dialog
        .openDialog(DeleteDialogComponent, {
          size: 's',
          data: {
            title: 'delete-day',
            nameToDelete: this.formArray.at(this.controlIndex).value['name'],
            msg: 'delete-msg',
          },
        })
        .subscribe(res => {
          if (res === 'delete') {
            this.overTime.deleteDayType(+this.index).subscribe(res => {
              this.formArray.removeAt(this.controlIndex);
              this.overTime.checkValueUnique(this.formArray, 'day_type_num');
              this.overTime.overtimeData.work_time_types = res.workTimeTypes;
            });
          }
        });
    }
  }

  /**
   * Gets the work type based on the provided type number.
   * @param {number} type - The work type number.
   * @returns {string} - The translated work type.
   */
  getWorkType(type: number): string {
    if (type) return this.translationAccess + '.' + this.overTime.show_work_type[type];
    return '';
  }
}
