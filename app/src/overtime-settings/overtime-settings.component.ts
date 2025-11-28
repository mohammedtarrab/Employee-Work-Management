import { Component, OnDestroy, OnInit } from '@angular/core';

import { OverTimePage } from './overtime-settings.listener.component';
import { OverTime } from '../interfaces/overtime/overtime.interface';

@Component({
  selector: 'm4-overtime-settings',
  templateUrl: './overtime-settings.component.html',
  styleUrls: ['./overtime-settings.component.scss'],
})
export class OvertimeSettingsComponent implements OnInit, OnDestroy {
  absence: boolean;
  constructor(private overTime: OverTimePage) {}

  /**
   * Angular lifecycle hook: OnInit.
   * Initializes the component with fetching the overtime data from the overTime parent component.
   */
  ngOnInit(): void {
    this.overTime.getOverTime();
  }

  /**
   * Angular lifecycle hook: OnDestroy.
   * closes edit mode when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.overTime.closeEditMode();
  }
}
