import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {NgForOf} from '@angular/common';
import {AddButtonComponent} from '../../../../shared/components/buttons/add-button/add-button.component';
import {ClassicButtonComponent} from '../../../../shared/components/buttons/classic-button/classic-button.component';

@Component({
  selector: 'app-inventory-form-modal',
  templateUrl: './inventory-form-modal.component.html',
  styleUrls: ['./inventory-form-modal.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgForOf,
    AddButtonComponent,
    ClassicButtonComponent
  ]
})
export class InventoryFormModalComponent implements OnInit {
  @Output() inventoryCreated = new EventEmitter<any>();
  @Output() closeModal = new EventEmitter<void>();

  form!: FormGroup;

  // Mapa de precios según descripción (versión cara y barata)
  itemPrices: Record<string, number> = {
    'Castrol GTX Full Synthetic': 80,
    'Mobil 1 Extended Performance': 120,
    'Denso VFK20F': 40,
    'NGK BKR9EIX 5689': 55,
    'Fram PH7317': 25,
    'Mobil 1 M1-102': 35,
    'Arcan ALJ3T Aluminum': 280,
    'Harbor Freight Daytona 3T': 200,
    'Milwaukee M18': 450,
    'Ryobi 18V One+': 300,
    'ACDelco 3500 HD 11-19': 180,
    'Brembo P50108N': 240,
    'Ancel AD310': 100,
    'Autel MaxiCOM MK808': 600
  };

  // Opciones predefinidas
  itemOptions: Record<string, string[]> = {
    'Aceite de motor': ['Castrol GTX Full Synthetic', 'Mobil 1 Extended Performance'],
    'Bujías': ['Denso VFK20F', 'NGK BKR9EIX 5689'],
    'Filtro de aceite': ['Fram PH7317', 'Mobil 1 M1-102'],
    'Gato hidráulico': ['Arcan ALJ3T Aluminum', 'Harbor Freight Daytona 3T'],
    'Llave de impacto': ['Milwaukee M18', 'Ryobi 18V One+'],
    'Pastillas de freno': ['ACDelco 3500 HD 11-19', 'Brembo P50108N'],
    'Scanner OBD2': ['Ancel AD310', 'Autel MaxiCOM MK808']
  };

  types: string[] = Object.keys(this.itemOptions);

  itemInputs: {
    type: string;
    desc: string;
    quantity: number;
    descs: string[];
  }[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', Validators.required]
    });
    this.addItemField();
  }

  addItemField(): void {
    this.itemInputs.push({
      type: '',
      desc: '',
      quantity: 1,
      descs: []
    });
  }

  onTypeChange(event: Event, index: number): void {
    const value = (event.target as HTMLSelectElement).value;
    this.itemInputs[index].type = value;
    this.itemInputs[index].descs = this.itemOptions[value] || [];
    this.itemInputs[index].desc = '';
  }

  onDescChange(event: Event, index: number): void {
    const value = (event.target as HTMLSelectElement).value;
    this.itemInputs[index].desc = value;
  }

  onQuantityChange(event: Event, index: number): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.itemInputs[index].quantity = value;

    if (value === 0) {
      this.itemInputs.splice(index, 1);
    }
  }

  submitInventory(): void {
    if (this.form.invalid) return;

    const validItems = this.itemInputs.filter(
      item => item.type && item.desc && item.quantity > 0
    );

    if (validItems.length === 0) return;

    const itemsWithPrices = validItems.map(item => ({
      name: item.type,
      description: item.desc,
      quantity: item.quantity,
      price: (this.itemPrices[item.desc] || 0) * item.quantity
    }));

    const totalPrice = itemsWithPrices.reduce((sum, item) => sum + item.price, 0);

    this.inventoryCreated.emit({
      title: this.form.value.title,
      items: itemsWithPrices,
      total: totalPrice
    });
  }

  cancel(): void {
    this.closeModal.emit();
  }
}
