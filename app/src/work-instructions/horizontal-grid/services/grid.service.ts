import { Injectable } from '@angular/core';
import { GridApi } from 'ag-grid-community';
import { BehaviorSubject } from 'rxjs';
/**
 * Implemented only to set the edit mode in Work instrcutions list
 */
@Injectable({ providedIn: 'root' })
export class GridService {
  gridApi: GridApi<any>;
  editMode = new BehaviorSubject<boolean>(false);

  constructor() {}

  setEditMode(status: boolean) {
    this.editMode.next(status);
  }
}
