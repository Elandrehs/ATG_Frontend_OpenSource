import { Component, Input } from '@angular/core';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';
import { NgForOf } from '@angular/common';
import { Maintenance } from '../../models/maintenance.entity';
import {Router} from '@angular/router';

@Component({
  selector: 'app-maintenance-list',
  standalone: true,
  imports: [
    ClassicButtonComponent,
    NgForOf
  ],
  templateUrl: './maintenance-list.component.html',
  styleUrl: './maintenance-list.component.css'
})
export class MaintenanceListComponent {
  @Input() maintenances: Maintenance[] = [];

  constructor(private router: Router) {}

  onViewMaintenance(id: number): void {
    localStorage.setItem('selectedMaintenanceId', id.toString());
    this.router.navigate(['/mechanic-page/maintenance-detail-page']);
  }

}
