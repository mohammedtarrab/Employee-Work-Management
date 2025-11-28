import { Component, OnInit, Input } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { EntryType } from '../../../interfaces/overtime/entry-type.interface';
import { AddEntryComponent } from '../../../shared/dialogs/add-entry/add-entry.component';

@Component({
  selector: 'm4-entries-table',
  templateUrl: './entries-table.component.html',
  styleUrls: ['./entries-table.component.scss'],
})
/**
 * This is for showing the day report timeline entries table with able to edit or delete the entries.
 */
export class EntriesTableComponent implements OnInit {
  @Input() formGroup: UntypedFormGroup;
  @Input() entryTypes: EntryType[];
  @Input() timesForm: UntypedFormGroup;
  @Input() dayTimeLineConfig;
  @Input() settingOptions;
  unAvailableTimes: { starts_at: number; ends_at: number }[];
  translationAccessWork = availableRoutes.employeeTimeManagement + '.work-details';
  translationAccess = availableRoutes.employeeTimeManagement + '.fill-in-day-report';

  constructor(private dialog: DialogService) {}

  ngOnInit(): void {
    // No Need For Unavailable Times For Special Employees
    if (this.settingOptions) {
      this.unAvailableTimes = [
        { starts_at: this.dayTimeLineConfig.day_start, ends_at: this.settingOptions.starts_at },
        { starts_at: this.settingOptions.ends_at, ends_at: this.dayTimeLineConfig.day_end },
      ];
    } else
      this.unAvailableTimes = [
        { starts_at: this.dayTimeLineConfig.day_start, ends_at: this.dayTimeLineConfig.day_start },
        { starts_at: this.dayTimeLineConfig.day_end, ends_at: this.dayTimeLineConfig.day_end },
      ];
  }

  getEntries() {
    return this.formGroup.get('entries') as UntypedFormArray;
  }

  getEntriesControls() {
    return this.getEntries().controls as UntypedFormGroup[];
  }

  getIndexedControls(field: string, index: number) {
    return this.getEntries().controls[index]?.get(field).value;
  }

  getFieldValue(field: string) {
    return this.timesForm.get(field).value;
  }

  /** for showing the entry dialog to add new entries. */
  addEntry() {
    if (this.checkIfStart()) return;
    if (this.getFieldValue('edit_arrival') === null) return;
    this.dialog.openDialog(AddEntryComponent, {
      size: 'm',
      data: {
        config: this.dayTimeLineConfig,
        entryTypesForm: this.getEntries(),
        timeSlotIndex: null,
        entryTypes: this.entryTypes,
        unAvailableTimes: this.unAvailableTimes,
        pins: { comeTime: this.getFieldValue('edit_arrival'), leaveTime: this.getFieldValue('edit_departure') },
      },
    });
  }

  deleteEntry(id: number, entry: any) {
    this.getEntries().removeAt(id);
  }

  /** for showing the entry dialog to edit existing entries. */
  editEntry(index: number) {
    this.dialog.openDialog(AddEntryComponent, {
      size: 'm',
      data: {
        config: this.dayTimeLineConfig,
        entryTypesForm: this.getEntries(),
        timeSlotIndex: index,
        entryTypes: this.entryTypes,
        unAvailableTimes: this.unAvailableTimes,
        pins: {
          comeTime: this.getFieldValue('edit_arrival'),
          leaveTime: this.getFieldValue('edit_departure'),
        },
      },
    });
  }

  /**
   * This for handling the number then convert it to time.
   * @param num Pass number that coming from backend represent the time but in number shape.
   * @returns the converted time from the number that you will pass it to the function.
   */
  convertNumberToTime(num: number): string {
    const hour = Math.floor(num);
    const min = ((+(num % 1).toFixed(2) * 60) / 100).toFixed(2);
    const time = hour < 10 ? `0${hour}:${min.split('.')[1]}` : `${hour}:${min.split('.')[1]}`;
    return time;
  }

  /**
   * @returns boolean when true the employee not set the arrival time he can not add entries else he can add entry.
   */
  checkIfStart() {
    return this.getFieldValue('edit_arrival') === null;
  }
}
