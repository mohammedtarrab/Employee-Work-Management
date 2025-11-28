import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
/**
 * Confirmation approve dialog.
 */
@Component({
  selector: 'm4-approve-dialog',
  template: `
    <app-custom-dialog
      [headerTemplate]="headerTemplate"
      [messageTemplate]="messageTemplate"
      [footerTemplate]="footerTemplate"
      [dialogRef]="dialogRef"
      [hideClose]="true"></app-custom-dialog>

    <div class="mat-typography">
      <ng-template #headerTemplate>
        <div>
          <h4>{{ accessTranslation + '.approve' | translate | SwapValues: ('dialog.month-report' | translate) }}</h4>
        </div>
      </ng-template>

      <ng-template #messageTemplate>
        <div>
          <p>{{ accessTranslation + '.approve-message' | translate | SwapValues: (data?.name | nameJapan) }}?</p>
        </div>
      </ng-template>
      <ng-template #footerTemplate>
        <button mat-stroked-button color="accent" (click)="close()">
          {{ accessTranslation + '.cancel' | translate }}
        </button>
        <button mat-stroked-button color="delete" (click)="onApprove()">
          {{ accessTranslation + '.approve' | translate }}
        </button>
      </ng-template>
    </div>
  `,
  styleUrls: [],
})
export class ApproveDialogComponent implements OnInit {
  public accessTranslation = 'approve-dialog';
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ApproveDialogComponent>,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    //  (this.data?.name);
  }
  onApprove(): void {
    this.dialogRef.close(true);
  }
  close() {
    this.dialogRef.close();
  }
}
