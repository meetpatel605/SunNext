import { Routes } from '@angular/router'
import { EligibilityComponent } from './eligibility.component'
import { PublicPageComponent } from './public-page.component'

export const routes: Routes = [
  { path: '', component: PublicPageComponent, data: { slug: 'home' } },
  { path: 'rebate-eligibility', redirectTo: 'rebates', pathMatch: 'full' },
  { path: 'check-eligibility', component: EligibilityComponent },
  { path: 'rebates', component: PublicPageComponent, data: { slug: 'rebates' } },
  { path: ':slug', component: PublicPageComponent },
  { path: '**', redirectTo: '' },
]
