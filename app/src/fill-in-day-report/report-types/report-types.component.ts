import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DayType } from '../../interfaces/overtime/day-type.interface';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AttendanceType } from '../../interfaces/overtime/attendance-types.interface';

@Component({
  selector: 'app-report-types',
  templateUrl: './report-types.component.html',
  styleUrls: ['./report-types.component.scss'],
})
/**
 * This is for filling the basic day report info like attendance type, day type...
 */
export class ReportTypesComponent implements OnInit, OnChanges {
  @Input() formGroupName!: string;
  @Input() detailsForm!: FormGroup;
  @Input() dayTypes: DayType[];
  @Input() dayType: DayType;
  @Input() selectedDayTypeId: number;
  @Input() needWorkInstruction: boolean;
  @Input() attendanceTypes: AttendanceType[];

  translationAccess: string = availableRoutes.employeeTimeManagement + '.fill-in-day-report';
  attendanceStatus: string[] = ['working', 'absence'];
  id: number;
  needWorkInstructions: 0 | 1;
  /**
   * This make the show in html easer.
   */
  comingTypes: { translation: string; control: string }[] = [
    { translation: '.leave-directly', control: 'leave_directly' },
    { translation: '.come-directly', control: 'come_directly' },
  ];
  typesOfBusinessTrip: { translation: string; control: string }[] = [
    { translation: '.near-trip', control: 'near_prefecture_trip' },
    { translation: '.same-trip', control: 'same_prefecture_trip' },
    { translation: '.far-trip', control: 'far_prefecture_trip' },
  ];
  constructor() {}

  ngOnInit(): void {}

  /**
   * if the employee no need WorkInstruction to fill his day report then he can set and edit his day type on his own.
   * @param changes changes of needWorkInstruction
   */
  ngOnChanges(changes: SimpleChanges): void {
    this.id = changes['selectedDayTypeId']?.currentValue;
    if (changes['needWorkInstruction'] && changes['needWorkInstruction'].currentValue) {
      this.detailsForm.get('day_type_id').disable();
    }
  }
}
