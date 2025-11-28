import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { Component } from '@angular/core';
/**
 * !! NOT Implemented !! *
 * */
@Component({
  selector: 'app-time',
  template: ` <div></div> `,
  styles: [``],
})
export class TimeMonthCell implements ICellRendererAngularComp {
  public cell?: ICellRendererParams;
  constructor() {}

  agInit(params: ICellRendererParams): void {
    this.cell = params;
  }

  refresh(params: ICellRendererParams): boolean {
    this.cell = params;

    return true;
  }
}
