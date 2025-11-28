import { Component, OnInit } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';
/**
 * Component for managing Break types settings.
 * @export
 * @class TimeSettingsBreaksComponent
 */
@Component({
  selector: 'm4-time-settings-breaks',
  templateUrl: './time-settings-breaks.component.html',
  styleUrls: ['./time-settings-breaks.component.scss'],
})
export class TimeSettingsBreaksComponent implements OnInit {
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  cardName = 'breaks';

  constructor(public overTime: OverTimePage) {}

  ngOnInit(): void {}

  /**
   * Checks if the current card is in edit mode.
   * @returns {boolean} - True if the current card is in edit mode, false otherwise.
   */
  checkEdit() {
    return this.overTime.currentCardOpened === this.cardName;
  }
  /**
   * Opens the edit mode for the Break types settings.
   */
  openEdit() {
    this.overTime.openEditMode(this.cardName);
  }
  /**
   * Gets the Break types data.
   * @returns {*} The Break types data.
   */
  getBreaks() {
    return this.overTime.overtimeData?.breaks;
  }
}
