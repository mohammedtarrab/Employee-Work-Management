import { Component, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';
import { CustomDate } from 'src/app/shared/components/datepicker/datepicker.interface';
import { WorkQueryFilter } from '../interfaces/work-instructions/query-filter.interface';
import { WorkInstructionsService } from './work-instructions.service';
import { DropDownService } from 'src/app/shared/services/drop-down.service';
import { ShowExcelServerErrorDialogComponent } from 'src/app/shared/components/show-excel-server-error-dialog/show-excel-server-error-dialog.component';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { permissions } from 'src/app/core/constants/permissions';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
/**
 * Parent work instrcution component contains the Work instrcution list, filters, date, and the other Work instrutions components.
 */
@Component({
  selector: 'm4-work-instructions',
  templateUrl: './work-instructions.component.html',
  styleUrls: ['./work-instructions.component.scss'],
})
export class WorkInstructionsComponent implements OnInit, OnDestroy {
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  public workInstructionDate: UntypedFormGroup;
  public dateCh = {};
  public filter = null;
  public assignInstructionErrors;
  public listOfInputs: any = {
    employee_name: { name: 'employee-name', type: 'input', control: 'employee_name' },
    department_id: {
      name: 'department',
      type: 'selector',
      control: 'department_id',
      withId: true,
      multiple: true,
      callApiFunction: () => this.dropService.getDepartments(),
    },
  };
  public currentQuery: WorkQueryFilter = { year: null, month: null, department_id: '', day: '', page: 1, reset: true };
  public dateQuery: CustomDate;
  constructor(
    fb: UntypedFormBuilder,
    public workInsService: WorkInstructionsService,
    private dialogService: DialogService,
    private dropService: DropDownService,
    private authService: AuthenticationService
  ) {
    this.workInstructionDate = fb.group({
      year: [''],
      month: [''],
      department_id: [''],
    });

    this.isSupervisor()
      ? (this.listOfInputs.recently_assigned = {
          name: 'recently-assigned',
          type: 'enum',
          control: 'recently_assigned',
          data: [{ value: 1, key: 'last-30-days' }],
          translate: true,
        })
      : null;
  }

  ngOnInit() {}

  /**
   * Checks if the user is a supervisor based on the permission to add work instructions.
   * @returns {boolean} - True if the user is a supervisor, false otherwise.
   */
  isSupervisor(): boolean {
    return this.authService.checkPermission(permissions.m4_add_work_instruction);
  }

  /**
   * Updates the filter in the current query object.
   * @param {Object} data - The data containing the form value for the filter.
   */
  updateFilter(data) {
    this.currentQuery = { ...this.currentQuery, filter: data.formValue, resetPage: true, reset: false };
  }

  /**
   * Handles the event when the date changes by updating the current query object.
   * @param {Object} event - The event containing the new date-related information.
   */
  dateChanged(event) {
    this.currentQuery = { ...this.currentQuery, ...event, reset: true, resetPage: false };
  }

  /**
   * Fills in the dateQuery based on the provided event data.
   * @param {Object} $event - The event data containing the date and week information.
   */
  fillIn($event) {
    let date = new Date($event.date);
    this.dateQuery = { year: date.getFullYear(), month: date.getMonth() + 1, week: $event.work };
  }

  /**
   * Handles date-related events by updating dateCh and filter properties.
   * @param {Object} $event - The event data containing date-related information and optional filter.
   */
  handelDate($event) {
    this.dateCh = { ...this.dateCh, ...$event };
    if ($event.filter) this.filter = { ...$event.filter };
  }

  /**
   * Updates the assignInstructionErrors property with new data.
   * @param {Object} data - The new assignment errors data.
   */
  getNewAssignErrors(data) {
    this.assignInstructionErrors = data;
  }

  /**
   * Opens a dialog to display assignment errors.
   */
  openAssignErrorsDialog() {
    this.dialogService
      .openDialog(ShowExcelServerErrorDialogComponent, {
        width: '600px',
        height: '500px',
        panelClass: 'custom-dialog-container',
        data: { ...this.assignInstructionErrors, keepShowing: true },
      })
      .subscribe(data => {
        this.assignInstructionErrors = data;
      });
  }

  /**
   * Clears the filter object when we navigate a way from this component to prevent stuckking it with workInsService.
   */
  ngOnDestroy(): void {
    this.workInsService.filterObject = null;
  }
}
