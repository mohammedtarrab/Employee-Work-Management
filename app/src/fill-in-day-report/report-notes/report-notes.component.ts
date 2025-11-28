import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup, FormGroupDirective } from '@angular/forms';
import { availableRoutes } from 'src/app/core/constants/routes';

@Component({
  selector: 'app-report-notes',
  templateUrl: './report-notes.component.html',
  styleUrls: ['./report-notes.component.scss'],
})
/**
 * This is for showing the notes field as a seperate section.
 */
export class ReportNotesComponent implements OnInit {
  @Input() formGroupName!: string;
  form!: UntypedFormGroup;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.fill-in-day-report';

  constructor(private rootFormGroup: FormGroupDirective) {}

  ngOnInit(): void {
    this.form = this.rootFormGroup.control?.get(this.formGroupName) as UntypedFormGroup;
  }
}
