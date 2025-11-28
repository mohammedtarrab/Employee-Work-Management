export interface EntryType {
  model_object: any;
  id: number;
  name: string;
  type: number;
  color?: string;
  entry_type_id?: number;
  model?: string;
  model_id?: string;
  model_type?: string;
  starts_at: number;
  ends_at: number;
  project_type: number;
  canEditEntry: boolean;
}

export interface EntryTypeEdit {
  entryTypesDelete: Array<number>;
  entryTypes: EntryType[];
}
