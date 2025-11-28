import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Confirmation dialog appears when we import the Work instrcutions.
 */
@Component({
  selector: '',
  templateUrl: './attendance-status-change-confirm.dialog.html',
  styleUrls: ['./attendance-status-change-confirm.dialog.scss'],
})
export class AttendanceStatusChangeConfirmDialog implements OnInit {
  accessTranslation = availableRoutes;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AttendanceStatusChangeConfirmDialog>
  ) {}

  ngOnInit(): void {}

  save() {
    this.dialogRef.close('save');
  }

  cancel() {
    this.dialogRef.close();
  }
}
