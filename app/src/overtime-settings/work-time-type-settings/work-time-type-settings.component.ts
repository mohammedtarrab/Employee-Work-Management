import { Component } from '@angular/core';
import { OverTimePage } from '../overtime-settings.listener.component';
import { availableRoutes } from 'src/app/core/constants/routes';

@Component({
  selector: 'm4-work-time-type-settings',
  templateUrl: './work-time-type-settings.component.html',
  styleUrls: ['./work-time-type-settings.component.scss'],
})
export class WorkTimeTypeSettingsComponent {
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  cardName = 'work-time-type';

  /**
   * Constructor for the WorkTimeTypeSettingsComponent.
   * @param {OverTimePage} overTime - The OverTimePage service for managing overtime settings.
   */
  constructor(public overTime: OverTimePage) {}

  /**
   * Opens the edit mode for the work time type settings.
   */
  openEdit(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Checks if the current card is in edit mode.
   * @returns {boolean} True if the current card is in edit mode, otherwise false.
   */
  checkEdit(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }

  /**
   * Gets the work time types data from the overtime settings.
   * @returns {any} An array containing work time types data.
   */
  getWorkTimeTypes(): any {
    return this.overTime.overtimeData?.work_time_types;
  }

  /**
   * Gets the translated work type based on the provided type.
   * @param {number} type - The work type.
   * @returns {string} The translated work type.
   */
  getWorkType(type: number): string {
    if (type) return this.translationAccess + '.' + this.overTime.show_work_type[type];
    return '';
  }
}
