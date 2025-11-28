import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { CellService } from '../services/cell.service';

/**
 * For displaing the name of day Weeks in Work instrcutions table.
 */
@Component({
  selector: 'm4-work-day-header',
  template: `
    <div *ngIf="params?.date" class="date-header">
      <div>
        {{ (params.date | dateNoYear: translate.currentLang) + ' ' + params.displayName }}
      </div>
    </div>
  `,
  styles: [
    `
      .date-header {
        display: flex;
        align-items: center;
        justify-content: center;
        column-gap: 0.4em;
        .arr-icon {
          scale: 2.2;
        }
      }
    `,
  ],
})
export class DayHeader implements IHeaderAngularComp {
  public params;
  constructor(
    public cellService: CellService,
    public translate: TranslateService
  ) {}
  agInit(params): void {
    this.params = params;
  }
  getWeek() {
    return this.cellService.currentDay.getValue();
  }
  refresh(params) {
    return true;
  }
}
