import { Routes } from '@angular/router';
import {AuthenticationPageComponent} from './features/authentication/pages/authentication-page/authentication-page.component';

const LoginComponent =()=>import("./features/authentication/components/login/login.component").then(m=>m.LoginComponent);
const RegisterComponent =()=>import("./features/authentication/components/register/register.component").then(m=>m.RegisterComponent);
const ForgotPasswordComponent =()=>import('./features/authentication/components/forgot-password/forgot-password.component').then(m=>m.ForgotPasswordComponent);
const PageNotFoundComponent=()=>import('./shared/pages/page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent);
const TermsConditionsComponent =()=>import('./shared/pages/terms-conditions/terms-conditions.component').then(m=>m.TermsConditionsComponent);
const MechanicPageComponent =()=>import('./features/mechanic/pages/mechanic-page/mechanic-page.component').then(m=>m.MechanicPageComponent);

const DriverPageComponent=()=>import('./features/driver/pages/driver-page/driver-page.component').then(m=>m.DriverPageComponent);
const VehiclePageComponent =()=>import('./features/vehicles/pages/vehicle-page/vehicle-page.component').then(m=>m.VehiclePageComponent);
const VehicleDetailPageComponent =()=>import('./features/vehicles/pages/vehicle-detail-page/vehicle-detail-page.component').then(m=>m.VehicleDetailPageComponent);
const RequestPageComponent =()=>import('./features/requests/pages/request-page/request-page.component').then(m=>m.RequestPageComponent);
const RequestDetailPageComponent =()=>import('./features/requests/pages/request-detail-page/request-detail-page.component').then(m=>m.RequestDetailPageComponent);
const UserProfileComponent =()=>import('./shared/components/user-profile/user-profile.component').then(m=>m.UserProfileComponent);
const InventoryPageComponent =()=>import('./features/inventories/pages/inventory-page/inventory-page.component').then(m=>m.InventoryPageComponent);
const InventoryDetailPageComponent =()=>import('./features/inventories/pages/inventory-detail-page/inventory-detail-page.component').then(m=>m.InventoryDetailPageComponent);
const MaintenanceDetailPageComponent =()=>import('./features/maintenances/pages/maintenance-detail-page/maintenance-detail-page.component').then(m=>m.MaintenanceDetailPageComponent);
const HistoryPageComponent =()=>import('./features/vehicles/pages/history-page/history-page.component').then(m=>m.HistoryPageComponent);
const ConfigPageComponent =()=>import('./shared/pages/config-page/config-page.component').then(m=>m.ConfigPageComponent);

export const routes: Routes = [
  { path: 'authentication',component:AuthenticationPageComponent,
    children: [
      { path: 'login', loadComponent: LoginComponent },
      { path: 'register', loadComponent: RegisterComponent },
      { path: 'forgot-password', loadComponent: ForgotPasswordComponent },
    ]},
  {path:'', redirectTo:'/authentication',pathMatch:'full'},
  {path:'terms-and-conditions',loadComponent:TermsConditionsComponent},
  {path:'LOGEADO',loadComponent:TermsConditionsComponent},
  {path:'mechanic-page',loadComponent:MechanicPageComponent,
    children:[
      {path:'vehicle-page',loadComponent:VehiclePageComponent},
      {path:'vehicle-detail-page',loadComponent:VehicleDetailPageComponent},
      {path: 'request-page',loadComponent:RequestPageComponent},
      {path: 'request-detail-page',loadComponent:RequestDetailPageComponent},
      {path: 'profile',loadComponent:UserProfileComponent},
      {path: 'inventory-page',loadComponent:InventoryPageComponent},
      {path:'inventory-detail-page',loadComponent:InventoryDetailPageComponent},
      {path: 'maintenance-detail-page',loadComponent:MaintenanceDetailPageComponent},
      {path:'history-page',loadComponent:HistoryPageComponent},
      {path: 'config-page',loadComponent:ConfigPageComponent}
    ]},
  {path:'driver-page',loadComponent:DriverPageComponent,
    children:[
      {path:'vehicle-page',loadComponent:VehiclePageComponent},
      {path:'vehicle-detail-page',loadComponent:VehicleDetailPageComponent},
      {path: 'request-page',loadComponent:RequestPageComponent},
      {path: 'request-detail-page',loadComponent:RequestDetailPageComponent},
      {path: 'profile',loadComponent:UserProfileComponent},
      {path:'history-page',loadComponent:HistoryPageComponent},
      {path: 'config-page',loadComponent:ConfigPageComponent}
    ]},
  {path:'**',loadComponent:PageNotFoundComponent},
];
