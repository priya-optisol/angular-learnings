import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Documents } from './documents/documents';

export const routes: Routes = [
     { path: 'home', redirectTo: 'home', pathMatch: 'full' }, 

    { path: '', component: Home }, // Standard route
    
    { path: 'document', component: Documents }, // Standard route
];
