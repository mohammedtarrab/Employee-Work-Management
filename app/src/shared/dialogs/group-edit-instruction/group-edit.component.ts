import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { AddTimeSlotComponent } from '../add-time-slot/add-time-slot.component';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { Subject, Subscription, debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { WorkInstructionsService } from '../../../work-instructions/work-instructions.service';
import { CellService } from '../../../work-instructions/horizontal-grid/services/cell.service';
/**
 * Responsible for edit the Work instructions as an Group Edit Mode.
 */
@Component({
  selector: 'm4-group-editing',
  templateUrl: './group-edit.component.html',
  styleUrls: ['./group-edit.component.scss'],
})
export class GroupEditDialogComponent implements OnInit {
  timeSlotForm: UntypedFormGroup;
  selectedTimeSlot: TimeSlot;
  searchLoader: boolean = false;
  received = [];
  loading = false;
  instructionFilter = false;
  mainLoader = false;
  name;
  entryTypes: { project: any[]; break: any[] };
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  searchText$ = new Subject<string>();
  model = 'project';
  sub: Subscription;
  mapIds = new Map();
  page = 1;
  employees = [];
  valueOfFilterDays = null;
  isWorkInstructionInvalid = true;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: any,
    private dialogRef: MatDialogRef<AddTimeSlotComponent>,
    public workInstructionService: WorkInstructionsService,
    public translate: TranslateService,
    private notifier: notifierService,
    private cellService: CellService
  ) {}

  getField(key: string, field: string) {
    return (this.data?.group?.get(key) as UntypedFormGroup)?.get(field) as UntypedFormControl;
  }

  getControls() {
    return Object.keys(this.data.group.controls);
  }

  ngOnInit(): void {
    this.onSearch();
    this.getEmployees();
  }

  /**
   * Handles the change event of a checkbox.
   * @param {any} event - The checkbox change event.
   * @returns {void}
   */
  onCheckboxChange(event) {
    if (event.checked) this.isWorkInstructionInvalid = false;
    else {
      this.isWorkInstructionInvalid = true;
      for (let key in this.data.group.value) {
        if (this.data.group.value[key].is_checked) {
          this.isWorkInstructionInvalid = false;
          break;
        }
      }
    }
  }

  /**
   * Retrieves employees from the server and updates the component state.
   * @returns {void}
   */
  getEmployees() {
    this.mainLoader = true;
    this.workInstructionService.getNotSignituredEmployees(null, 1).subscribe(res => {
      this.employees = res.employees;
      this.received = res.employees;
      this.mainLoader = false;
    });
  }

  /**
   * Handles the change event of the filter days value and fetches employees accordingly.
   * @param {1 | 0} value - The filter days value (1 or 0).
   * @returns {void}
   */
  onChangeFilterDaysValue(value: 1 | 0) {
    this.instructionFilter = true;
    this.valueOfFilterDays = value;
    this.page = 1;
    this.workInstructionService
      .getNotSignituredEmployees(this.name, this.page, this.valueOfFilterDays)
      .pipe(
        map(res => {
          let employees = res.employees;
          employees.forEach(emp => {
            emp.checked = this.mapIds.get(emp.id);
          });
          return employees;
        })
      )
      .subscribe({
        next: res => {
          this.employees = res;
          this.received = res;
          this.searchLoader = false;
          this.instructionFilter = false;
        },
        error: error => {
          this.instructionFilter = false;
          this.searchLoader = false;
        },
      });
  }

  /**
   * Handles the search functionality based on the provided search text.
   * @returns {void}
   * @private
   */
  private onSearch() {
    this.searchText$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap(query => {
          this.name = query;
          this.searchLoader = true;
          this.page = 1;
          return this.workInstructionService.getNotSignituredEmployees(query, this.page, this.valueOfFilterDays);
        }),
        map(res => {
          let employees = res.employees;
          employees.forEach(emp => {
            emp.checked = this.mapIds.get(emp.id);
          });
          return employees;
        })
      )
      .subscribe({
        next: res => {
          this.employees = res;
          this.received = res;
          this.searchLoader = false;
        },
        error: error => {
          this.searchLoader = false;
        },
      });
  }

  /**
   * Handles the scroll end event and fetches more employees if applicable.
   * @param {any} event - The scroll end event.
   * @returns {void}
   */
  onScrollEnd(event) {
    if (this.received.length < 15) return;
    if (!this.loading) {
      this.loading = true;
      this.workInstructionService
        .getNotSignituredEmployees(this.name, this.page + 1)
        .pipe(
          map(res => {
            let employees = res.employees;
            employees.forEach(emp => {
              emp.checked = this.mapIds.get(emp.id);
            });
            return employees;
          })
        )
        .subscribe({
          next: res => {
            this.page++;
            this.received = res;
            this.employees = [...this.employees, ...res];
            this.loading = false;
          },
          error: error => {
            this.loading = false;
          },
        });
    }
  }

  /**
   * Handles the input event and triggers a search based on the entered text.
   * @param {any} event - The input event.
   * @returns {void}
   */
  onInput(event) {
    this.searchLoader = true;
    this.searchText$.next(event.target.value);
  }

  /**
   * Updates the map of checked employees based on the checkbox state.
   * @param {any} e - The checkbox event.
   * @param {Employee} employee - The employee object.
   * @returns {void}
   */
  checkEmp(e, employee) {
    if (e.checked) this.mapIds.set(employee.id, e.checked);
    else this.mapIds.delete(employee.id);
  }

  /**
   * Closes the current dialog depending on dialogRef.
   * @returns {void}
   */
  closeDialog() {
    this.dialogRef.close();
  }

  /**
   * Retrieves the value of the specified field in the previous month and next month (out of the current month).
   * @param {string} key - The key identifying the field.
   * @returns {any} - The value of the specified field in the previous month.
   */
  previousMonth(key) {
    return this.getField(key, 'out_month').value;
  }

  /**
   * Saves the changes made to the group of instructions and notifies the service.
   * @returns {void}
   */
  /**
   * Saves the changes made to the group of instructions and notifies the service.
   * @returns {void}
   */
  save(): void {
    // Check if no employees are selected or the form is invalid, then return without saving.
    if (this.mapIds.size === 0 || !(this.data.group as UntypedFormGroup).valid) return;

    // Initialize arrays to store selected employees and instructions.
    let groupDays = this.data.group.value;
    let employee_id = [];
    let instructions = [];
    let flag = false;

    // Iterate through the selected employees and add their IDs to the employee_id array.
    this.mapIds.forEach((value, key) => {
      if (value) employee_id.push(key);
    });

    // Iterate through the group of instructions to process each day.
    for (let day in groupDays) {
      // Check if the day is selected and not part of the previous month.
      if (groupDays[day].is_checked && !groupDays[day].out_month) {
        // Add the day's instruction to the instructions array.
        instructions.push(groupDays[day]);

        // Check if required fields (starts_at, ends_at, day_type_id) are present and of the correct type.
        if (
          typeof groupDays[day]?.starts_at !== 'number' &&
          typeof groupDays[day]?.ends_at == 'number' &&
          typeof groupDays[day]?.day_type_id == 'number'
        ) {
          this.notifier.showNotification(this.translate.instant(this.translationAccess + '.start-required'));
          flag = true;
          break;
        } else if (
          typeof groupDays[day]?.ends_at !== 'number' &&
          typeof groupDays[day]?.starts_at == 'number' &&
          typeof groupDays[day]?.day_type_id == 'number'
        ) {
          this.notifier.showNotification(this.translate.instant(this.translationAccess + '.end-required'));
          flag = true;
          break;
        } else if (
          typeof groupDays[day]?.day_type_id !== 'number' &&
          typeof groupDays[day]?.ends_at == 'number' &&
          typeof groupDays[day]?.starts_at == 'number'
        ) {
          this.notifier.showNotification(this.translate.instant(this.translationAccess + '.day-type-required'));
          flag = true;
          break;
        }
      }
    }

    // Check if there are no selected days.
    if (instructions.length === 0) {
      this.notifier.showNotification(this.translate.instant(this.translationAccess + '.at-least-day'));
      return;
    }

    // Check if there are no selected employees.
    if (employee_id.length === 0) {
      this.notifier.showNotification(this.translate.instant(this.translationAccess + '.at-least-employee'));
      return;
    }

    // Check if there were no errors during validation, then notify the service and close the dialog.
    if (!flag) {
      this.cellService.groupEdit.next({ instructions, employee_id });
      this.closeDialog();
    }
  }

  /**
   * Checks the size of the selected employees and shows a notification if it is zero.
   * @returns {void}
   */
  checkEmployeesSize() {
    if (this.mapIds.size === 0) {
      this.notifier.showNotification(this.translate.instant(this.translationAccess + '.at-least-employee'));
    }
  }
}
