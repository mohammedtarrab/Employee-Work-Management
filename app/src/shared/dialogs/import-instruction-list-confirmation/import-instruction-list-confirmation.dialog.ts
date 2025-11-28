import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { availableRoutes } from 'src/app/core/constants/routes';
/**
 * Confirmation dialog appears when we import the Work instrcutions.
 */
@Component({
  selector: 'import-instruction-list-confirmation-dialog-user',
  templateUrl: './import-instruction-list-confirmation.dialog.html',
  styleUrls: ['./import-instruction-list-confirmation.dialog.scss'],
})
export class ImportInstructionListConfirmationDialog implements OnInit {
  accessTranslation = availableRoutes;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<ImportInstructionListConfirmationDialog>
  ) {}

  ngOnInit(): void {}
  save() {
    this.dialogRef.close('save');
  }
  cancel() {
    this.dialogRef.close();
  }
}
