import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Overtime settings confirmation dialog appears when save any card from the page.
 */
@Component({
  selector: 'm4-save-changes',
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
          <h4 class="header-text">{{ translationAccess + '.save-changes' | translate }}</h4>
        </div>
      </ng-template>
      <ng-template #messageTemplate>
        <div class="section">
          <p>{{ translationAccess + '.save-changes-message' | translate }}</p>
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
  styles: [
    `
      .header-text {
        margin: 1em 0px;
      }
    `,
  ],
})
export class SaveChangesComponent implements OnInit {
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  constructor(private dialogRef: MatDialogRef<SaveChangesComponent>) {}

  ngOnInit(): void {}

  close() {
    this.dialogRef.close();
  }
  save() {
    this.dialogRef.close(true);
  }
}
