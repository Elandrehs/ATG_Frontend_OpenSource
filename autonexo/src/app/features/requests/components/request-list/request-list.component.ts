import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgIf, NgForOf } from '@angular/common';
import { MatCard, MatCardActions, MatCardContent } from '@angular/material/card';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [NgIf, NgForOf, MatCard, MatCardContent, MatCardActions, ClassicButtonComponent],
  templateUrl: './request-list.component.html',
  styleUrls: ['./request-list.component.css']
})
export class RequestListComponent {
  @Input() requests: {
    id: number;
    vehicle: string;
    mechanic: string;
    type: 'assignment' | 'maintenance';
  }[] = [];

  @Input() emptyMessage = 'No hay solicitudes disponibles';
  @Output() view = new EventEmitter<number>();

  viewRequest(id: number) {
    this.view.emit(id);
  }
}
