import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { permissions } from 'src/app/core/constants/permissions';
import { availableRoutes } from 'src/app/core/constants/routes';
import { AuthGuard } from 'src/app/core/guards/authentication.guard';
import { DayReportSummaryComponent } from './day-report-summary/day-report-summary.component';
import { DayReportsComponent } from './day-reports/day-reports.component';
import { CanDeactivateGuard } from './fill-in-day-report/can-deactivate.guard';
import { FillInDayReportComponent } from './fill-in-day-report/fill-in-day-report.component';
import { MonthReportComponent } from './month-reports/month-reports.component';
import { OvertimeSettingsComponent } from './overtime-settings/overtime-settings.component';
import { SignMonthReportsComponent } from './sign-month-reports/sign-month-reports.component';
import { WorkInstructionsComponent } from './work-instructions/work-instructions.component';
import { WeekReportsComponent } from './week-reports/week-reports.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: availableRoutes.listOfDayReport,
    pathMatch: 'full',
  },
  {
    path: availableRoutes.listOfDayReport,
    data: { breadcrumb: '' },
    children: [
      {
        path: '',
        component: DayReportsComponent,
        data: { breadcrumb: 'day-reports' },
      },
      {
        path: availableRoutes.fillInDayReport,
        data: { breadcrumb: 'fill-in-day-report' },
        component: FillInDayReportComponent,
        canDeactivate: [CanDeactivateGuard],
      },
      {
        path: `${availableRoutes.fillInDayReport}/:id`,
        data: { breadcrumb: 'fill-in-day-report' },
        component: FillInDayReportComponent,
        canDeactivate: [CanDeactivateGuard],
      },
      {
        path: `${availableRoutes.dayReportSummary}/:id`,
        data: { breadcrumb: availableRoutes.dayReportSummary },
        component: DayReportSummaryComponent,
      },
    ],
  },
  {
    path: availableRoutes.listOfAnnualReport,
    data: { breadcrumb: availableRoutes.listOfAnnualReport },
    component: MonthReportComponent,
  },
  {
    path: availableRoutes.listOfWeekReports,
    data: { breadcrumb: 'week-reports' },
    component: WeekReportsComponent,
  },

  {
    path: availableRoutes.overtimeSettings,
    data: { breadcrumb: 'work-settings' },
    component: OvertimeSettingsComponent,
  },
  {
    path: availableRoutes.workInstructions,
    data: {
      breadcrumb: 'work-instructions',

      array_permissions: [permissions.m4_view_work_instructions_list, permissions.m4_add_work_instruction],
    },
    canActivate: [AuthGuard],
    component: WorkInstructionsComponent,
  },
  {
    path: availableRoutes.notApprovedReports,
    data: {
      breadcrumb: 'not-approved-reports',

      array_permissions: [permissions.m4_confirm_month_report, permissions.m4_approve_month_report],
    },
    canActivate: [AuthGuard],
    component: SignMonthReportsComponent,
  },
  {
    path: availableRoutes.approvedReports,
    canActivate: [AuthGuard],
    data: { breadcrumb: 'approved-reports', needed_permission: permissions.m4_view_approved_list },
    component: SignMonthReportsComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeeTimeManagementRoutingModule {}
