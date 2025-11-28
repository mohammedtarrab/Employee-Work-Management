import { Component, Input, OnInit } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';

@Component({
  selector: 'm4-notes-summary',
  templateUrl: './notes-summary.component.html',
  styleUrls: ['./notes-summary.component.scss'],
})
/**
 * For showing the notes for the day report summary.
 */
export class NotesSummaryComponent implements OnInit {
  @Input() dayReport;
  note: string;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;
  constructor() {}

  ngOnInit(): void {
    this.note = this.dayReport.report_notes.note;
  }
}
