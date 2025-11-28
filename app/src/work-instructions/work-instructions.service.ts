import { Injectable } from '@angular/core';
import { QueryStringParameters } from 'src/app/core/api/query-string-parameters';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { EmployeeInstruction, EmployeeRow } from '../interfaces/work-instructions/work-instructions.interface';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Department } from 'src/app/shared/components/department/department.interface';
import { DayType } from '../interfaces/overtime/day-type.interface';
import { DatesSetting } from '../interfaces/overtime/dates-settings.interface';
import { WorkQueryFilter } from '../interfaces/work-instructions/query-filter.interface';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { permissions } from 'src/app/core/constants/permissions';
import { notifierService } from 'src/app/shared/components/notifier/notifier.service';
import { TranslateService } from '@ngx-translate/core';
import { availableRoutes } from 'src/app/core/constants/routes';
@Injectable({
  providedIn: 'root',
})
/**
 * Work instructions service for provides all the needed endpoints addtional to Subject and other variable helpers.
 */
export class WorkInstructionsService {
  departments: Department[];
  dayTypes: DayType[] = [];
  overTimeSettings: DatesSetting;
  defaultTimeInstructions: { start: number; end: number } = { start: null, end: null };
  queryOnDate: WorkQueryFilter;
  filterObject;
  startMonth: Date;
  firstDate?: Date;
  showStart: string;
  showEnd: string;
  weekNumber: number;
  lastDate: Date;
  endMonth: Date;
  supervisor: boolean;
  workInstructionUpdater$ = new BehaviorSubject<any>(null);

  constructor(
    private notifier: notifierService,
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService,
    private authService: AuthenticationService,
    public translate: TranslateService
  ) {}
  /**
   * Checks if the user is a supervisor based on the permission to add work instructions.
   * Sets the supervisor property accordingly.
   * @returns {boolean} - True if the user is a supervisor, false otherwise.
   */
  checkSuperVisor() {
    this.supervisor = this.authService.checkPermission(permissions.m4_add_work_instruction);
    return this.supervisor;
  }

  /**
   * Retrieves columns data from the specified URL using an HTTP GET request.
   * @param {string} url - The URL to retrieve the columns data.
   * @param {boolean} changeSettings - Indicates whether to change grid settings based on the retrieved data.
   * @returns {Observable<EmployeeInstruction>} - An observable emitting the retrieved employee instruction data.
   */
  pipeColumns(url: string, changeSettings: boolean) {
    return this.apiHttpService.get(url).pipe(
      map((rows: EmployeeInstruction) => {
        if (changeSettings) this.fillSharedData(rows, changeSettings);
        this.dayTypes = rows.overTimeSetting.day_types;
        rows = this.fillWorkInstruction(rows);
        return rows;
      })
    );
  }

  /**
   * Retrieves work instructions based on the provided filter object.
   * @param {any} filterObj - The filter object containing parameters for the API request.
   * @param {boolean} changeSettings - Indicates whether to change grid settings based on the retrieved data.
   * @returns {Observable<EmployeeInstruction>} - An observable emitting the retrieved employee instruction data.
   */
  getWorkInstructions(filterObj, changeSettings: boolean): Observable<EmployeeInstruction> {
    let url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/work-instruction',
      (qs: QueryStringParameters) => {
        for (let key in filterObj) {
          if (key !== 'filter') {
            if (filterObj[key] || filterObj[key] === 0) {
              /**
               * This attributes for DEMO mode.
               */
              // key === 'year' ? qs.push('year', filterObj.year) : IS_DEMO_MODE ? qs.push('year', DEMO_YEAR) : null;
              // key === 'month' ? qs.push('month', filterObj.month) : IS_DEMO_MODE ? qs.push('month', DEMO_MONTH) : null;
              // key === 'week' ? qs.push('week', filterObj.week) : IS_DEMO_MODE ? qs.push('week', DEMO_WEEK) : null;
              qs.push(key, filterObj[key]);
            }
          } else {
            this.filterObject = filterObj[key];
            for (let subKey in filterObj[key])
              if (filterObj[key][subKey] || filterObj[key][subKey] === 0) {
                qs.push(`filter[${subKey}]`, filterObj[key][subKey]);
              }
          }
        }
      }
    );
    return this.pipeColumns(url, changeSettings);
  }

  /**
   * Retrieves a list of employees who have month report with Not Approved yet status.
   * @param {string} value - The value used for filtering employee names.
   * @param {number} page - The page number for pagination.
   * @param {number} withDaysFilter - Indicates whether to apply a filter based on the number of days since the last assignment.
   * @returns {Observable<any>} - An observable emitting the retrieved data for not signed employees.
   */
  getNotSignituredEmployees(value, page, withDaysFilter = 0) {
    let url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/work-instruction/not-signiture',
      (qs: QueryStringParameters) => {
        qs.push('page', page);
        if (value) qs.push('filter[employee_name]', value);
        if (typeof withDaysFilter === 'number') qs.push('filter[recently_assigned]', withDaysFilter);
        if (this.queryOnDate.year) qs.push('year', this.queryOnDate.year);
        if (this.queryOnDate.month) qs.push('month', this.queryOnDate.month);
      }
    );
    return this.apiHttpService.get(url, { headers: { skip: 'true' } });
  }

  /**
   * Updates a group of rows with work instructions for multiple employees.
   * @param {any} employeeRow - The object containing information about the instructions for each employee in the group.
   * @param {number} page - The page number for pagination.
   * @param {string} day - The day for which the update is performed.
   * @param {any} dateQuery - The object containing the year, month, and week for the update.
   * @returns {Observable<EmployeeInstruction>} - An observable emitting the updated employee instruction data.
   */
  updateGroupRow(employeeRow: any, page, day, dateQuery) {
    let instructions = this.convertToArray(employeeRow.instructions);
    if (!instructions.flag) {
      return null;
    }
    let url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/work-instruction-employees',
      (qs: QueryStringParameters) => {
        if (day) qs.push('day', day);
        if (dateQuery.week) qs.push('week', dateQuery.week);
        if (dateQuery.year) qs.push('year', dateQuery.year);
        if (dateQuery.month) qs.push('month', dateQuery.month);
        qs.push('page', page);
        let filterObj = this.filterObject;
        for (let key in filterObj) {
          if (filterObj[key] || filterObj[key] === 0) {
            qs.push(`filter[${key}]`, filterObj[key]);
          }
        }
      }
    );
    return this.apiHttpService.post(url, employeeRow, { headers: { hideNotification: 'true' } }).pipe(
      map((rows: EmployeeInstruction) => {
        rows = this.fillWorkInstruction(rows);
        return rows;
      })
    );
  }

  /**
   * Updates a single row with work instructions for a specific employee.
   * @param {number} employee_id - The ID of the employee.
   * @param {EmployeeRow} employeeRow - The object containing information about the instructions for the employee.
   * @returns {Observable<any>} - An observable emitting the updated employee instruction data.
   */
  updateSingleRow(employee_id: number, employeeRow: EmployeeRow) {
    const instructions = this.convertToArray(employeeRow);
    const employee_row = {
      date: {
        year: this.queryOnDate.year,
        month: this.queryOnDate.month,
      },
      employee_id,
      instructions: instructions.instructions,
    };
    if (!instructions.flag) return null;
    let url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['work-instruction']);
    return this.apiHttpService.post(url, employee_row);
  }

  /**
   * Converts the employeeRow object to an array of instructions and a flag indicating if the process is successful.
   * @param {EmployeeRow} employeeRow - The object containing information about the instructions for the employee.
   * @returns {{instructions: any[], flag: boolean}} - An object with an array of instructions and a flag indicating success.
   */
  convertToArray(employeeRow: EmployeeRow) {
    let instructions = [];
    let flag = true;
    for (let day in employeeRow) {
      let checkFull =
        typeof employeeRow[day]?.day_type_id == 'number' &&
        typeof employeeRow[day]?.starts_at === 'number' &&
        typeof employeeRow[day]?.ends_at == 'number';
      let checkEmpty =
        typeof employeeRow[day]?.day_type_id !== 'number' &&
        typeof employeeRow[day]?.starts_at !== 'number' &&
        typeof employeeRow[day]?.ends_at != 'number';
      if (!checkFull && !employeeRow[day]?.out_month && !checkEmpty) {
        if (typeof employeeRow[day]?.starts_at !== 'number')
          this.notifier.showNotification(
            this.translate.instant(
              availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions + '.start-required'
            )
          );
        else if (typeof employeeRow[day]?.ends_at !== 'number')
          this.notifier.showNotification(
            this.translate.instant(
              availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions + '.end-required'
            )
          );
        else if (typeof employeeRow[day]?.day_type_id !== 'number')
          this.notifier.showNotification(
            this.translate.instant(
              availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions + '.day-type-required'
            )
          );
        flag = false;
        break;
      }
      if ((checkFull || employeeRow[day].id) && !employeeRow[day]?.out_month) instructions.push(employeeRow[day]);
    }
    return { instructions, flag };
  }

  /**
   * Fills in default work instructions for each day in the specified rows.
   * @param {EmployeeInstruction} rows - The employee instruction data to be filled.
   * @returns {EmployeeInstruction} - The employee instruction data with default work instructions filled.
   */
  fillWorkInstruction(rows: EmployeeInstruction) {
    let canAdd = this.checkSuperVisor();
    rows.employee.forEach(row => {
      row.canAddWork = canAdd;
      row.days.forEach((day, index) => {
        let dateOfDay = new Date(day.date);
        let inMonth = this.startMonth <= dateOfDay && this.endMonth >= dateOfDay;
        if (!row.fieldBefore) {
          if ((dateOfDay.getDay() === 0 || dateOfDay.getDay() === 6) && inMonth && !day.workInstruction) {
            row[`day${index + 1}`] = {
              starts_at: null,
              ends_at: null,
              day_type_id: null,
              autoFill: true,
            };
          } else {
            if (inMonth && !day.workInstruction) {
              row[`day${index + 1}`] = {
                starts_at: this.defaultTimeInstructions.start,
                ends_at: this.defaultTimeInstructions.end,
                day_type_id: this.dayTypes[0]?.id,
                autoFill: true,
              };
            } else if (day.workInstruction) {
              row[`day${index + 1}`] = day.workInstruction;
            }
          }
        } else {
          if (day.workInstruction) row[`day${index + 1}`] = day.workInstruction;
          if (!day.workInstruction)
            row[`day${index + 1}`] = { starts_at: null, ends_at: null, autoFill: true, day_type_id: null };
        }
      });
    });
    return rows;
  }

  /**
   * Fills shared data properties based on the provided employee instruction data.
   * @param {EmployeeInstruction} data - The employee instruction data.
   * @param {boolean} changeSettings - A flag indicating whether to change settings or not.
   */
  fillSharedData(data: EmployeeInstruction, changeSettings: boolean) {
    this.defaultTimeInstructions = {
      start: data.workInstructionSettings.start_time,
      end: data.workInstructionSettings.end_time,
    };
    this.departments = data.department;
    this.dayTypes = data.overTimeSetting.day_types;
    if (changeSettings) {
      this.showStart = data.startMonth;
      this.showEnd = data.endMonth;
      this.startMonth = new Date(data.startMonth);
      this.endMonth = new Date(data.endMonth);
      this.firstDate = new Date(data.firstDate);
      this.lastDate = new Date(data.lastDate);
    }
    this.weekNumber = +data.week;
    this.overTimeSettings = data.overTimeSetting.over_time_setting;
  }

  /**
   * Clears shared data properties.
   */
  clearSharedData() {
    this.showStart = '';
    this.showEnd = '';
    this.firstDate = null;
    this.lastDate = null;
    this.weekNumber = null;
  }

  /**
   * Checks if there are no day types defined and displays a notification.
   * @returns {boolean} - True if there are no day types, false otherwise.
   */
  noDayType() {
    if (!this.dayTypes || this.dayTypes?.length === 0) {
      this.notifier.showNotification(this.translate.instant('notification.no-day-type'));
      return true;
    }
    return false;
  }

  /**
   * Exports the Work instructions Excel template by making a GET request to the server.
   * @returns {Observable<HttpResponse<Blob>>} - An observable with the HTTP response containing the exported template.
   */
  exportWorkTemplate() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['export-calender-template']);
    const options = { observe: 'response', responseType: 'blob' };
    return this.apiHttpService.get(url, options);
  }

  /**
   * Imports the Work instructions Excel template by making a POST request to the server.
   * @param {File} templateFile - The file to be imported as the work template.
   * @returns {Observable<any>} - An observable emitting the result of the import operation.
   */
  importWorkTemplate(templateFile) {
    let url = this.apiEndpointsService.createUrlWithQueryParameters(
      'employee-time/import-calender-template',
      (qs: QueryStringParameters) => {
        let filterObj = this.filterObject;
        for (let key in filterObj) {
          if (filterObj[key] || filterObj[key] === 0) {
            qs.push(`filter[${key}]`, filterObj[key]);
          }
        }
      }
    );
    const options = { Accept: 'multipart/form-data', headers: { hideNotification: 'true' } };
    return this.apiHttpService.post(url, templateFile, options);
  }
}
