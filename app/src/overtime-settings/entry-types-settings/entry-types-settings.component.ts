import { Component } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';

/**
 * Component for managing entry types settings.
 * @export
 * @class EntryTypesSettingsComponent
 */
@Component({
  selector: 'm4-entry-types-settings',
  templateUrl: './entry-types-settings.component.html',
  styleUrls: ['./entry-types-settings.component.scss'],
})
export class EntryTypesSettingsComponent {
  entryTypeSettingsForm: UntypedFormGroup;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  cardName = 'entry-types';

  constructor(public overTime: OverTimePage) {}

  /**
   * Checks if the current card is in edit mode.
   * @returns {boolean} - True if the current card is in edit mode, false otherwise.
   */
  checkEdit(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }

  /**
   * Opens the edit mode for the entry types settings.
   */
  openEdit(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Gets the entry types data.
   * @returns {*} The entry types data.
   */
  getEntries(): any {
    return this.overTime.overtimeData?.entry_types;
  }
}
