import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { EntryType } from 'src/app/modules/employee-work-management/interfaces/overtime/entry-type.interface';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { DayReport } from '../interfaces/day-report/day-report.interface';

@Injectable({
  providedIn: 'root',
})
/**
 * Contains the whole Day report endpoints.
 */
export class FillInReportService {
  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}

  /**
   * get the day report details.
   * @param id of the employee.
   * @returns Observable to subscribe.
   */
  getExistingReport(id: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-report', id]);
    return this.apiHttpService.get(url);
  }

  deleteReport(id: number) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-report', 'delete', id]);
    return this.apiHttpService.delete(url);
  }

  /**
   * !!Not Implemented anymore. !!
   */
  getEntryTypes() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['entry-type']);
    return this.apiHttpService.get(url);
  }

  /**
   * get the Day types.
   * @returns Observable to subscribe.
   */
  getDayTypes() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-type']);
    return this.apiHttpService.get(url);
  }
  /**
   * Get the current day report details.
   * !!Not Implemented anymore. !!
   */
  getTodayReport() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-report', 'today']);
    return this.apiHttpService.get(url);
  }

  /**
   * Endpoint that is responsible for saving the day report completely.
   * @param report Day Report data to POST it to the server
   * @param withDeparture to determine if the employee comes from the departure icon or Complete button.
   * @returns Observable to subscribe.
   */
  realSaveReport(report: DayReport, withDeparture: boolean) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      report.id,
      'fill-in',
    ]);
    if (withDeparture) return this.apiHttpService.post(`${url}?withDeparture=${withDeparture}`, report);
    return this.apiHttpService.post(url, report);
  }

  saveAttendanceStatusChange(data: { id: number; attendance_status: number }) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      data.id,
      'change-attendance-status',
    ]);
    return this.apiHttpService.post(url, data);
  }

  /**
   * Endpoint that is responsible for saving the day report temporary.
   * @param report Day Report data to POST it to the server
   * @param withDeparture to determine if the employee comes from the departure icon or Complete button.
   * @returns Observable to subscribe.
   */
  temporarySaveReport(report: DayReport, withDeparture: boolean) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      report.id,
      'temporary-fill-in',
    ]);
    if (withDeparture) return this.apiHttpService.post(`${url}?withDeparture=${withDeparture}`, report);
    return this.apiHttpService.post(url, report);
  }

  /**
   * For getting the overtime settings.
   * !!Not Implemented anymore. !!
   */
  getFillInSetting() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['overtime-setting']);
    return this.apiHttpService.get(url);
  }

  /**
   * Endpoint that is responsible for set the Actual arrival Current day report time.
   * @returns Observable to subscribe.
   */
  setActualArrivalTime() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-report', 'actual-arrival']);
    return this.apiHttpService.post(url, '');
  }

  /**
   * Endpoint that is responsible for set the Actual departure Current day report time.
   * @returns Observable to subscribe.
   */
  setActualDepartureTime() {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', [
      'day-report',
      'actual-departure',
    ]);
    return this.apiHttpService.post(url, '');
  }

  /**
   *
   * @param entryTypes Entry type TimeSlot(Day report entries slots) or EntryType(Day type slots)
   * @param unAvailableTimes Represent the Work instructions times.
   * @param pins in case of the day report we've pins for the Arrival/Departure times.
   * @returns boolean to know if we can add/edit slots on the timeline or not,
   * using some validation contains to check if there is a space to add/edit the slot.
   */
  validateTimeSlot(entryTypes: TimeSlot[] | EntryType[], unAvailableTimes?, pins?): boolean {
    let valid = true;
    for (let i = 0; i < entryTypes.length; i++) {
      const timeSlot: TimeSlot | EntryType = entryTypes[i];
      if (pins.comeTime && (timeSlot.starts_at < pins.comeTime || timeSlot.ends_at < pins.comeTime)) return false;
      if (pins.leaveTime && (timeSlot.starts_at > pins.leaveTime || timeSlot.ends_at > pins.leaveTime)) return false;
      valid = this.checkInstructions(timeSlot, unAvailableTimes);
      for (let j = 0; j < entryTypes.length; j++) {
        if (i === j) continue;
        const secondTimeSlot = entryTypes[j];
        const startInTimeSlot =
          timeSlot.starts_at > secondTimeSlot.starts_at && timeSlot.starts_at < secondTimeSlot.ends_at;
        const endInTimeSlot = timeSlot.ends_at > secondTimeSlot.starts_at && timeSlot.ends_at < secondTimeSlot.ends_at;
        const sameTimeTimeSlot =
          timeSlot.ends_at === secondTimeSlot.ends_at && timeSlot.starts_at === secondTimeSlot.starts_at;

        if (
          startInTimeSlot ||
          endInTimeSlot ||
          sameTimeTimeSlot ||
          !this.checkInstructions(secondTimeSlot, unAvailableTimes)
        ) {
          return false;
        }
      }
    }
    return valid;
  }

  /**
   * Check every time slot if we can add/edit it without conflicting with the Work instructions.
   * @param timeSlot time slot we want to check.
   * @param unAvailableTimes Represent the Work instructions times.
   * @returns boolean to clearify if we can add/edit the slot or not
   */
  checkInstructions(timeSlot: TimeSlot | EntryType, unAvailableTimes?): boolean {
    const lessThanInstructions = timeSlot.starts_at < unAvailableTimes[0].ends_at;
    const greaterThanInstructions = timeSlot.ends_at > unAvailableTimes[1].starts_at;
    return lessThanInstructions || greaterThanInstructions ? false : true;
  }
}
