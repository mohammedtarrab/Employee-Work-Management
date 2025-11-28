import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { availableRoutes } from 'src/app/core/constants/routes';
import { DayReport } from '../interfaces/day-report/day-report.interface';
import { FillInReportService } from '../services/fil-in-report.service';

@Component({
  selector: 'app-day-report-summary',
  templateUrl: './day-report-summary.component.html',
  styleUrls: ['./day-report-summary.component.scss'],
})
/**
 * This is the parent component contains the whole cards childs as an Angular components.
 */
export class DayReportSummaryComponent implements OnInit {
  dayReport: DayReport;
  fullData;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.dayReportSummary;

  constructor(
    private location: Location,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fillInReportService: FillInReportService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id: number = +this.activatedRoute.snapshot.paramMap.get('id');
    this.getReportDetails(id);
  }

  back() {
    this.location.back();
  }

  getReportDetails(id: number) {
    this.fillInReportService.getExistingReport(id).subscribe(res => {
      this.dayReport = res.data;
      this.fullData = res;
    });
  }

  /**
   * navigate you to edit day rport page if the report not confirmed or approved.
   * @returns Nothing
   */
  editExistingReport() {
    const date: string[] = this.dayReport.date.split('-');
    if (this.dayReport.is_signatures) return;
    this.router.navigate(['../../fill-in-day-report', this.dayReport.id], {
      relativeTo: this.route,
      queryParams: { year: date[0], month: date[1], day: date[2] },
    });
  }
  close() {
    this.router.navigateByUrl(
      `${availableRoutes.layout}/${availableRoutes.employeeTimeManagement}/${availableRoutes.listOfDayReport}`
    );
  }
}
