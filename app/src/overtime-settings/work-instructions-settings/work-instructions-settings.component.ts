import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';
/**
 * Component for managing Work instructions settings default times.
 * @export
 * @class WorkInstructionsSettingsComponent
 */
@Component({
  selector: 'm4-work-instructions-settings',
  templateUrl: './work-instructions-settings.component.html',
  styleUrls: ['./work-instructions-settings.component.scss'],
})
export class WorkInstructionsSettingsComponent implements OnInit {
  datesSettingsForm: UntypedFormGroup;
  cardName = 'work-instructions-settings';
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  constructor(public overTime: OverTimePage) {}

  ngOnInit(): void {}

  /**
   * Enters the edit mode for the work instructions settings.
   */
  enterEditMode(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Checks if the work instructions settings card is currently opened.
   * @returns {boolean} True if the card is opened; otherwise, false.
   */
  checkOpened(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }
}
