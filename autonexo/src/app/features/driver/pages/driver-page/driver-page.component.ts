import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {NavigationEnd, RouterOutlet} from "@angular/router";
import {SideBarComponent} from "../../../../shared/components/side-bar/side-bar.component";
import {Driver} from '../../models/driver.entity';
import {DriverService} from '../../services/driver.service';
import { Router } from '@angular/router';
import {filter} from 'rxjs';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-driver-page',
  imports: [
    RouterOutlet,
    SideBarComponent,
    NgIf
  ],
  templateUrl: './driver-page.component.html',
  styleUrl: './driver-page.component.css',
  encapsulation: ViewEncapsulation.None
})
export class DriverPageComponent implements OnInit {
  driver?: Driver;
  isMainPage: boolean = false;

  constructor(private driverService:DriverService, private router: Router) {}

  ngOnInit(){
    this.isMainPage = this.router.url === '/driver-page';

    // Suscribirse a los eventos de navegación
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.isMainPage = event.urlAfterRedirects === '/driver-page';
      });
  }
  driverOptions = [
    { class: 'profile-button', link: '/driver-page/profile', src: '/img/profile-icon.png' },
    { class: 'home-button', link: '/driver-page/vehicle-page', src: '/img/home-icon.png' },
    { class: 'requests-button', link: '/driver-page/request-page', src: '/img/request-icon.png' },
    { class: 'config-button', link: '/driver-page/config-page', src: '/img/config-icon.png' }
  ];
}
