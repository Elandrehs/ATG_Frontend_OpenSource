import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';
import { AddButtonComponent } from '../../../../shared/components/buttons/add-button/add-button.component';
import { RequestType } from '../../models/vehicle-request.entity';

@Component({
  selector: 'app-request-form-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ClassicButtonComponent,
    AddButtonComponent
  ],
  templateUrl: './request-form-modal.component.html',
  styleUrls: ['./request-form-modal.component.css']
})
export class RequestFormModalComponent implements OnInit {
  @Input() type: RequestType = 'assignment';
  @Input() mechanics: { id: number; username: string }[] = [];
  @Input() inventories: { id: number; name: string }[] = [];
  @Input() budget: number = 0;

  @Output() requestSubmitted = new EventEmitter<Partial<any>>();
  @Output() modalClosed = new EventEmitter<void>();
  @Output() inventorySelectionChanged = new EventEmitter<number[]>();

  form!: FormGroup;

  inventoryInputs: {
    id: number | '';
  }[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    if (this.type === 'maintenance') {
      this.addInventoryField(); // uno por defecto
    }
  }

  initForm(): void {
    if (this.type === 'assignment') {
      this.form = this.fb.group({
        mechanicId: ['', Validators.required],
        description: ['']
      });
    } else if (this.type === 'maintenance') {
      this.form = this.fb.group({
        title: ['', Validators.required],
        description: ['', Validators.required],
        budget: [0, [Validators.min(0)]] // lo calcularemos después
      });
    }
  }

  addInventoryField(): void {
    this.inventoryInputs.push({ id: '' });

    const selectedIds = this.inventoryInputs
      .filter(inv => inv.id !== '')
      .map(inv => inv.id as number);

    this.inventorySelectionChanged.emit(selectedIds);
  }

  onInventoryChange(event: Event, index: number): void {
    const value = +(event.target as HTMLSelectElement).value;
    this.inventoryInputs[index].id = value;

    const selectedIds = this.inventoryInputs
      .filter(inv => inv.id !== '')
      .map(inv => inv.id as number);

    this.inventorySelectionChanged.emit(selectedIds);
  }


  submit(): void {
    if (this.form.invalid) return;

    const driverId = +(localStorage.getItem('driverId') || '0');
    const mechanicId = +(localStorage.getItem('mechanicId') || '0');
    const vehicleId = +(localStorage.getItem('selectedVehicleId') || '0');

    const formData = this.form.value;
    const selectedInventoryIds = this.inventoryInputs
      .filter(inv => inv.id !== '')
      .map(inv => inv.id);

    const payload = {
      type: this.type,
      title: formData.title || '',
      description: formData.description || '',
      budget: 0, // este lo actualizaremos en el page
      driverId,
      mechanicId: this.type === 'assignment' ? +formData.mechanicId : mechanicId,
      vehicleId,
      inventoryIds: selectedInventoryIds,
      accepted: false
    };

    this.requestSubmitted.emit(payload);
  }

  close(): void {
    this.modalClosed.emit();
  }
}
