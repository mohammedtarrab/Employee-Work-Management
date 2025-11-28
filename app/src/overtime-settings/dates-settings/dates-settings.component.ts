import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';

/**
 * Component for showing date settings.
 * @export
 * @class DatesSettingsComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-dates-settings',
  templateUrl: './dates-settings.component.html',
  styleUrls: ['./dates-settings.component.scss'],
})
export class DatesSettingsComponent implements OnInit {
  /**
   * Form group for date settings.
   * @type {UntypedFormGroup}
   */
  datesSettingsForm: UntypedFormGroup;

  /**
   * The card name associated with date settings.
   * @type {string}
   */
  cardName: string = 'dates-settings';

  /**
   * Translation access string.
   * @type {string}
   */
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  /**
   * Creates an instance of DatesSettingsComponent.
   * @param {OverTimePage} overTime - The overTime page for handling overtime data.
   */
  constructor(public overTime: OverTimePage) {}

  /**
   * Lifecycle hook called after Angular initializes the component.
   */
  ngOnInit(): void {}

  /**
   * Enters edit mode for date settings.
   */
  enterEditMode(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Checks if the current card is opened.
   * @returns {boolean}
   */
  checkOpened(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }
}
