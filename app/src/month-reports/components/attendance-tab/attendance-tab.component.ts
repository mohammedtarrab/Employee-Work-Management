import { Component, HostListener, ViewChild, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Chart } from 'chart.js';
import { MonthReportService } from '../../services/month-reports.service';
import { availableRoutes } from 'src/app/core/constants/routes';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'm4-attendance-tab',
  templateUrl: './attendance-tab.component.html',
  styleUrls: ['./attendance-tab.component.scss'],
})
/**
 * This is for showing the projects tab the contains an overtime & absence charts to display the worked-on statistics for spific date (by default for the current year).
 */
export class AttendanceTabComponent implements OnChanges {
  @Input() dateRange;
  @Input() employeeId;
  @ViewChild('overtime', { static: true }) overtimeCtx;
  @ViewChild('absence', { static: true }) absenceCtx;
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.monthReports;
  projectChart;
  overtimeChart: Chart;
  absenceChart: Chart;
  data;
  chartDrawn = false;
  sub: Subscription;

  constructor(
    private translate: TranslateService,
    private monthReportService: MonthReportService
  ) {}

  /**
   * Get the data to shwow it as a attendance chart.
   */
  getAttendanceCharts(id?: number) {
    this.monthReportService
      .attendanceChart(this.employeeId || id, this.dateRange?.from, this.dateRange?.to)
      .subscribe(data => {
        if (this.chartDrawn) {
          this.absenceChart.destroy();
          this.overtimeChart.destroy();
        }
        this.monthReportService.attendanceData = data;
        this.data = data;
        this.drawCharts(data);
      });
    this.translate.onLangChange.subscribe(res => {
      this.absenceChart.destroy();
      this.overtimeChart.destroy();
      this.drawCharts(this.data);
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
      this.getAttendanceCharts();
    } else if (!changes['employeeId']?.currentValue && this.monthReportService.employeeId) {
      this.getAttendanceCharts(this.monthReportService.employeeId);
    }
  }

  // updateData() {
  //   this.overtimeChart.data.labels = [];
  //   this.overtimeChart.data.datasets[0].data = [];
  //   this.overtimeChart.update();
  // }

  /**
   * Handle the draw of the attendance + overtime charts after the data comes.
   */
  drawCharts(data) {
    this.chartDrawn = true;
    const months = data.months.map(month =>
      this.translate.instant(availableRoutes.employeeTimeManagement + '.day-reports.' + month + '⽉')
    );
    /**
     * Overtime Chart
     */
    this.overtimeChart = new Chart(this.overtimeCtx.nativeElement, {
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
            suggestedMin: 0,
            suggestedMax: 30,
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
        labels: months,
        datasets: [
          {
            type: 'line',
            label: this.translate.instant(this.accessTranslation + '.overtime'),
            data: data.overtime,
            backgroundColor: '#23c0a3',
            borderColor: '#23c0a3',
            borderWidth: 2,
            fill: true,
            tension: 0.3,
          },
        ],
      },
    });
    /**
     * Absence Chart
     */
    this.absenceChart = new Chart(this.absenceCtx.nativeElement, {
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
            suggestedMin: 0,
            suggestedMax: 30,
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
        labels: months,
        datasets: [
          {
            type: 'line',
            label: this.translate.instant(this.accessTranslation + '.absence'),
            data: data.absence,
            backgroundColor: '#35423f',
            borderColor: '#35423f',
            borderWidth: 2,
            fill: true,
            tension: 0.3,
          },
        ],
      },
    });
  }

  /**
   * When resize the chart view make a styling trouble so we handle that here with resize the charts.
   */
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    if (this.chartDrawn) this.overtimeChart.resize();
  }
}
