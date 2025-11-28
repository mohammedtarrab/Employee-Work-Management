import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams, IHeaderParams } from 'ag-grid-community';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Angular component for rendering a custom header cell with export options for sales data in ag-Grid.
 */
@Component({
  template: `
    <div class="departure" *ngIf="checkDepartureTime() && !params?.node?.rowPinned">{{ '-' }}</div>
    <div *ngIf="!(checkDepartureTime() && !params?.node?.rowPinned)">{{ params?.value }}</div>
  `,
  styles: [
    `
      .departure {
        width: 35%;
        border-radius: 100px;
        padding: 4px 10px;
        font-size: 10px;
        line-height: 2.2;
        text-align: center;
        background: #ee5847;
        color: var(--white);
        // --errorColor: #dc3545;
        // --statusRed: #ff6b6b;
      }
    `,
  ],
})
export class ActualDepartureTime implements ICellRendererAngularComp {
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.listOfAnnualReport;
  public params: ICellRendererParams;
  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  refresh(params: ICellRendererParams<any>) {
    return false;
  }
  checkDepartureTime(): boolean {
    if (
      this.params?.data?.actual_arrival &&
      !this.params?.data?.edit_departure &&
      !this.params?.data?.actual_departure
    ) {
      return true;
    } else if (
      this.params?.data?.edit_arrival &&
      !this.params?.data?.edit_departure &&
      !this.params?.data?.actual_departure
    ) {
      return true;
    } else {
      return false;
    }
  }
}
