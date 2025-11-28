import { NgModule } from '@angular/core';
import { ImportInstructionListConfirmationDialog } from './shared/dialogs/import-instruction-list-confirmation/import-instruction-list-confirmation.dialog';
import { CommonModule } from '@angular/common';
import { EmployeeTimeManagementRoutingModule } from './employee-work-management-routing.module';
import { DayReportsComponent } from './day-reports/day-reports.component';
import { OvertimeSettingsComponent } from './overtime-settings/overtime-settings.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatesSettingsComponent } from './overtime-settings/dates-settings/dates-settings.component';
import { WorkTimeTypeSettingsComponent } from './overtime-settings/work-time-type-settings/work-time-type-settings.component';
import { EntryTypesSettingsComponent } from './overtime-settings/entry-types-settings/entry-types-settings.component';
import { DayTypesSettingsComponent } from './overtime-settings/day-types-settings/day-types-settings.component';
import { WorkInstructionsComponent } from './work-instructions/work-instructions.component';
import { HorizontalGridComponent } from './work-instructions/horizontal-grid/horizontal-grid.component';
import { FormCellComponent } from './work-instructions/horizontal-grid/cellRenderer/form-cell.component';
import { LikeOrSelect } from './work-instructions/horizontal-grid/cellRenderer/like-check.component';
import { ActionCell } from './work-instructions/horizontal-grid/cellRenderer/action.component';
import { MonthReportComponent } from './month-reports/month-reports.component';
import { OverPeriodMonthCell } from './shared/cellRenderer/overPeriod.component';
import { StatusMonthCell } from './shared/cellRenderer/status.component';
import { SignMonthReportsComponent } from './sign-month-reports/sign-month-reports.component';
import { MonthDialogComponent } from './summary-month-report/summary-month-report.component';
import { FillInDayReportComponent } from './fill-in-day-report/fill-in-day-report.component';
import { ReportDetailsComponent } from './fill-in-day-report/report-details/report-details.component';
import { ReportNotesComponent } from './fill-in-day-report/report-notes/report-notes.component';
import { ReportTimeDateComponent } from './fill-in-day-report/report-time-date/report-time-date.component';
import { ReportTypesComponent } from './fill-in-day-report/report-types/report-types.component';
import { MonthEntriesTimelineComponent } from './shared/month-entries-timeline/month-entries-timeline.component';
import { EntriesTableComponent } from './fill-in-day-report/report-details/entries-table/entries-table.component';
import { DateSettingsEditComponent } from './overtime-settings/dates-settings/edit-section/dates-section.edit.component';
import { WorkTimeTypesEditComponent } from './overtime-settings/work-time-type-settings/edit-section/work-time.edit.component';
import { EntryTypeEditComponent } from './overtime-settings/entry-types-settings/edit-section/entry-types.edit.component';
import { DayReportSummaryComponent } from './day-report-summary/day-report-summary.component';
import { DateTimeSummaryComponent } from './day-report-summary/date-time-summary/date-time-summary.component';
import { ReportDetailsSummaryComponent } from './day-report-summary/report-details-summary/report-details-summary.component';
import { NotesSummaryComponent } from './day-report-summary/notes-summary/notes-summary.component';
import { EntryDetailsSummaryComponent } from './day-report-summary/entry-details-summary/entry-details-summary.component';
import { DayHeader } from './work-instructions/horizontal-grid/headerRenderer/day-header.component';
import { TimelineTableComponent } from './overtime-settings/day-types-settings/timeline-table/timeline-table.component';
import { NotApprovedReportsComponent } from './not-approved-reports/not-approved-reports.component';
import { ConfirmSaveReportComponent } from './shared/dialogs/confirm-save.dialog';
import { CanDeactivateGuard } from './fill-in-day-report/can-deactivate.guard';
import { SaveChangesComponent } from './shared/dialogs/save-changes-report';
import { TimeMonthCell } from './shared/cellRenderer/time.component';
import { WeekReportsComponent } from './week-reports/week-reports.component';
import { TimeSettingsBreaksComponent } from './overtime-settings/time-settings-breaks/time-settings-breaks.component';
import { TimeSettingsBreaksEditComponent } from './overtime-settings/time-settings-breaks/edit-section/time-settings-breaks-edit.component';
import { TimeSettingsProjectsComponent } from './overtime-settings/time-settings-projects/time-settings-projects.component';
import { WeekDialogComponent } from './shared/week-dialog/week-dialog.component';
import { dayTypeTimelineComponent } from './shared/day-type-timeline/day-type-timeline.component';
import { EntryTimelineComponent } from './shared/entry-timeline/entry-timeline.component';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { AddEntryComponent } from './shared/dialogs/add-entry/add-entry.component';
import { AddTimeSlotComponent } from './shared/dialogs/add-time-slot/add-time-slot.component';
import { SummaryViewerComponent } from './shared/summary-viewer/summary-viewer.component';
import { WorkInstructionHeader } from './work-instructions/horizontal-grid/headerRenderer/action-header.component';
import { ProjectTabComponent } from './month-reports/components/project-tab/project-tab.component';
import { TableTabComponent } from './month-reports/components/table-tab/table-tab.component';
import { AttendanceTabComponent } from './month-reports/components/attendance-tab/attendance-tab.component';
import { DepartureConfirmComponent } from './shared/dialogs/departure-confirm/departure-confirm.component';
import { GroupEditDialogComponent } from './shared/dialogs/group-edit-instruction/group-edit.component';
import { NavigatetDialogComponent } from './shared/dialogs/approve-navigate/approve-navigate.component';
import { AttendanceTypesComponent } from './overtime-settings/attendance-types/attendance-types.component';
import { AttendanceTypesEditComponent } from './overtime-settings/attendance-types/edit-section/attendance-types-edit.component';
import { WorkInstructionsSettingsComponent } from './overtime-settings/work-instructions-settings/work-instructions-settings.component';
import { WorkInstructionsSettingsEditComponent } from './overtime-settings/work-instructions-settings/edit-section/work-instructions-settings.edit.component';
import { LateCheckboxCell } from './shared/cellRenderer/late-checkbox-cell.component';
import { EarlyCheckboxCell } from './shared/cellRenderer/early-checkbox-cell.component';
import { AttendanceStatusSelectCell } from './shared/cellRenderer/attendance-status.component';
import { AttendanceStatusChangeConfirmDialog } from './shared/dialogs/attendance-status-change-confirm/attendance-status-change-confirm.dialog';
import { MonthReportHeadAction } from './shared/cellRenderer/month-report-head';
import { NotApprovedReportsHeadAction } from './shared/cellRenderer/not-approved-reports-head-action';
import { AnuualReportHeadAction } from './shared/cellRenderer/annual-report-action';
import { WeekReportAction } from './shared/cellRenderer/week-report-action';
import { WeekReportDialogAction } from './shared/cellRenderer/week-report-dialog-action';
import { ApprovedReportsListAction } from './shared/cellRenderer/approved-report-list-action';
import { ActualDepartureTime } from './shared/cellRenderer/actual-departure-time';
import { WeekDaySummaryMonthReport } from './shared/cellRenderer/week-day-summary-month-report';
import { DaySummaryMonthReport } from './shared/cellRenderer/day-summary-month-report';
@NgModule({
  declarations: [
    ImportInstructionListConfirmationDialog,
    DayReportsComponent,
    OvertimeSettingsComponent,
    DatesSettingsComponent,
    WorkTimeTypeSettingsComponent,
    EntryTypesSettingsComponent,
    DayTypesSettingsComponent,
    WorkInstructionsComponent,
    HorizontalGridComponent,
    FormCellComponent,
    LikeOrSelect,
    ActionCell,
    MonthReportComponent,
    OverPeriodMonthCell,
    StatusMonthCell,
    SignMonthReportsComponent,
    MonthDialogComponent,
    FillInDayReportComponent,
    ReportDetailsComponent,
    ReportNotesComponent,
    ReportTimeDateComponent,
    ReportTypesComponent,
    MonthEntriesTimelineComponent,
    EntriesTableComponent,
    DateSettingsEditComponent,
    WorkTimeTypesEditComponent,
    EntryTypeEditComponent,
    DayReportSummaryComponent,
    DateTimeSummaryComponent,
    ReportDetailsSummaryComponent,
    NotesSummaryComponent,
    EntryDetailsSummaryComponent,
    DayHeader,
    TimelineTableComponent,
    NotApprovedReportsComponent,
    ConfirmSaveReportComponent,
    SaveChangesComponent,
    TimeMonthCell,
    WeekReportsComponent,
    TimeSettingsBreaksComponent,
    TimeSettingsBreaksEditComponent,
    TimeSettingsProjectsComponent,
    WeekDialogComponent,
    dayTypeTimelineComponent,
    EntryTimelineComponent,
    AddEntryComponent,
    AddTimeSlotComponent,
    SummaryViewerComponent,
    WorkInstructionHeader,
    ProjectTabComponent,
    TableTabComponent,
    AttendanceTabComponent,
    DepartureConfirmComponent,
    GroupEditDialogComponent,
    NavigatetDialogComponent,
    AttendanceTypesComponent,
    AttendanceTypesEditComponent,
    WorkInstructionsSettingsComponent,
    WorkInstructionsSettingsEditComponent,
    LateCheckboxCell,
    EarlyCheckboxCell,
    AttendanceStatusSelectCell,
    AttendanceStatusChangeConfirmDialog,
    MonthReportHeadAction,
    NotApprovedReportsHeadAction,
    AnuualReportHeadAction,
    WeekReportAction,
    WeekReportDialogAction,
    ApprovedReportsListAction,
    ActualDepartureTime,
    WeekDaySummaryMonthReport,
    DaySummaryMonthReport

  ],
  imports: [
    CommonModule,
    EmployeeTimeManagementRoutingModule,
    SharedModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    NgxSliderModule,
  ],
  exports: [
    DayReportsComponent,
    MonthReportComponent,
    OvertimeSettingsComponent,
    WorkInstructionsComponent,
    LikeOrSelect,
    EmployeeTimeManagementRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    ActionCell,
    OverPeriodMonthCell,
    StatusMonthCell,
    FillInDayReportComponent,
    ReportDetailsComponent,
    ReportNotesComponent,
    ReportTimeDateComponent,
    ReportTypesComponent,
    FillInDayReportComponent,
    ReportDetailsComponent,
    ReportNotesComponent,
    ReportTimeDateComponent,
    ReportTypesComponent,
    DateSettingsEditComponent,
    WorkTimeTypesEditComponent,
    EntryTypeEditComponent,
    DayHeader,
    SaveChangesComponent,
    TimeMonthCell,
    WorkInstructionHeader,
    GroupEditDialogComponent,
  ],
  providers: [CanDeactivateGuard],
})
export class EmployeeTimeManagementModule {}
