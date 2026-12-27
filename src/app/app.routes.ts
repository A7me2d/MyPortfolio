import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    title: 'titles.home',
    loadComponent: () => import('./home/home.component').then(module => module.HomeComponent)
  },
  {
    path: 'projects',
    title: 'titles.projects',
    loadComponent: () => import('./myprojects/myprojects.component').then(module => module.MyprojectsComponent)
  },
  {
    path: 'about',
    title: 'titles.about',
    loadComponent: () => import('./about/about.component').then(module => module.AboutComponent)
  },
  {
    path: 'services',
    title: 'titles.services',
    loadComponent: () => import('./services/services.component').then(module => module.ServicesComponent)
  },
  {
    path: 'resume',
    title: 'titles.resume',
    loadComponent: () => import('./see-resume/see-resume.component').then(module => module.SeeResumeComponent)
  },
  { path: '**', redirectTo: 'home' }
];
