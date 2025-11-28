import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WeekReportService } from '../../week-reports/service/week-reports.service';
import { MonthReportService } from '../../month-reports/services/month-reports.service';
import { TranslateService } from '@ngx-translate/core';
import Chart from 'chart.js/auto';
/**
 * Summary interfaces.
 */
interface SummaryData {
  average_working_hours: number;
  early_leave: number;
  employee: any;
  late_come: number;
  meeting_count: number;
  special_work: number;
  total_hours: number;
}
interface ProjectChart {
  project: Project;
  hoursProjects: string;
}
interface DayTypeChart {
  dayType: DayType;
  days: number;
}
interface DayType {
  color: string;
  day_type_num: number;
  id: number;
  is_used: true;
  name: string;
  type: string;
}
interface Project {
  color: string;
  description: string;
  end: string;
  id: number;
  name: string;
  start: string;
  status: number;
}

@Component({
  selector: 'app-summary-viewer',
  templateUrl: './summary-viewer.component.html',
  styleUrls: ['./summary-viewer.component.scss'],
})
/**
 * This is for showing the summary tab of the month report.
 * This tab is responsible for showing the statistics of the working-on Projects chart, Day types chart, Working hours, and late come/early leave.
 */
export class SummaryViewerComponent implements OnInit {
  @ViewChild('projectsChartElement') projectsChartElement: ElementRef<any>;
  @ViewChild('dayTypeChartElement') dayTypeChartElement: ElementRef<any>;
  @Input() fromWeek: boolean = false;
  @Input() id: number = 1;
  @Input('rangeDate') rangeDate: { year: string; month: string; week };
  public accessTranslation = availableRoutes.employeeTimeManagement + '.day-report-dialog';
  public summaryData: SummaryData;
  public projectsChart;
  public dayTypesChart;
  public projects: ProjectChart[] = [];
  public dayTypes: DayTypeChart[] = [];

  constructor(
    private weekReportService: WeekReportService,
    private monthReportService: MonthReportService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.fromWeek ? this.getWeekSummary() : this.getMonthSummary();
  }

  /**
   * request for the Month summary endpoint.
   */
  getMonthSummary() {
    this.monthReportService.getMonthSummary(this.id).subscribe(({ data }) => {
      this.summaryData = data.summary;
      this.projects = data.projects;
      this.dayTypes = data.dayTypes;
      this.drawProjectsChart();
      this.drawDayTypesChart();
    });
  }

  /**
   * request for the Week summary endpoint.
   */
  getWeekSummary() {
    this.weekReportService.getWeekSummary(this.id, this.rangeDate).subscribe(({ data }) => {
      this.summaryData = data.summary;
      this.projects = data.projects;
      this.dayTypes = data.dayTypes;
      this.drawProjectsChart();
      this.drawDayTypesChart();
    });
  }

  /**
   * Drawing the Projects chart after the data comes from the attributes.
   */
  drawProjectsChart() {
    this.projectsChart = new Chart(this.projectsChartElement.nativeElement, {
      options: {
        responsive: true,
        scales: {
          y: {
            suggestedMin: 0,
            suggestedMax: 7,
            display: true,
            beginAtZero: true,
            grid: {
              display: true,
              drawTicks: true,
            },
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
        labels: this.projects.map(p => {
          return p.project.name;
        }),
        datasets: [
          {
            type: 'bar',
            label: this.translate.instant(this.accessTranslation + '.project'),
            data: this.projects.map(p => {
              return p.hoursProjects;
            }),
            backgroundColor: '#3bc7ad',
            borderColor: '#23c0a3',
            borderWidth: 2,
            barThickness: 50,
          },
        ],
      },
    });
  }

  /**
   * Drawing the Day Types chart after the data comes from the attributes.
   */
  drawDayTypesChart() {
    this.dayTypesChart = new Chart(this.dayTypeChartElement.nativeElement, {
      options: {
        responsive: true,
        scales: {
          y: {
            suggestedMin: 0,
            suggestedMax: 7,
            display: true,
            beginAtZero: true,
            grid: {
              display: true,
              drawTicks: true,
            },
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
        labels: this.dayTypes.map(d => {
          return d.dayType.name;
        }),
        datasets: [
          {
            type: 'bar',
            label: this.translate.instant(this.accessTranslation + '.day-type'),
            data: this.dayTypes.map(d => {
              return d.days;
            }),
            backgroundColor: '#3bc7ad',
            borderColor: '#23c0a3',
            borderWidth: 2,
            barThickness: 50,
          },
        ],
      },
    });
  }
}
