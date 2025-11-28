import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { WorkInstructionsService } from '../../work-instructions.service';
/**
 * Service responsible for managing cell-related data and interactions within the Employee work management module.
 * @remarks This service provides BehaviorSubjects and Subjects for tracking the current row, current day, and initiating actions
 * such as refreshing rows and group editing.
 *
 */
@Injectable({ providedIn: 'root' })
export class CellService {
  /** BehaviorSubject representing the current row in the Employee work management grid. */
  public currentRow = new BehaviorSubject<number>(-1);

  /** BehaviorSubject representing the current day in the Employee work management grid. */
  public currentDay = new BehaviorSubject<string>('');

  /** Subject used to request the refresh of rows in the Employee work management grid. */
  public refreshRows = new Subject<boolean>();

  /** Subject used to initiate group editing actions in the Employee work management grid. */
  public groupEdit = new Subject<any>();

  /**
   * Constructs the CellService.
   * @param workInsService - The WorkInstructionsService for additional functionality.
   */
  constructor(private workInsService: WorkInstructionsService) {}

  /**
   * Sets the current row to the specified row ID.
   * @param rowId - The ID of the row to set as the current row.
   */
  setCurrentRow(rowId: number) {
    this.currentRow.next(rowId);
  }

  /**
   * Sets the date for the previous week based on the provided date, updating the current day accordingly.
   * @param date - The reference date for calculating the previous week.
   */
  setPreviousWeek(date: string) {
    let x = new Date(date);
    x.setDate(x.getDate() - 6);
    if (this.workInsService.firstDate <= x) {
      if (this.currentRow.getValue() !== -1) {
        this.currentRow.next(-1);
      }
      this.currentDay.next(x.toISOString().split('T')[0]);
    }
  }

  /**
   * Sets the date for the next week based on the provided date, updating the current day accordingly.
   * @param date - The reference date for calculating the next week.
   */
  setNextWeek(date: string) {
    let x = new Date(date);
    if (x < this.workInsService.lastDate) this.currentDay.next(date);
  }
}
