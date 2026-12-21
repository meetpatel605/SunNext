import { Routes } from '@angular/router'
import { PublicPageComponent } from './public-page.component'

export const routes: Routes = [
  { path: '', component: PublicPageComponent, data: { slug: 'home' } },
  { path: ':slug', component: PublicPageComponent },
  { path: '**', redirectTo: '' },
]
