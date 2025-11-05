import { Component, OnInit } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { Inventory } from '../../models/inventory.entity';
import { GobackButtonComponent } from '../../../../shared/components/buttons/goback-button/goback-button.component';
import { ItemListComponent } from '../../components/item-list/item-list.component';
import { CommonModule } from '@angular/common';
import { ItemService } from '../../services/item.service';
import { Item } from '../../models/item.entity';

@Component({
  selector: 'app-inventory-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    GobackButtonComponent,
    ItemListComponent
  ],
  templateUrl: './inventory-detail-page.component.html',
  styleUrls: ['./inventory-detail-page.component.css']
})
export class InventoryDetailPageComponent implements OnInit {
  inventory!: Inventory;
  items: Item[] = [];

  constructor(
    private inventoryService: InventoryService,
    private itemService: ItemService // ✅ Ahora está inyectado correctamente
  ) {}

  ngOnInit(): void {
    const id = localStorage.getItem('selectedInventoryId');
    if (id) {
      const inventoryId = +id;

      // ✅ Obtener el inventario
      this.inventoryService.getById(inventoryId).subscribe({
        next: (data) => this.inventory = data,
        error: () => console.error('❌ Error al obtener inventario')
      });

      // ✅ Obtener los items del inventario
      this.itemService.getByInventoryId(inventoryId).subscribe({
        next: (items) => this.items = items,
        error: () => console.error('❌ Error al obtener items del inventarioA')
      });
    }
  }
}
