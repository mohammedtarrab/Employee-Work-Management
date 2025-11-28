import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayType } from '../../interfaces/overtime/day-type.interface';

@Component({
  selector: 'm4-entry-details-summary',
  templateUrl: './entry-details-summary.component.html',
  styleUrls: ['./entry-details-summary.component.scss'],
})

/**
 * This is for day report summary info like Attendance Status, Business Trip...
 */
export class EntryDetailsSummaryComponent implements OnInit, OnChanges {
  @Input() dayReport;
  config: DayTimelineConfig = {
    overTimeSetting: {
      day_end: null,
      day_start: null,
      id: null,
      month_end_day: null,
      pay_day: null,
      slot_time: null,
      year_end_month: null,
    },
    editable: false,
    entries: [],
  };
  dayTimeLineConfig: any;
  dayTypes: DayType[] = [];
  settingOptions: SettingOptions;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    /**
     * when the day report comes from parent component it will be initiate the day report details to show.
     */
    if (changes['dayReport'].currentValue) this.initTimelineValues(changes['dayReport'].currentValue);
  }

  ngOnInit(): void {}

  initTimelineValues(value) {
    if (this.config.overTimeSetting) {
      this.config.entries = [];
      value?.report_entries?.projects?.forEach(entry => {
        this.config.entries.push(entry);
      });
      value?.report_entries?.breaks?.forEach(entry => {
        this.config.entries.push(entry);
      });
      this.config.entries.sort((a: any, b: any) => {
        return a.starts_at - b.starts_at;
      });
      this.config['overTimeSetting'] = value.overTimeSetting.over_time_setting;

      this.config['editable'] = false;
      this.dayTimeLineConfig = {
        ...this.config.overTimeSetting,
        entry_types: this.config.entries,
        editable: this.config.editable,
      };
    }
    this.dayTypes.push(value.workInstruction.dayType);
    this.settingOptions = value.workInstruction
      ? value.workInstruction
      : {
          id: null,
          dayType: this.dayTypes[0],
          day_type_id: this.dayTypes[0]?.id,
          starts_at: value.overTimeSetting.over_time_setting.day_start,
          ends_at: value.overTimeSetting.over_time_setting.day_end,
        };
  }
}
export interface DayTimelineConfig {
  overTimeSetting: overtimeSetting;
  entries: any[];
  editable: boolean;
}
export interface SettingOptions {
  dayType: DayType[];
  ends_at: number;
  id: number;
  starts_at: number;
  day_type_id?: number;
}
export interface overtimeSetting {
  day_end: number;
  day_start: number;
  id: number;
  month_end_day: number;
  pay_day: number;
  slot_time: number;
  year_end_month: number;
}
