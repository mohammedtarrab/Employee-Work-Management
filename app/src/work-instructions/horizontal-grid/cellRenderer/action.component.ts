import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { Component } from '@angular/core';
import { CellService } from '../services/cell.service';
import { UntypedFormGroup } from '@angular/forms';
import { WorkInstructionsService } from '../../work-instructions.service';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
/**
 * Angular component representing a cell renderer for action buttons in ag-Grid.
 */
@Component({
  selector: 'm4-work-action-edit',
  template: `
    <div *ngIf="getCurrentId() >= -1 && cell?.data?.canAddWork" class="action-editing">
      <button
        mat-stroked-button
        (click)="edit()"
        color="yellow"
        *ngIf="getCurrentId() === -1"
        class="edit-row-icon-cell">
        <mat-icon svgIcon="edit_list"></mat-icon>
      </button>

      <div *ngIf="getCurrentId() === cell.data.id" class="action-editing">
        <button mat-stroked-button (click)="save()" color="save" [disabled]="getFormGroup().invalid">
          <mat-icon svgIcon="save"></mat-icon>
        </button>
        <button mat-stroked-button (click)="close()" color="gray">
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .action-editing {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        img {
          border-radius: 6px;
          width: 30px;
          height: 30px;
          margin: 0.5rem 0px;
          padding: 5px;
          display: flex;
          cursor: pointer;
          justify-content: center;
          &.show-save {
            border: 1px solid var(--statusGreen);
          }
          &.show-cancel {
            border: 1px solid var(--primaryColor);
          }
          &.show-edit {
            border: solid 1px #ceb35e;
          }
        }
      }
      .edit-row-icon-cell {
        opacity: 0;
        cursor: pointer;
      }
    `,
  ],
})
export class ActionCell implements ICellRendererAngularComp {
  public cell?: ICellRendererParams;
  days: UntypedFormGroup;
  constructor(
    private cellService: CellService,
    private workInsService: WorkInstructionsService,
    private notifierService: notifierService
  ) {}

  /**
   * Initializes the cell renderer with the provided parameters.
   * @param {ICellRendererParams} params - The cell renderer parameters.
   */
  agInit(params: ICellRendererParams): void {
    this.cell = params;
  }

  /**
   * Refreshes the cell renderer with the provided parameters.
   * @param {ICellRendererParams} params - The cell renderer parameters.
   * @returns {boolean} - Returns true.
   */
  refresh(params: ICellRendererParams): boolean {
    this.cell = params;
    return true;
  }

  /**
   * Returns the current ID from the cell service.
   * @returns {number} - The current ID.
   */
  getCurrentId() {
    return this.cellService.currentRow.getValue();
  }

  /**
   * Handles the click event when the edit button is clicked.
   * Checks if there is a day type, then sets the edit mode, deselects all rows, and updates the data.
   */
  edit() {
    if (this.workInsService.noDayType()) return;
    let newObj = { ...this.cell.data, editMode: true };
    this.cell.api.deselectAll();
    this.cell.node.setSelected(true);
    this.cell.node.setData(newObj);
    this.cellService.setCurrentRow(this.cell.data.id);
  }

  /**
   * Handles the click event when the save button is clicked.
   * Updates the single row using the work instruction service and updates the UI accordingly.
   */
  save() {
    this.workInsService.updateSingleRow(this.cell.data.id, this.getFormGroup().value)?.subscribe(res => {
      const data = res.data;
      const restoredRows = res.is_not_delete;

      if (data) {
        const starts_at = data.day_report?.workInstruction?.starts_at;
        const ends_at = data.day_report?.workInstruction?.ends_at;
        this.workInsService.workInstructionUpdater$.next({ starts_at, ends_at });
      }

      let days: any[] = JSON.parse(JSON.stringify(this.getFormGroup().value));
      let flag = 0;

      if (restoredRows.length === 0)
        for (let day in days) {
          days[day]['dayType'] = this.workInsService.dayTypes.find(date => date.id === days[day]?.day_type_id);
          if (
            typeof days[day].starts_at !== 'number' &&
            typeof days[day].ends_at !== 'number' &&
            typeof days[day].day_type_id !== 'number'
          ) {
            flag++;
            days[day].id = null;
            days[day].autoFill = false;
          }
        }
      else {
        for (let i = 0; i < restoredRows.length; i++) {
          const element = restoredRows[i];
          let found = false;

          // Search for matching day
          for (let day in days) {
            days[day]['dayType'] = this.workInsService.dayTypes.find(date => date.id === days[day]?.day_type_id);
            if (element.id === days[day].id) {
              found = true;
              days[day].starts_at = element.starts_at;
              days[day].ends_at = element.ends_at;
              // days[day]['dayType'] = this.workInsService.dayTypes.find(type => element.day_type_id === type.id);
              days[day]['day_type_id'] = element.day_type_id;
              break; // Once found, no need to continue searching
            }
          }

          // If no matching day is found, perform operations for non-matching case
          if (!found) {
            for (let day in days) {
              if (
                typeof days[day].starts_at !== 'number' &&
                typeof days[day].ends_at !== 'number' &&
                typeof days[day].day_type_id !== 'number'
              ) {
                days[day]['dayType'] = this.workInsService.dayTypes.find(type => type.id === days[day]?.day_type_id);
                days[day].id = null;
                days[day].autoFill = false;
                break; // No need to continue looping once a match is found
              }
            }
          }
        }
      }
      //  let days: any[] = JSON.parse(JSON.stringify(this.getFormGroup().value));
      let i = 0;
      for (let day in days) {
        if (res.successAddedWorkinstructions?.length !== 0) {
          if (
            typeof days[day]?.starts_at === 'number' &&
            typeof days[day]?.ends_at === 'number' &&
            typeof days[day]?.day_type_id === 'number'
          ) {
            days[day] = res.successAddedWorkinstructions[i];
            i++;
          } else {
            // days[day]['dayType'] = this.workInsService.dayTypes.find(type => type.id === days[day]?.day_type_id);
            days[day].id = null;
            days[day].autoFill = false;
          }
        } else {
          days[day]['dayType'] = this.workInsService.dayTypes.find(type => type.id === days[day]?.day_type_id);
          days[day].id = null;
          days[day].autoFill = false;
        }
      }
      this.getFormGroup().patchValue(days);
      for (let day in days)
        if (typeof days[day]?.ends_at === 'number' && typeof days[day]?.starts_at === 'number') {
          days[day]['dayType'] = this.workInsService.dayTypes.find(type => type.id === days[day]?.day_type_id);
        }
      let newObj = { ...this.cell.data, ...days, editMode: false, fieldBefore: flag < 7, workInsBug: false };
      this.getFormGroup().patchValue(newObj);
      this.cell.node.setData(newObj);
      this.cell.api.redrawRows({ rowNodes: [this.cell.node] });
      this.cellService.setCurrentRow(-1);
    });
  }

  /**
   * Returns the form group associated with the cell.
   * @returns {UntypedFormGroup} - The form group.
   */
  getFormGroup() {
    let formArray = this.cell?.context?.formArray.controls;
    return formArray[this.cell?.rowIndex] as UntypedFormGroup;
  }

  /**
   * Handles the click event when the close button is clicked.
   * Deselects all rows, updates the data, and resets the current row in the cell service.
   */
  close() {
    this.cell.api.deselectAll();
    let newObj = { ...this.cell.data, editMode: false, workInsBug: false };
    this.cell.node.setData(newObj);
    this.cellService.setCurrentRow(-1);
    this.cell.api.redrawRows({ rowNodes: [this.cell.node] });
    this.getFormGroup().patchValue(newObj);
  }
}
