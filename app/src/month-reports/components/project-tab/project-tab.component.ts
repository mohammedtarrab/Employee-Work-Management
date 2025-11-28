import { Component, HostListener, ViewChild, Input, SimpleChanges, OnChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import Chart from 'chart.js/auto';
import { MonthReportService } from '../../services/month-reports.service';
import { availableRoutes } from 'src/app/core/constants/routes';
import { Subscription } from 'rxjs';

@Component({
  selector: 'm4-project-tab',
  templateUrl: './project-tab.component.html',
  styleUrls: ['./project-tab.component.scss'],
})
/**
 * This is for showing the projects tab the contains a chart to display the worked-on projects for spific date (by default for the current year).
 */
export class ProjectTabComponent implements OnChanges {
  @Input() dateRange;
  @Input() employeeId;
  @ViewChild('canvas', { static: true }) projectCtx;
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.monthReports;
  projectChart: Chart;
  data;
  chartDrawn = false;
  sub: Subscription;
  constructor(
    private translate: TranslateService,
    private monthReportService: MonthReportService
  ) {}

  getProjects(id?: any) {
    this.monthReportService
      .projectsChart(this.employeeId || id, this.dateRange?.from, this.dateRange?.to)
      .subscribe(data => {
        this.data = data;
        this.monthReportService.projects = data;
        if (this.chartDrawn) this.projectChart.destroy();
        this.drawChart(data);
      });
    this.translate.onLangChange.subscribe(lang => {
      this.projectChart.destroy();
      this.drawChart(this.data);
    });
  }

  /**
   * Here we catch the inputs changes that comes from the parent component [app-month-report] to the needed Endpoint to request.
   */
  ngOnChanges(changes: SimpleChanges) {
    if (
      changes['employeeId']?.currentValue ||
      changes['dateRange']?.currentValue?.from?.year ||
      changes['dateRange']?.currentValue?.to?.year
    ) {
      this.monthReportService.employeeId = changes['employeeId']?.currentValue;
      this.getProjects();
    } else if (!changes['employeeId']?.currentValue && this.monthReportService.employeeId) {
      this.getProjects(this.monthReportService.employeeId);
    }
  }
  updateData() {
    // the new labels
    this.projectChart.data.labels = [];
    // the new data
    this.projectChart.data.datasets[0].data = [];
    // update chart
    this.projectChart.update();
  }
  drawChart({ projectsHours, projectsName }) {
    this.chartDrawn = true;
    this.projectChart = new Chart(this.projectCtx.nativeElement, {
      options: {
        responsive: true,
        scales: {
          y: {
            display: true,
            beginAtZero: true,
            grid: {
              display: true,
              drawTicks: true,
            },
            suggestedMax: 50,
            suggestedMin: 0,
          },
          x: {
            display: true,
            grid: {
              display: false,
              drawTicks: true,
            },
          },
        },
      },
      data: {
        labels: projectsName,
        datasets: [
          {
            type: 'bar',
            label: this.translate.instant(this.accessTranslation + '.projects'),
            data: projectsHours,
            backgroundColor: '#ff6b6bd1',
            borderColor: '#ff6b6b',
            borderWidth: 2,
            barThickness: 50,
          },
        ],
      },
    });
  }
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    if (this.chartDrawn) this.projectChart.resize();
  }
}
