import {
  Component,
  OnDestroy,
  OnChanges,
  Input,
  SimpleChanges,
  ChangeDetectorRef,
  Output,
  EventEmitter,
} from '@angular/core';
import { AbstractControlOptions, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { ColDef, Column, ColumnApi } from 'ag-grid-community';
import { Subscription } from 'rxjs';
import { FormCellComponent } from './cellRenderer/form-cell.component';
import { CellService } from './services/cell.service';
import { GridService } from './services/grid.service';
import { AgGridComponent } from 'src/app/shared/components/ag-grid/ag-grid.component';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayHeader } from './headerRenderer/day-header.component';
import { EmployeeRow } from '../../interfaces/work-instructions/work-instructions.interface';
import { WorkInstructionsService } from '../work-instructions.service';
import { userCell } from 'src/app/modules/employee-profile-management/shared/cellRenderer/user.component';
import { LikeOrSelect } from './cellRenderer/like-check.component';
import { WorkQueryFilter } from '../../interfaces/work-instructions/query-filter.interface';
import { ActionCell } from './cellRenderer/action.component';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { RangValidator } from '../../shared/day-type-timeline/range.validator';
import { WorkInstructionHeader } from './headerRenderer/action-header.component';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { GroupEditDialogComponent } from '../../shared/dialogs/group-edit-instruction/group-edit.component';
import { NavigatetDialogComponent } from '../../shared/dialogs/approve-navigate/approve-navigate.component';
import { ShowExcelServerErrorDialogComponent } from 'src/app/shared/components/show-excel-server-error-dialog/show-excel-server-error-dialog.component';
/**
 * Angular component representing the Work instructions list for displaying and managing work instructions.
 * @remarks This component extends the AgGridComponent and includes functionality for editing, grouping, and managing work instructions.
 * It also communicates with related services and emits events for external handling.
 */
@Component({
  selector: 'm4-work-instructions-grid',
  templateUrl: './horizontal-grid.component.html',
  styleUrls: ['./horizontal-grid.component.scss'],
  providers: [RangValidator],
})
export class HorizontalGridComponent extends AgGridComponent implements OnDestroy, OnChanges {
  @Input() currentQuery: WorkQueryFilter;
  @Output() startMonth = new EventEmitter<{ date: string; week: number }>();
  @Output() skipLastChange = new EventEmitter<any>();
  @Output() assignInstructionErrors = new EventEmitter<any>();

  private editSub: Subscription;
  private WeekSub: Subscription;
  private groupSub: Subscription;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  public metaQuery;
  public changeWeek;
  public columnDefs: ColDef[];
  public rowData: EmployeeRow[] = [];
  public editMode: boolean = false;
  public firstTime: boolean = true;
  public buggedBefore = false;
  public gridForm: UntypedFormGroup = this.fb.group({
    employees: this.fb.array([]),
  });

  /**
   * Constructs the `HorizontalGridComponent`.
   *
   * @param translateChild - The child TranslateService for translations.
   * @param snackBar - MatSnackBar for displaying snack bar messages.
   * @param cellService - Service for managing cell-related data and interactions.
   * @param gridService - Service for managing grid-related functionalities.
   * @param workInsService - Service for managing work instructions.
   * @param fb - UntypedFormBuilder for creating form controls.
   * @param cdr - ChangeDetectorRef for manual change detection.
   * @param notifier - NotifierService for displaying notifications.
   * @param valid - RangValidator for validating ranges.
   * @param dialogService - DialogService for opening dialogs.
   */
  constructor(
    public translateChild: TranslateService,
    public snackBar: MatSnackBar,
    private cellService: CellService,
    private gridService: GridService,
    private workInsService: WorkInstructionsService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    public notifier: notifierService,
    public valid: RangValidator,
    private dialogService: DialogService
  ) {
    super(translateChild);
    this.columnDefs = [
      {
        headerName: 'instructions',
        cellRenderer: LikeOrSelect,
        field: 'liked',
        width: 125,
        pinned: 'left',
      },
      { headerName: 'employee-name', width: 200, pinned: 'left', cellRenderer: userCell },
      { headerName: 'department', field: 'department', width: 140, pinned: 'left' },
    ];
    for (let i = 1; i <= 7; i++) {
      this.columnDefs.push({
        headerComponent: DayHeader,
        headerName: `day ${i}`,
        field: `day${i}`,
        cellRenderer: FormCellComponent,
        width: 180,
      });
    }
    this.columnDefs.push({
      headerName: '',
      field: '',
      width: 60,
    });
    this.columnDefs.push({
      headerName: '',
      headerComponent: WorkInstructionHeader,
      headerComponentParams: param => {
        return { currentQuery: this.currentQuery };
      },
      width: 60,
      pinned: 'right',
      cellRenderer: ActionCell,
    });

    this.gridOptions = {
      defaultColDef: {
        ...this.defaultOption,
        autoHeight: true,
        headerValueGetter: this.localizeHeader.bind(this),
      },
      ...this.defaultGridOptions,
      columnDefs: this.columnDefs,
      context: this.getContext(),
      rowSelection: 'multiple',
      suppressRowClickSelection: true,
    };

    // Subscribe to edit mode changes
    this.editSub = this.gridService.editMode.subscribe(value => {
      this.editMode = value;
    });

    // Subscribe to week changes
    this.WeekSub = this.cellService.refreshRows.subscribe(refresh => {
      if (refresh) this.getWorkInstructions(this.currentQuery, false, false);
    });

    // Subscribe to group edit events
    this.groupSub = this.cellService.groupEdit.subscribe(data => {
      let rowGroup = {
        instructions: data.instructions,
        employee_id: data.employee_id,
        date: { year: this.currentQuery.year, month: this.currentQuery.month },
        department_id: this.currentQuery.department_id,
      };
      this.workInsService
        .updateGroupRow(rowGroup, this.currentQuery.page, this.workInsService.queryOnDate.day, this.currentQuery)
        ?.subscribe({
          next: works => {
            this.clearInstruction();
            this.rowData = works.employee;
            this.fillData();
            if (works?.todayReport) {
              const starts_at = works.todayReport?.workInstruction?.starts_at;
              const ends_at = works.todayReport?.workInstruction?.ends_at;
              this.workInsService.workInstructionUpdater$.next({ starts_at, ends_at });
            }
          },
          error: error => {
            if (error.status === 422) {
              const data = this.workInsService.fillWorkInstruction(error.error);
              this.clearInstruction();
              this.rowData = data.employee;
              this.fillData();
              const starts_at = data.todayReport?.workInstruction?.starts_at;
              const ends_at = data.todayReport?.workInstruction?.ends_at;
              this.workInsService.workInstructionUpdater$.next({ starts_at, ends_at });
              this.dialogService
                .openDialog(ShowExcelServerErrorDialogComponent, {
                  width: '600px',
                  height: '500px',
                  panelClass: 'custom-dialog-container',
                  data: {
                    m4InstructionErrors: error.error.failedEmployees,
                    message: error.error.message,
                    weekRange: error.error.weekRange,
                    name: 'assign-errors',
                    keepShowing: true,
                  },
                })
                .subscribe(data => {
                  this.assignInstructionErrors.emit(data);
                });
            }
          },
        });
    });
  }

  /**
   * Lifecycle hook called when any data-bound property of the component changes.
   * @param changes - SimpleChanges object containing previous and current values of data-bound properties.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['currentQuery'].isFirstChange()) {
      if (this.cellService.currentRow.getValue() !== -1) {
        this.dialogService.openDialog(NavigatetDialogComponent, { width: '400px', height: '250px' }).subscribe(res => {
          if (!res) {
            this.skipLastChange.emit(this.workInsService.queryOnDate);
            this.currentQuery = this.workInsService.queryOnDate;
          } else {
            this.getWorkInstructions(
              changes['currentQuery'].currentValue,
              changes['currentQuery'].currentValue.reset,
              changes['currentQuery'].currentValue.resetPage
            );
          }
        });
      } else {
        this.getWorkInstructions(
          changes['currentQuery'].currentValue,
          changes['currentQuery'].currentValue.reset,
          changes['currentQuery'].currentValue.resetPage
        );
      }
    } else if (changes['currentQuery'].currentValue) {
      this.getWorkInstructions(
        changes['currentQuery'].currentValue,
        changes['currentQuery'].currentValue.reset,
        changes['currentQuery'].currentValue.resetPage
      );
    }
  }

  /**
   * Retrieves work instructions based on the provided query.
   * @param query - The query filter for retrieving work instructions.
   * @param changeSettings - Flag indicating whether to change settings.
   * @param restPagination - Flag indicating whether to reset pagination.
   */
  getWorkInstructions(query: WorkQueryFilter, changeSettings?: boolean, restPagination?: boolean) {
    this.workInsService.queryOnDate = query;
    if (restPagination) {
      this.currentQuery.page = 1;
      query.page = 1;
    }
    this.workInsService.getWorkInstructions(query, changeSettings).subscribe({
      next: works => {
        this.clearInstruction();
        this.currentQuery = query;
        this.metaQuery = { ...works.meta, year: this.currentQuery.year, reset: restPagination };
        this.rowData = works.employee;
        if (this.firstTime) {
          const date = new Date(works.endMonth);
          this.currentQuery.year = date.getFullYear();
          this.currentQuery.month = date.getMonth() + 1;
          this.currentQuery.week = works.week;
          this.workInsService.queryOnDate = this.currentQuery;
          this.startMonth.emit({ date: works.endMonth, week: works.week });
          this.firstTime = false;
        }
        this.workInsService.fillSharedData(works, changeSettings);
        this.fillData();
        if (this.rowData.length === 0) {
          this.clearColumns();
        }
      },
      error: err => {
        if (err.status === 422) {
          this.gridOptions.api.setRowData([]);
          this.clearColumns();
          this.clearInstruction();
          this.workInsService.clearSharedData();
          this.metaQuery = {};
        }
      },
    });
  }

  /**
   * Clears the current instruction and related data.
   */
  clearInstruction() {
    this.cellService.currentRow.next(-1);
    this.gridService.editMode.next(false);
    this.gridOptions?.api?.setPinnedBottomRowData([]);
  }

  /**
   * Fills the grid data with the retrieved data.
   */
  fillData() {
    this.gridOptions?.api?.setRowData(this.rowData);
    this.refreshFormControls();
  }

  /**
   * Builds a new row representing work instruction days fields.
   * @returns {EmployeeRow} A new row with default values for editing work instruction days.
   */
  buildWeekDays() {
    let FooterEdit: EmployeeRow = {
      id: null,
      days: [],
      name_family_kanji: '',
      name_kanji: '',
      editMode: true,
      isPinned: true,
    };
    for (let i = 1; i <= 7; i++) {
      FooterEdit[`day${i}`] = {
        starts_at: i < 6 ? this.workInsService.defaultTimeInstructions.start : null,
        ends_at: i < 6 ? this.workInsService.defaultTimeInstructions.end : null,
        is_checked: false,
        day_type_id: this.workInsService.dayTypes && i < 6 ? this.workInsService.dayTypes[0]?.id : null,
        day_type: {
          id: this.workInsService.dayTypes && i < 6 ? this.workInsService.dayTypes[0]?.id : null,
          color: '',
          name: '',
          overtime_setting_id: null,
          workTimeTypes: [],
        },
        id: null,
      };
    }
    return FooterEdit;
  }

  /**
   * Opens the /Group/ edit mode for the grid, allowing Supervisors to make changes.
   * @remarks
   * If the user is not a supervisor or there are no day types available, the edit mode won't be opened.
   * If an edit mode is already opened, a notification will be displayed.
   */
  openEditMode() {
    if (!this.checkSuperVisor() || this.workInsService.noDayType()) return;
    if (this.cellService.currentRow.getValue() !== -1) {
      this.notifier.showNotification(this.translateChild.instant('notification.already-edit-opened'));
      return;
    }
    this.createFormControls();
    let selectedRow = this.gridOptions?.api.getSelectedRows()[0];
    if (selectedRow) selectedRow.editMode = false;
    this.gridOptions?.api.deselectAll();
    const employeeFormArray = <UntypedFormArray>this.gridForm.controls['employees'];
    this.dialogService.openDialog(GroupEditDialogComponent, {
      data: {
        group: employeeFormArray.controls[employeeFormArray.controls.length - 1],
      },
      width: '700px',
      height: '700px',
    });
  }

  /**
   * Applies query changes to the grid.
   * @param data - The data containing changes to be applied.
   */
  applyChanges(data: number) {
    this.currentQuery.page = data;
    this.getWorkInstructions(this.currentQuery);
  }

  /**
   * Clears specific columns fields in the grid when it don't have values.
   */
  clearColumns() {
    let newCols = this.gridOptions?.api.getColumnDefs() as any;
    for (let i = 3; i < 10; i++) {
      newCols[i].headerComponentParams = null;
    }
    this.gridOptions?.api.setColumnDefs(newCols);
    this.gridOptions?.api.refreshHeader();
  }

  /**
   * Refreshes form controls based on the current state of the grid.
   */
  refreshFormControls(): void {
    // Check if the gridOptions property is available
    if (this.gridOptions) {
      // Get the current column definitions from the grid
      let newCols = this.gridOptions?.api.getColumnDefs() as any;

      // Iterate over the days in the first row of the rowData
      for (let i = 0; i < this.rowData[0]?.days?.length; i++) {
        // Get the date for the current day
        let date = this.rowData[0].days[i].date;

        // Set the headerComponentParams for the corresponding column
        newCols[i + 3].headerComponentParams = {
          currentDate: new Date(date),
          date,
          before: i === 0,
          after: i === 6,
        };
      }

      // Set the updated column definitions back to the grid
      this.gridOptions?.api.setColumnDefs(newCols);

      // Refresh the grid header
      this.gridOptions?.api.refreshHeader();

      // Recreate form controls based on the updated column definitions
      this.createFormControls();
    }
  }

  public checkSuperVisor() {
    return this.workInsService.checkSuperVisor();
  }

  /**
   * Creates form controls based on the columns and row data in the grid.
   * @param onlyLastRow If true, create controls only for the last row.
   */
  private createFormControls(onlyLastRow?: any): void {
    // Get the columns from the column API
    let columns = this.gridOptions?.columnApi.getColumns();

    // Get the current column definitions from the grid
    let newCols = this.gridOptions?.api.getColumnDefs() as any;

    // Get the form array for employees from the grid form
    const employeeFormArray = <UntypedFormArray>this.gridForm.controls['employees'];

    // Clear existing form controls
    employeeFormArray.clear();

    // Get the rows to process
    let rows = this.rowData.slice();
    if (onlyLastRow) rows = [];

    // Add a new row with week days to the rows
    rows.push(this.buildWeekDays());
    // Iterate over each row
    rows.forEach(row => {
      // Create a form group for each row
      const formGroup: UntypedFormGroup = this.fb.group({});

      // Iterate over each column
      columns.forEach((column: Column, index) => {
        // Create a key for the current column using column API
        const key = this.createKey(this.gridOptions?.columnApi, column);

        // Get date information and check if the day is out of month
        const dateOfColumn = newCols[index].headerComponentParams?.currentDate;
        const outMonth = this.workInsService.startMonth > dateOfColumn || this.workInsService.endMonth < dateOfColumn;

        // Check if the column is a day column (index between 3 and 9)
        if (index >= 3 && index <= 9) {
          // Create a form control for each property in the day column
          formGroup.setControl(
            key,
            this.fb.group(
              {
                id: this.fb.control(row[key]?.id),
                starts_at: this.fb.control(typeof row[key]?.starts_at === 'number' ? row[key]?.starts_at : null),
                ends_at: this.fb.control(typeof row[key]?.ends_at == 'number' ? row[key]?.ends_at : null),
                day_type_id: this.fb.control(row[key]?.day_type_id ? row[key]?.day_type_id : null),
                is_checked: this.fb.control(false),
                date: this.fb.control(newCols[index].headerComponentParams?.date),
                out_month: this.fb.control(outMonth),
              },
              {
                // Apply validation for 'starts_at' and 'ends_at' fields
                validators: [this.valid.applyValid('starts_at', 'ends_at', false, true)],
              } as AbstractControlOptions
            )
          );
        }
      });

      // Add the form group to the employee form array
      employeeFormArray.push(formGroup);
    });
  }

  /**
   * Get the context object to be used in the grid.
   * @returns The context object.
   */
  getContext() {
    return {
      formArray: this.gridForm.controls['employees'],
      createKey: this.createKey,
      translate: this.accessTranslation,
    };
  }

  /**
   * Create a key for a column based on its definition.
   * @param columnApi The column API from the grid.
   * @param column The specific column for which to create the key.
   * @returns The created key for the column.
   */
  private createKey(columnApi: ColumnApi, column: Column): any {
    return column.getColDef().field;
  }

  /**
   * Lifecycle hook called when the component is about to be destroyed.
   * Unsubscribe from subscriptions and perform cleanup.
   */
  override ngOnDestroy() {
    super.ngOnDestroy();
    this.editSub?.unsubscribe();
    this.gridService.setEditMode(false);
    this.WeekSub?.unsubscribe();
    this.groupSub?.unsubscribe();
    this.workInsService.clearSharedData();
  }
}
