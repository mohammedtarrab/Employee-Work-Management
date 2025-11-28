import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Conriamtion dialog to Confirm when save Day report.
 */
@Component({
  selector: 'm4-confirm-save-report',
  template: `
    <app-custom-dialog
      [headerTemplate]="headerTemplate"
      [messageTemplate]="messageTemplate"
      [footerTemplate]="footerTemplate"
      [hideClose]="true">
    </app-custom-dialog>
    <div class="mat-typography">
      <ng-template #headerTemplate>
        <div>
          <h4>{{ translationAccess + '.save-report' | translate }}</h4>
        </div>
      </ng-template>
      <ng-template #messageTemplate>
        <div class="section">
          <p style="padding:0 1.75rem">{{ translationAccess + '.confirm-save-report-msg' | translate }}</p>
        </div>
      </ng-template>
      <ng-template #footerTemplate>
        <button mat-stroked-button color="accent" (click)="close()">
          {{ 'buttons.cancel' | translate }}
        </button>
        <button mat-stroked-button color="primary" (click)="save()">
          {{ 'buttons.save' | translate }}
        </button>
      </ng-template>
    </div>
  `,
})
export class ConfirmSaveReportComponent implements OnInit {
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.fillInDayReport;

  constructor(private dialogRef: MatDialogRef<ConfirmSaveReportComponent>) {}

  ngOnInit(): void {}
  close() {
    this.dialogRef.close();
  }
  save() {
    this.dialogRef.close('save');
  }
}
