import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { ItemService } from '../../services/item.service';
import { Inventory } from '../../models/inventory.entity';
import { Item } from '../../models/item.entity';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import {ClassicButtonComponent} from '../../../../shared/components/buttons/classic-button/classic-button.component';
import {InventoryListComponent} from '../../components/inventory-list/inventory-list.component';
import {InventoryFormModalComponent} from '../../components/inventory-form-modal/inventory-form-modal.component';
import {NgIf} from '@angular/common';
type InventoryWithItemCount = Inventory & { itemCount: number };

@Component({
  selector: 'app-inventory-page',
  templateUrl: './inventory-page.component.html',
  styleUrls: ['./inventory-page.component.css'],
  imports: [
    ClassicButtonComponent,
    InventoryListComponent,
    InventoryFormModalComponent,
    NgIf
  ],
  encapsulation: ViewEncapsulation.None
})


export class InventoryPageComponent implements OnInit {

  inventories: InventoryWithItemCount[] = [];

  showModal = false;
  mechanicId: number = 0;

  constructor(
    private inventoryService: InventoryService,
    private itemService: ItemService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const mechanicIdFromStorage = localStorage.getItem('mechanicId');
    this.mechanicId = mechanicIdFromStorage ? Number(mechanicIdFromStorage) : 0;

    if (this.mechanicId) {
      this.loadInventories();
    } else {
      this.snackBar.open('No se encontró el ID del mecánico', '', { duration: 2000 });
    }
  }

  loadInventories(): void {
    this.inventoryService.getByMechanicId(this.mechanicId).subscribe({
      next: (data) => {
        const inventoryWithItems$ = data.map(async inv => {
          const items = await firstValueFrom(this.itemService.getByInventoryId(inv.id));
          return { ...inv, itemCount: items.length };
        });

        Promise.all(inventoryWithItems$).then((fullInventories) => {
          this.inventories = fullInventories;
        });
      },
      error: () => {
        this.snackBar.open('Error al cargar inventarios del mecánico', '', { duration: 2000 });
      }
    });
  }


  handleInventoryCreated(data: { title: string; items: any[]; total: number }) {
    const newInventory = new Inventory({
      name: data.title,
      mechanicId: this.mechanicId
    });

    this.inventoryService.create(newInventory).subscribe({
      next: async (createdInventory) => {
        const inventoryId = createdInventory.id;

        const createdItems = await Promise.all(
          data.items.map(item =>
            firstValueFrom(this.itemService.createItem(new Item({
              name: item.name,
              description: item.description,
              quantity: item.quantity,
              price: item.price,
              inventoryId
            })))
          )
        );

        this.snackBar.open('Inventario creado correctamente', '', { duration: 2000 });
        this.showModal = false;
        this.loadInventories();
      },
      error: () => {
        this.snackBar.open('Error al crear inventario', '', { duration: 2000 });
      }
    });
  }

  openModal(): void {
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  handleInventorySelected(id: number): void {
    localStorage.setItem('selectedInventoryId', id.toString());
    // Aquí puedes redirigir o mostrar detalles si lo necesitas
  }
}
