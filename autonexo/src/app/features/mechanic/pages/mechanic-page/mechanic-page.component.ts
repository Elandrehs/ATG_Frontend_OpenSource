import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {SideBarComponent} from '../../../../shared/components/side-bar/side-bar.component';
import {MechanicService} from '../../services/mechanic.service';
import {Mechanic} from '../../models/mechanic.entity';
import {filter} from 'rxjs';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-mechanic-page',
  imports: [

    SideBarComponent,
    RouterOutlet,
    NgIf
  ],
  templateUrl: './mechanic-page.component.html',
  styleUrl: './mechanic-page.component.css',
  encapsulation: ViewEncapsulation.None
})
export class MechanicPageComponent implements OnInit {
  mechanic?: Mechanic;
  isMainPage: boolean = false;
  constructor(private mechanicService:MechanicService, private router: Router) {}

  ngOnInit(){
    this.isMainPage = this.router.url === '/mechanic-page';

    // Suscribirse a los eventos de navegación
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.isMainPage = event.urlAfterRedirects === '/mechanic-page';
      });
  }
  mechanicOptions = [
    { class: 'profile-button', link: '/mechanic-page/profile', src: '/img/profile-icon.png' },
    { class: 'home-button', link: '/mechanic-page/vehicle-page', src: '/img/home-icon.png' },
    { class: 'requests-button', link: '/mechanic-page/request-page', src: '/img/request-icon.png' },
    { class: 'inventory-button', link: '/mechanic-page/inventory-page', src: '/img/inventory-icon.png' },
    { class: 'config-button', link: '/mechanic-page/config-page', src: '/img/config-icon.png' }
  ];
}
