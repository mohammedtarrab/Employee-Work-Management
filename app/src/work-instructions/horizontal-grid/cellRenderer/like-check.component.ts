import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { CellService } from '../services/cell.service';
import { GridService } from '../services/grid.service';
import { UntypedFormGroup } from '@angular/forms';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Displaying a 'like' indication when it is colored means that the employee has already set his work instructions
 * one time at least otherwise the employee has no Work instructions yet.
 */
@Component({
  selector: 'm4-work-like-check',
  template: `
    <div class="like-action">
      <div *ngIf="getValue() === -2 && !pinned">
        <mat-checkbox [checked]="false" color="primary" (change)="check($event.checked)" style="margin-left:6px">
        </mat-checkbox>
      </div>
      <div class="actions-buttons" *ngIf="getValue() === -2 && pinned">
        <button mat-stroked-button (click)="save()" color="save" [disabled]="getPinnedForm()?.invalid">
          <mat-icon svgIcon="save"></mat-icon>
        </button>
        <button mat-stroked-button (click)="clear()" color="gray">
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>
      <div *ngIf="!pinned">
        <button mat-icon-button style="pointer-events:none">
          <mat-icon svgIcon="fill_like" *ngIf="cell?.data?.fieldBefore"></mat-icon>
          <mat-icon svgIcon="like" *ngIf="!cell?.data?.fieldBefore"></mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      img {
        border-radius: 6px;
        width: 30px;
        padding: 5px;
        cursor: pointer;
        &.show-save {
          border: 2px solid var(--primaryColor);
        }
        &.show-cancel {
          border: 2px solid var(--gray);
        }
        &.like-icon {
          cursor: auto;
          width: 30px;
        }
        &.like-fill-icon {
          cursor: auto;
          width: 29px;
        }
      }
      .actions-buttons {
        display: flex;
        column-gap: 0.2em;
      }
      .like-action {
        display: flex;
        align-items: center;
        column-gap: 0.5em;
      }
    `,
  ],
})
export class LikeOrSelect implements ICellRendererAngularComp {
  public cell?: ICellRendererParams;
  public data?: any;
  public checked: boolean = false;
  public pinned: boolean = false;
  public translateAccess = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  constructor(
    private girdService: GridService,
    private cellService: CellService,
    private notifier: notifierService,
    private translate: TranslateService
  ) {}

  /**
   * Gets the current value from the cell service.
   * @returns {number} - The current value from the cell service.
   */
  getValue() {
    return this.cellService.currentRow.getValue();
  }

  agInit(params: ICellRendererParams): void {
    this.cell = params;
    this.pinned = params.data['isPinned'];
    this.data = { ...params.data, is_checked: false };
  }

  refresh(params: ICellRendererParams): boolean {
    this.data = { ...params.data, checked: this.data.checked };
    this.pinned = params.data['isPinned'];
    this.cell = params;
    this.data = { ...params.data, is_checked: false };
    return true;
  }

  /**
   * Handles the checkbox check event.
   * @param {boolean} selected - Indicates whether the checkbox is selected.
   */
  check(selected: boolean) {
    if (selected) {
      this.cell.node.setSelected(true);
    } else {
      this.cell.node.setSelected(false);
    }
    this.data.checked = selected;
  }

  /**
   * Handles the save action for the group edit.
   */
  save(): void {
    // Get the form array and selected rows from the grid.
    const formArray = this.cell.context.formArray.controls;
    const rows = this.cell.api.getSelectedRows();

    // Arrays to store employee IDs and instructions.
    const employeeIds = [];
    const instructions = [];
    let flag = false;

    // Extract employee IDs from the selected rows.
    rows.forEach(row => {
      employeeIds.push(row.id);
    });

    // Check if there is a form array and process group days.
    if (formArray?.length) {
      const groupDays = formArray[formArray?.length - 1]?.value;

      // Iterate through the group days.
      for (const day in groupDays) {
        // Check if the day is selected and not in the out month.
        if (groupDays[day].is_checked && !groupDays[day].out_month) {
          instructions.push(groupDays[day]);

          // Check validity of starts_at, ends_at, and day_type_id.
          if (typeof groupDays[day]?.starts_at !== 'number') {
            this.notifier.showNotification(this.translate.instant(this.translateAccess + '.start-required'));
            flag = true;
            break;
          } else if (typeof groupDays[day]?.ends_at !== 'number') {
            this.notifier.showNotification(this.translate.instant(this.translateAccess + '.end-required'));
            flag = true;
            break;
          } else if (typeof groupDays[day]?.day_type_id !== 'number') {
            this.notifier.showNotification(this.translate.instant(this.translateAccess + '.day-type-required'));
            flag = true;
            break;
          }
        }
      }
    }

    // Check if there are instructions.
    if (instructions.length === 0) {
      this.notifier.showNotification(this.translate.instant(this.translateAccess + '.at-least-day'));
      return;
    }

    // Check if there are selected employees.
    if (employeeIds.length === 0) {
      this.notifier.showNotification(this.translate.instant(this.translateAccess + '.at-least-employee'));
      return;
    }

    // If everything is valid, trigger the group edit.
    if (!flag) {
      this.cellService.groupEdit.next({ instructions, employeeIds });
    }
  }

  /**
   * Retrieves the form group representing the pinned row in the grid.
   * If no pinned row exists, returns null.
   */
  getPinnedForm(): UntypedFormGroup | null {
    // Get the form array from the context.
    const formArray = this.cell.context.formArray.controls;

    // Check if there is a form array.
    if (formArray.length) {
      // Retrieve the last form group (pinned row) from the form array.
      const pinned = formArray[formArray.length - 1] as UntypedFormGroup;
      return pinned;
    } else {
      // If no form array exists, return null.
      return null;
    }
  }

  /**
   * Clears the pinned row and resets the grid state.
   */
  clear(): void {
    // Remove the pinned row data from the bottom of the grid.
    this.cell.api?.setPinnedBottomRowData([]);

    // Deselect all rows in the grid.
    this.cell.api.deselectAll();

    // Set the edit mode state to false in the grid service.
    this.girdService.setEditMode(false);

    // Set the current row to -1 in the cell service.
    this.cellService.setCurrentRow(-1);

    // Update the data object to reflect the cleared state.
    this.data.editMode = false;

    // Update the data in the grid node.
    this.cell.node.setData(this.data);
  }
}
