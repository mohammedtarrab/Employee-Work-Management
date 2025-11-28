import { Component, OnInit } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';

@Component({
  selector: 'm4-time-settings-projects',
  templateUrl: './time-settings-projects.component.html',
  styleUrls: ['./time-settings-projects.component.scss'],
})
export class TimeSettingsProjectsComponent implements OnInit {
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;
  cardName = 'projects';

  constructor(public overTime: OverTimePage) {}

  ngOnInit(): void {}

  /**
   * Checks if the current card is in edit mode.
   * @returns {boolean} True if the current card is in edit mode, false otherwise.
   */
  checkEdit(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }

  /**
   * Opens the edit mode for the card.
   */
  openEdit(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Retrieves the projects from the overtime data.
   * @returns {any[]} An array of projects.
   */
  getProjects(): any[] {
    return this.overTime.overtimeData?.projects;
  }
}
