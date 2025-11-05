import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Inventory} from '../../models/inventory.entity';
import {NgForOf} from '@angular/common';
import {MatCard, MatCardActions, MatCardContent} from '@angular/material/card';
import {ClassicButtonComponent} from '../../../../shared/components/buttons/classic-button/classic-button.component';
import {Router} from '@angular/router';

@Component({
  selector: 'app-inventory-list',
  templateUrl: './inventory-list.component.html',
  styleUrls: ['./inventory-list.component.css'],
  standalone: true,
  imports: [
    NgForOf,
    MatCard,
    MatCardContent,
    MatCardActions,
    ClassicButtonComponent
  ]
})
export class InventoryListComponent {
  @Input() inventories: Array<Inventory & { itemCount: number }> = [];

  @Output() inventorySelected = new EventEmitter<number>();

  constructor(private router: Router) {}

  onView(id: number): void {
    // Guarda el ID en localStorage para poder accederlo desde la detail page
    localStorage.setItem('selectedInventoryId', id.toString());
    this.router.navigate(['/mechanic-page/inventory-detail-page']);
  }
}
