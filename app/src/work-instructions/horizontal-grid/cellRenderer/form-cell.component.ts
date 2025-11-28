import { Component } from '@angular/core';
import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { EmployeeRow } from '../../../interfaces/work-instructions/work-instructions.interface';
import { WorkInstructionsService } from '../../work-instructions.service';
import { CellService } from '../services/cell.service';
/**
 * Angular component representing a cell renderer for a form cell in ag-Grid
 * Contains Start-End work instrcutions fields and the Day type fields.
 */
@Component({
  selector: 'm4-work-form-cell',
  template: `
    <ng-container>
      <ng-container *ngIf="cellData && cellData[key] && !cellData[key]?.autoFill">
        <div *ngIf="(!params?.data?.editMode || previousMonth()) && !params.data?.isPinned" class="view-row">
          <div class="view-node">
            <span>{{ cellData[key]?.starts_at | floatToTime }}</span>
            <span *ngIf="cellData[key]?.starts_at !== null && cellData[key]?.starts_at !== ''"> -</span>
            <span>{{ cellData[key]?.ends_at | floatToTime }}</span>
          </div>
          <span class="day-type-cell">{{ cellData[key]?.dayType?.name }}</span>
        </div>
      </ng-container>
      <!-- Start Updates -->
      <form *ngIf="isEditMode() && !previousMonth()" [formGroup]="formGroup">
        <div [formGroupName]="key" class="form-row-edit">
          <mat-checkbox *ngIf="params.data?.isPinned" formControlName="is_checked" color="primary" class="check-work">
          </mat-checkbox>
          <div class="form-cell-edit">
            <div class="form-row-edit">
              <!-- From Time -->
              <app-time-picker-drop
                [required]="false"
                style="width:45%"
                [resetControl]="true"
                [valueControl]="getField(key, 'starts_at')"
                [fieldName]="params.context.translate + '.from'"
                [v]="getField(key, 'starts_at')?.value"
                [min]="workService.overTimeSettings.day_start"
                [max]="workService.overTimeSettings.day_end"
                [endControl]="getField(key, 'ends_at')"
                [fullWidth]="true"
                [withEqual]="true"
                [slot]="workService.overTimeSettings.work_step"></app-time-picker-drop>
              <!-- Start Time -->
              <app-time-picker-drop
                [required]="false"
                style="width:45%"
                [valueControl]="getField(key, 'ends_at')"
                [startControl]="getField(key, 'starts_at')"
                [fieldName]="params.context.translate + '.to'"
                [withEqual]="true"
                [resetControl]="true"
                [fullWidth]="true"
                [v]="getField(key, 'ends_at')?.value"
                [min]="workService.overTimeSettings.day_start"
                [max]="workService.overTimeSettings.day_end"
                [slot]="workService.overTimeSettings.work_step"></app-time-picker-drop>
            </div>
            <!-- Day Type -->
            <mat-form-field appearance="outline" class="dayTypeCell">
              <mat-label>{{ params.context.translate + '.label' | translate }}</mat-label>
              <mat-select formControlName="day_type_id">
                <mat-option value=""> </mat-option>
                <mat-option *ngFor="let dayType of workService.dayTypes" [value]="dayType.id">
                  {{ dayType.name }}
                </mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </form>
      <!-- End Updates -->
    </ng-container>
  `,
  styles: [
    `
      .form-row-edit ::ng-deep {
        .mat-form-field-infix {
          width: auto !important;
        }
      }

      .view-row {
        display: flex;
        flex-direction: column;
        padding: 5px 0px;
        .view-node {
          display: flex;
          align-items: center;
          justify-content: space-evenly;
        }
        .day-type-title {
          text-align: center;
        }
      }

      .form-cell-edit {
        display: flex;
        row-gap: 0.3em;
        flex-direction: column;
        width: 100%;
      }
      .form-row-edit {
        display: flex;
        width: 100%;
        height: 43%;
        margin-top: 5px;
        justify-content: space-between;
      }
      .day-type-cell {
        text-align: center;
      }
      .dayTypeCell {
        width: 95%;
        margin-left: 2px;
        padding: 0 !important;
      }
      .check-work {
        position: absolute;
        top: 43px;
        left: 0px;
      }
      .divide {
        position: relative;
        width: 6px;
        left: 5px;
        top: 9px;
      }
    `,
  ],
})
export class FormCellComponent {
  formArray: UntypedFormArray;
  formGroup: UntypedFormGroup;
  cellData: EmployeeRow;
  params: any;
  key: string;
  index: number;
  columnName: string;

  constructor(
    public workService: WorkInstructionsService,
    private cellService: CellService
  ) {}

  /**
   * Initializes the component with the provided parameters.
   * @param {any} params - The parameters for the component.
   */
  init(params: any) {
    this.key = params.context.createKey(params.columnApi, params.column);
    this.cellData = JSON.parse(JSON.stringify(params.data));
    this.params = params;
    this.formArray = params.context.formArray;

    if (params.data['isPinned']) {
      let index = params.context.formArray.controls.length;
      this.formGroup = this.formArray.at(index - 1) as UntypedFormGroup;
    } else {
      this.index = params.rowIndex;
      this.formGroup = this.formArray.at(params.rowIndex) as UntypedFormGroup;
    }
  }

  agInit(params: any) {
    this.init(params);
    return true;
  }

  refresh(params: any): boolean {
    this.init(params);

    return true;
  }

  /**
   * Gets the form field by key and field name.
   * @param {string} key - The key for the form group.
   * @param {string} field - The field name.
   * @returns {UntypedFormControl} - The form control for the specified field.
   */
  getField(key: string, field: string) {
    return (this.formGroup.get(key) as UntypedFormGroup).get(field) as UntypedFormControl;
  }

  /**
   * Gets the current value of the cell service.
   * @returns {number} - The current value of the cell service.
   */
  getValue() {
    return this.cellService.currentRow.getValue();
  }
  /**
   * Checks if the current month is in the previous or next month (Not within the current month).
   * @returns {boolean} - Returns true if the current month is in the previous month, false otherwise.
   */
  previousMonth() {
    return this.getField(this.key, 'out_month').value;
  }

  /**
   * Checks if the component is in edit mode.
   * @returns {boolean} - Returns true if the component is in edit mode, false otherwise.
   */
  isEditMode() {
    return this.params?.data?.editMode && this.getValue() !== -1 && this.formArray && this.formGroup;
  }

  /**
   * Clears the form field for 'day_type_id'.
   */
  clear() {
    this.getField(this.key, 'day_type_id').setValue('');
  }
}
