import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Confirmation dialog used when click on departure time of Day report.
 */
@Component({
  selector: 'app-departure-confirm',
  templateUrl: './departure-confirm.component.html',
  styleUrls: ['./departure-confirm.component.scss'],
})
export class DepartureConfirmComponent {
  accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;
  constructor(public dialog: MatDialogRef<DepartureConfirmComponent>) {}
}
