import { Component, ViewChild, ElementRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IHeaderAngularComp } from 'ag-grid-angular';
import { availableRoutes } from 'src/app/core/constants/routes';
import { WorkInstructionsService } from '../../work-instructions.service';
import { WindowService } from 'src/app/shared/services/window.service';
import { ShowExcelServerErrorDialogComponent } from 'src/app/shared/components/show-excel-server-error-dialog/show-excel-server-error-dialog.component';
import { DialogService } from 'src/app/shared/services/dialog.service';
import { CellService } from '../services/cell.service';
import { ImportInstructionListConfirmationDialog } from '../../../shared/dialogs/import-instruction-list-confirmation/import-instruction-list-confirmation.dialog';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { permissions } from 'src/app/core/constants/permissions';
/**
 * Angular component representing the header for work instructions in the Employee work management module.
 * @usageNotes This component is used to display the header cell in the ag-Grid for work instructions.
 * It includes functionalities such as exporting and importing templates.
 */
@Component({
  selector: 'm4-work-day-header',
  template: `
    <div class="header-cell" *ngIf="this.params.displayName">
      {{ this.params.displayName }}
    </div>

    <div class="header-excel" *ngIf="isSupervisor">
      <button mat-icon-button [matMenuTriggerFor]="menu">
        <mat-icon svgIcon="more_icon"></mat-icon>
      </button>
      <mat-menu #menu="matMenu" class="menu-instruction">
        <button mat-menu-item (click)="exportTemplate()">
          <mat-icon svgIcon="export_excel"></mat-icon>
          <span>{{ accessTranslation + '.export-template' | translate }}</span>
        </button>
        <button mat-menu-item (click)="resetInput()">
          <mat-icon svgIcon="import_excel"></mat-icon>
          <span>{{ accessTranslation + '.import-template' | translate }}</span>
        </button>

        <input
          #takeInput
          accept=".xlsx"
          type="file"
          id="export-template"
          class="d-none"
          (input)="importTemplate($event)" />
      </mat-menu>
    </div>
  `,
  styles: [
    `
      .d-none {
        display: none;
      }
      .template {
        letter-spacing: 0;
      }
      .date-header {
        display: flex;
        align-items: center;
        justify-content: center;
        column-gap: 0.4em;
        .arr-icon {
          scale: 2.2;
        }
      }
      ::ng-deep {
        .menu-instruction.mat-menu-panel {
          max-width: unset !important;
        }
      }
    `,
  ],
})
export class WorkInstructionHeader implements IHeaderAngularComp {
  @ViewChild('takeInput', { static: false }) InputVar: ElementRef;
  public params;
  isSupervisor: boolean;
  public accessTranslation = availableRoutes.employeeTimeManagement + '.' + availableRoutes.workInstructions;
  constructor(
    public translate: TranslateService,
    public workInstructionService: WorkInstructionsService,
    private dialog: DialogService,
    private cellService: CellService,
    private authService: AuthenticationService
  ) {}

  agInit(params): void {
    this.params = params;
    this.isSupervisor = this.authService.checkPermission(permissions.m4_confirm_month_report);
  }

  refresh(params) {
    return true;
  }

  /**
   * Exports the work instruction template.
   */
  exportTemplate() {
    this.workInstructionService.exportWorkTemplate().subscribe((res: any) => {
      const fileName = this.translate.instant(this.accessTranslation + '.instruction-template');
      WindowService.exportExcelFile(res, fileName);
    });
  }

  /**
   * Imports the work instruction template from a file input event.
   * @param event - The input event containing the file.
   */
  importTemplate(event: Event) {
    const templateFile = (event.target as HTMLInputElement).files[0];
    const formData: FormData = new FormData();
    formData.append('file', templateFile, templateFile.name);
    const _self = this;
    this.workInstructionService.importWorkTemplate(formData).subscribe({
      next: works => {
        if (works && works.todayReport) {
          const starts_at = works.todayReport.workInstruction.starts_at;
          const ends_at = works.todayReport.workInstruction.ends_at;
          this.workInstructionService.workInstructionUpdater$.next({ starts_at, ends_at });
        }
        this.cellService.refreshRows.next(true);
      },
      error: err => {
        const excelErrors = err.error[0];
        if (err.status === 422) {
          let works = err.error?.todayReport?.workInstruction;
          if (works) {
            _self.workInstructionService.workInstructionUpdater$.next({
              starts_at: works.starts_at,
              ends_at: works.ends_at,
            });
          }
          /**
           * When getting import errors it will showed as a dialog erros here.
           */
          _self.cellService.refreshRows.next(true);
          _self.dialog.openDialog(ShowExcelServerErrorDialogComponent, {
            width: excelErrors ? '600px' : '400px',
            height: excelErrors ? '500px' : '250px',
            panelClass: 'custom-dialog-container',
            data: { excelErrors, message: err.error.message },
          });
        }
      },
    });
  }

  /**
   * Resets the input element for importing templates and triggers a click event to browse a Work instrcutions template to upload.
   */
  resetInput() {
    this.InputVar.nativeElement.value = '';
    if (
      !this.params?.currentQuery.filter ||
      (!this.params?.currentQuery.filter?.employee_name && !this.params?.currentQuery.filter?.department_id)
    ) {
      this.dialog
        .openDialog(ImportInstructionListConfirmationDialog, {
          width: '400px',
          height: '210px',
          data: {
            accessTranslation: this.accessTranslation,
          },
        })
        .subscribe(res => {
          if (res) {
            this.InputVar.nativeElement.click();
          }
        });
    } else {
      this.InputVar.nativeElement.click();
    }
  }
}
