import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { skip, Subscription } from 'rxjs';
import { availableRoutes } from 'src/app/core/constants/routes';
import { FieldLengthValidator } from 'src/app/shared/validators/must-length-fit.validator';
import { WhiteSpaceValidator } from 'src/app/shared/validators/whiteSpace.validator';
import { OverTimePage } from '../../overtime-settings.listener.component';

/**
 * Component for managing and editing entry types.
 * @export
 * @class EntryTypeEditComponent
 * @implements {OnInit}
 */
@Component({
  selector: 'm4-entry-type-edit-section',
  templateUrl: './entry-types.edit.component.html',
  styleUrls: ['./entry-types.edit.component.scss'],
})
export class EntryTypeEditComponent implements OnInit {
  @ViewChild('projectName') projectName: ElementRef<any>;
  @ViewChild('breakName') breakName: ElementRef<any>;
  entryForm: UntypedFormGroup;
  sub: Subscription;
  translationAccess: string = availableRoutes.employeeTimeManagement + '.' + availableRoutes.overtimeSettings;

  constructor(
    private fb: UntypedFormBuilder,
    public overTime: OverTimePage,
    private detect: ChangeDetectorRef
  ) {}

  public Entries(): UntypedFormArray {
    return this.entryForm.get('entryTypes') as UntypedFormArray;
  }

  ngOnInit(): void {
    this.entryForm = this.fb.group({
      entryTypes: this.fb.array([]),
      entryTypesDelete: [[]],
    });
    /**
     * Fill the existing Entry types.
     */
    if (this.overTime.overtimeData?.entry_types) {
      let entry_type = this.overTime.overtimeData?.entry_types;
      for (let i = 0; i < entry_type.length; i++) {
        let entry = this.newEntryType(2);
        entry.patchValue(entry_type[i]);
        this.Entries().push(entry);
      }
    }

    /**
     * Push the new Entry types on each change (first change skipped).
     */
    this.sub = this.overTime.entryType.pipe(skip(1)).subscribe(entries => {
      this.Entries().clear();
      this.entryForm.get('entryTypesDelete').setValue([]);
      for (let i = 0; i < entries.length; i++) {
        let entry = this.newEntryType(2);
        entry.patchValue(entries[i]);
        this.Entries().push(entry);
      }
    });
  }

  /**
   * Gets the control at a specific index and field.
   * @param {number} index - The index of the control.
   * @param {string} field - The field of the control.
   * @returns {*} - The control at the specified index and field.
   */
  getControl(index: number, field: string): any {
    return this.Entries().controls[index].get(field);
  }

  /**
   * Adds a new entry to the form array of entry types.
   * @param {(1 | 2)} type - The type of entry (1 for project, 2 for break).
   */
  addEntry(type: 1 | 2): void {
    let entry = this.newEntryType(type);
    this.Entries().push(entry);
    this.detect.detectChanges();
    if (type === 1) {
      this.overTime.scrollToBottom(this.projectName);
    } else {
      this.overTime.scrollToBottom(this.breakName);
    }
  }

  /**
   * Creates a new form group for an entry type.
   * @param {(1 | 2)} type - The type of entry (1 for project, 2 for break).
   * @returns {UntypedFormGroup} - The form group for the new entry type.
   */
  newEntryType(type: 1 | 2): UntypedFormGroup {
    return this.fb.group({
      id: [''],
      name: ['', [Validators.required, WhiteSpaceValidator.noWhiteSpace, c => FieldLengthValidator.max(c, 50)]],
      type: [type, [Validators.required]],
      is_used: [false],
    });
  }

  /**
   * Deletes an entry from the form array of entry types.
   * @param {*} control - The control representing the entry.
   * @param {number} index - The index of the entry in the form array.
   */
  deleteEntry(control: any, index: number): void {
    if (control.value?.is_used) return;
    if (!control.value?.id) this.Entries().removeAt(index);
    else {
      let ids = this.entryForm.get('entryTypesDelete').value;
      (ids as Array<number>).push(control.value?.id);
      this.entryForm.get('entryTypesDelete').setValue(ids);
      this.Entries().removeAt(index);
    }
  }

  /**
   * Checks the type of an entry control.
   * @param {*} control - The control representing the entry.
   * @returns {*} - The type of the entry control.
   */
  checkType(control: any): any {
    return control.get('type')?.value;
  }

  /**
   * checks the unique validation for the entry types when adding a new one.
   */
  applyType(): void {
    this.overTime.typing(this.Entries(), 'name');
  }

  /**
   * Saves changes to the entry types.
   */
  save(): void {
    if (
      this.entryForm.get('entryTypesDelete').value?.length === 0 &&
      this.entryForm.get('entryTypes').value?.length === 0
    ) {
      this.overTime.notifyChild.showNotification(
        this.overTime.translateChild.instant(this.translationAccess + '.stop')
      );
      return;
    }
    this.overTime.saveChangesDialog().subscribe(res => {
      if (res === true) this.overTime.editBreaks(this.entryForm.value);
    });
  }
}
