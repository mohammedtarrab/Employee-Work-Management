import { Component, Input, OnInit } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { OverTimePage } from '../overtime-settings.listener.component';

/**
 * Component for displaying attendance types.
 * @export
 * @class AttendanceTypesComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-attendance-types',
  templateUrl: './attendance-types.component.html',
  styleUrls: ['./attendance-types.component.scss'],
})
export class AttendanceTypesComponent implements OnInit {
  /**
   * Access translation string.
   * @type {string}
   */
  accessTranslation: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  /**
   * The card name associated with attendance types.
   * @type {string}
   */
  cardName: string = 'attendanceTypes';
  constructor(public overTime: OverTimePage) {}
  ngOnInit(): void {

  }

  /**
   * Checks if the current card is in edit mode.
   * @returns {boolean}
   */
  checkEdit(): boolean {
    return this.overTime.currentCardOpened === this.cardName;
  }

  /**
   * Opens the edit mode for the attendance types card.
   */
  openEdit(): void {
    this.overTime.openEditMode(this.cardName);
  }

  /**
   * Gets the attendance types data from the overtime parent class.
   * @returns {any[]} - The array of attendance types.
   */
  getAttendanceTypes(): any[] {
    return this.overTime.overtimeData?.attendance_types;
  }
}
