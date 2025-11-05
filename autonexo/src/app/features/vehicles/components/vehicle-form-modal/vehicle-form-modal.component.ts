import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ClassicButtonComponent} from '../../../../shared/components/buttons/classic-button/classic-button.component';
import {NgForOf} from '@angular/common';

@Component({
  selector: 'app-vehicle-form-modal',
  templateUrl: './vehicle-form-modal.component.html',
  styleUrls: ['./vehicle-form-modal.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ClassicButtonComponent,
    NgForOf,
    /* tus imports: ReactiveFormsModule, NgForOf, ClassicButtonComponent, etc. */]
})
export class VehicleFormModalComponent implements OnInit {
  @Output() formSubmitted = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<void>();

  form!: FormGroup;
  makes: string[] = [];
  models: string[] = [];
  years: number[] = [];

  selectedMake = '';
  selectedModel = '';

  vehicleOptions: Record<string, Record<string, number[]>> = {
    subaru: { impreza: [2015, 2018], outblack: [2017], forester: [2012] },
    honda: { crv: [2015, 2016], fit: [2011, 2018], civic: [2011, 2018] },
    nissan: { sentra: [2014, 2018], frontier: [2015, 2017], versa: [2014, 2017] },
    hyundai: { tucson: [2014, 2018], accent: [2014, 2018], elantra: [2012, 2016] },
    toyota: { corolla: [2014, 2018], hilux: [2017], prado: [2015], yaris: [2014, 2018] }
  };

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      make: ['', Validators.required],
      model: ['', Validators.required],
      year: ['', Validators.required],
      plate: ['', Validators.required]
    });
    this.makes = Object.keys(this.vehicleOptions);
  }

  onMakeChange(event: Event): void {
    this.selectedMake = (event.target as HTMLSelectElement).value;
    this.models = Object.keys(this.vehicleOptions[this.selectedMake]);
    this.form.get('model')?.setValue('');
    this.form.get('year')?.setValue('');
    this.years = [];
  }

  onModelChange(event: Event): void {
    this.selectedModel = (event.target as HTMLSelectElement).value;
    this.years = this.vehicleOptions[this.selectedMake][this.selectedModel];
    this.form.get('year')?.setValue('');
  }

  submitForm(event: Event): void {
    event.preventDefault();
    if (this.form.valid) {
      this.formSubmitted.emit(this.form.value);
    }
  }


  close() {
    this.modalClosed.emit();
  }
}
