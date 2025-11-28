import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { Component } from '@angular/core';

/**
 * Ag-Grid cell renderer for displaying Month signature status.
 * @implements {ICellRendererAngularComp}
 */
@Component({
  selector: 'app-status-month',
  template: `
    <!-- Display user status icons -->
    <div *ngIf="cell.value">
      <ng-container *ngFor="let user of cell.value; let last = last">
        <!-- Icon for a supervisor -->
        <mat-icon [svgIcon]="user.id ? 'supervisor_check' : 'user'" *ngIf="!last"></mat-icon>
        <!-- Icon for an Manager -->
        <mat-icon [svgIcon]="user.id ? 'admin_check' : 'user'" *ngIf="last"></mat-icon>
      </ng-container>
    </div>
  `,
  styles: [
    `
      ::ng-deep .mat-icon[data-mat-icon-name='user'] {
        scale: 0.65 !important;
      }
    `,
  ],
})
export class StatusMonthCell implements ICellRendererAngularComp {
  /** The parameters of the Ag-Grid cell. */
  public cell?: ICellRendererParams;

  /**
   * Constructor of the StatusMonthCell.
   */
  constructor() {}

  /**
   * Initializes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   */
  agInit(params: ICellRendererParams): void {
    this.cell = params;
  }

  /**
   * Refreshes the cell with the provided parameters.
   * @param {ICellRendererParams} params - The parameters of the Ag-Grid cell.
   * @returns {boolean} - Indicates if the refresh was successful.
   */
  refresh(params: ICellRendererParams): boolean {
    this.cell = params;
    return true;
  }
}
