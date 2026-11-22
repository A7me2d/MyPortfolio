import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () => import('./home/home.component').then(module => module.HomeComponent)
  },
  {
    path: 'projects',
    loadComponent: () => import('./myprojects/myprojects.component').then(module => module.MyprojectsComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./about/about.component').then(module => module.AboutComponent)
  },
  {
    path: 'services',
    loadComponent: () => import('./services/services.component').then(module => module.ServicesComponent)
  },
  {
    path: 'resume',
    loadComponent: () => import('./see-resume/see-resume.component').then(module => module.SeeResumeComponent)
  },
  { path: '**', redirectTo: 'home' }
];
