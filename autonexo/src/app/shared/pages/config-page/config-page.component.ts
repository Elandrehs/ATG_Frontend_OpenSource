import { Component } from '@angular/core';
import {LanguageSwitcherComponent} from '../../components/language-switcher/language-switcher.component';

@Component({
  selector: 'app-config-page',
  imports: [
    LanguageSwitcherComponent
  ],
  templateUrl: './config-page.component.html',
  styleUrl: './config-page.component.css'
})
export class ConfigPageComponent {

}
