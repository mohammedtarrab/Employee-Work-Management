import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { Component } from '@angular/core';

/**
 * Ag-Grid cell renderer for displaying over-period values.
 * @implements {ICellRendererAngularComp}
 */
@Component({
  selector: 'app-over-period',
  template: `
    <!-- Display over-period values based on different levels -->
    <div class="over-period">
      <ng-container *ngIf="!isPinned">
        <!-- Level 1: Less than 38% -->
        <div
          [ngStyle]="{ width: cell.value > 30 ? cell.value + '%' : '30%' }"
          *ngIf="cell.value < 38"
          class="level less-level">
          {{ cell.value | floatToTime }}
        </div>
        <!-- Level 2: Between 38% and 42% -->
        <div
          [ngStyle]="{ width: cell.value + '%' }"
          *ngIf="cell.value < 42 && cell.value >= 38"
          class="level mid-1-level">
          {{ cell.value | floatToTime }}
        </div>
        <!-- Level 3: Between 42% and 67% -->
        <div
          [ngStyle]="{ width: cell.value + '%' }"
          *ngIf="cell.value < 67 && cell.value >= 42"
          class="level mid-2-level">
          {{ cell.value | floatToTime }}
        </div>
        <!-- Level 4: Greater than or equal to 67% -->
        <div [ngStyle]="{ width: cell.value + '%' }" *ngIf="cell.value >= 67" class="level hight-level">
          {{ cell.value | floatToTime }}
        </div>
      </ng-container>
      <!-- Display total pinned value -->
      <ng-container *ngIf="isPinned">{{ cell.value }} </ng-container>
    </div>
  `,
  styles: [
    `
      .over-period {
        padding: 5px 0px !important;
      }
      .level {
        border-radius: 100px;
        padding: 4px 10px;
        font-size: 10px;
        line-height: 2.2;
        text-align: center;
      }
      .less-level {
        background: var(--statusBlue);
        color: var(--white);
      }
      .mid-1-level {
        background: var(--statusGreen);
        color: var(--white);
      }
      .mid-2-level {
        background: var(--statusYellow);
        color: var(--white);
      }
      .hight-level {
        background: var(--statusRed);
        color: var(--white);
      }
    `,
  ],
})
export class OverPeriodMonthCell implements ICellRendererAngularComp {
  /** The parameters of the Ag-Grid cell. */
  public cell?: ICellRendererParams;

  /** Flag indicating whether the row is pinned. */
  public isPinned: boolean = false;

  /**
   * Constructor of the OverPeriodMonthCell.
   */
  constructor() {}

  /**
   * Initializes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   */
  agInit(params: ICellRendererParams): void {
    this.cell = params;
    this.isPinned = params.node.isRowPinned();
  }

  /**
   * Refreshes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   * @returns {boolean} - Indicates if the refresh was successful.
   */
  refresh(params: ICellRendererParams): boolean {
    this.cell = params;
    this.isPinned = params.node.isRowPinned();
    return true;
  }

  /**
   * Returns the maximum of the provided value and 20.
   * @param {number} value - The input value.
   * @returns {number} - The maximum of the input value and 20.
   */
  max(value: number): number {
    return value > 20 ? value : 20;
  }
}
