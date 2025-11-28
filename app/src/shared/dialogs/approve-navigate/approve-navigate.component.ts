import { Component, Inject } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TimeSlot } from 'src/app/modules/employee-work-management/interfaces/overtime/time-slot.interface';
import { availableRoutes } from 'src/app/core/constants/routes';
import { Subscription } from 'rxjs';
import { WorkInstructionsService } from '../../../work-instructions/work-instructions.service';
/**
 * Confirmation dialog used when approve month report.
 */
@Component({
  selector: 'm4-approve-navigate',
  templateUrl: './approve-navigate.component.html',
  styleUrls: ['./approve-navigate.component.scss'],
})
export class NavigatetDialogComponent {
  timeSlotForm: UntypedFormGroup;
  selectedTimeSlot: TimeSlot;
  entryTypes: { project: any[]; break: any[] };
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  model = 'project';
  sub: Subscription;
  mapIds = new Map();
  employees = [];

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: any,
    private dialogRef: MatDialogRef<NavigatetDialogComponent>,
    public workInstructionService: WorkInstructionsService
  ) {}

  getField(key: string, field: string) {
    return (this.data?.group?.get(key) as UntypedFormGroup)?.get(field) as UntypedFormControl;
  }

  close() {
    this.dialogRef.close();
  }

  save() {
    this.dialogRef.close(true);
  }
}
