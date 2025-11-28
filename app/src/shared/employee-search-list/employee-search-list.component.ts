import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { pagination } from 'src/app/core/constants/pagination';
import { ApiEndpointsService } from 'src/app/core/services/api-endpoints.service';
import { ApiHttpService } from 'src/app/core/services/api-http.service';
/**
 * Seach field for employees in M4.
 */
@Component({
  selector: 'm4-employee-search-list',
  templateUrl: './employee-search-list.component.html',
  styleUrls: ['./employee-search-list.component.scss'],
})
export class EmployeeSearchListComponent implements OnInit, OnChanges {
  @Input('fControl') fControl: AbstractControl;
  @Input('allUsers') allUsers = false;
  @Input('accessTranslation') accessTranslation;
  @Input('v') v;
  @Input('name') name: string;
  @Input('required') required: boolean = false;
  @Input('skipReset') skipReset: boolean = false;
  @Output('clearData') clearData = new EventEmitter<boolean>();

  apiEndpoint: string = 'employee';
  filterOn: string = 'employee_name';
  myControl = this.fb.control(null, []);
  page = 1;
  filteredList = [];
  res = [];
  isScrolling = false;
  isLoading = false;
  input$ = new Subject<string>();

  constructor(
    private apiEndpointsService: ApiEndpointsService,
    private apiHttpService: ApiHttpService,
    private fb: FormBuilder
  ) {}

  /**
   * Fetches a list of items based on the provided query.
   * @param {string} query - The search query.
   * @returns {Observable<any>} - An observable containing the fetched list of items.
   */
  getList(query) {
    const url = this.apiEndpointsService.createUrlWithQueryParameters(this.apiEndpoint, qs => {
      qs.push(`filter[${this.filterOn}]`, `${query}`);
      qs.push(`page`, `${this.page}`);
      if (this.allUsers) qs.push(`all`, true);
    });
    return this.apiHttpService.get(url, {
      headers: { skip: 'true' },
    });
  }

  /**
   * Sets the value of the form control based on the selected option.
   * @param {any} data - The selected option data.
   * @returns {void}
   */
  optionSelected(data) {
    this.fControl.setValue(data.option.value);
  }

  ngOnInit(): void {
    // Subscribe to changes in the input$ observable.
    this.input$
      .pipe(
        debounceTime(600),
        distinctUntilChanged(),
        switchMap(query => {
          // Set loading state and reset page to 1 for new queries.
          this.isLoading = true;
          this.page = 1;

          // Call the getList function with the provided query.
          return this.getList(query).pipe(
            catchError(err => {
              return of([]); // Handle errors by emitting an empty array.
            })
          );
        })
      )
      .subscribe({
        next: list => {
          // Update filteredList, res, and loading state based on the received list data.
          this.filteredList = list.data?.employee || [];
          this.res = list.data?.employee;
          this.isLoading = false;

          // Mark the control as touched and handle not_found scenario.
          this.myControl.markAsTouched();
          if (this.filteredList.length === 0) {
            this.myControl.setErrors({ not_found: true });
            this.clearData.next(true);
          }
        },
        error: error => {
          // Handle errors by clearing the filteredList and updating loading state.
          this.filteredList = [];
          this.isLoading = false;
        },
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    // Check if the 'required' property has changed to true.
    if (changes['required']?.currentValue === true) {
      // Add the 'required' validator to the form control.
      this.myControl.addValidators([Validators.required]);
      this.myControl.updateValueAndValidity();
    }
    // Check if the 'v' property has changed.
    if (changes['v']?.currentValue) {
      // Set the value of the form control to the new 'v' value.
      this.myControl.setValue(changes['v']?.currentValue);
    }
  }

  displayCustomer(item): string {
    return item ? item?.nameFamilyKanji + ' ' + item?.nameKanji : '';
  }

  initApi() {
    // Initialize filteredList, set up API URL with query parameters.
    this.filteredList = [];
    const url = this.apiEndpointsService.createUrlWithQueryParameters(this.apiEndpoint, qs => {
      // Add filter and page parameters based on the current state of myControl and other settings.
      qs.push(
        `filter[${this.filterOn}]`,
        `${
          typeof this.myControl.value == 'object'
            ? this.myControl.value.nameFamilyKanji + ' ' + this.myControl.value.nameKanji
            : this.myControl.value
        }`
      );
      qs.push('page', this.page);
      if (this.allUsers) qs.push(`all`, true);
    });

    // Set loading state and make an API request.
    this.isLoading = true;
    this.apiHttpService
      .get(url, {
        headers: { skip: 'true' },
      })
      .subscribe({
        next: res => {
          // Update filteredList and res based on the received data.
          this.filteredList = res.data?.employee;
          this.res = res.data?.employee;
          this.isLoading = false;
        },
        error: error => {
          // Handle errors by clearing the lists and updating loading state.
          this.filteredList = [];
          this.res = [];
          this.isLoading = false;
        },
      });
  }

  /**
   * Handles the scroll event and loads more data for pagination.
   * @param {Event} e - The scroll event.
   */
  onScroll(e) {
    if (this.res.length < pagination.limit) return;
    if (!this.isScrolling) {
      this.isScrolling = true;
      this.page++;
      const url = this.apiEndpointsService.createUrl(
        `${this.apiEndpoint}?filter[${this.filterOn}]=${this.myControl.value ? this.myControl.value : ''}&page=${
          this.page
        }`
      );
      this.apiHttpService
        .get(url, {
          headers: { skip: 'true' },
        })
        .subscribe({
          next: res => {
            this.filteredList = [...this.filteredList, ...res.data.employee];
            this.res = res.data.employee;
            this.isScrolling = false;
          },
          error: error => {
            this.isScrolling = false;
          },
        });
    }
  }

  /**
   * Handles the input event, updates the input$ Subject, and optionally resets fControl.
   * @param {Event} event - The input event.
   */
  inputControl(event) {
    this.input$.next(event.target.value);
    // Optionally resets the value of fControl.
    if (!this.skipReset) this.fControl.reset('', { emitEvent: false });
  }
}
