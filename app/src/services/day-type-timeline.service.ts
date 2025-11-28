import { Injectable } from '@angular/core';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
import { DayType } from '../interfaces/overtime/day-type.interface';

@Injectable({
  providedIn: 'root',
})
/**
 * Contains endpoint to add new Day types.
 */
export class DayTypeTimelineService {
  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService
  ) {}

  addNewDayTypeTimeline(dayType: DayType) {
    const url = this.apiEndpointsService.createUrlWithPathVariables('employee-time', ['day-type']);
    return this.apiHttpService.post(url, dayType);
  }
}
