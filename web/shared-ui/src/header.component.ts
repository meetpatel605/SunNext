import { Component } from '@angular/core'
import { RouterLink, RouterLinkActive } from '@angular/router'

@Component({
  selector: 'sn-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/" aria-label="SunNext home">
        <span class="brand-mark" aria-hidden="true">S</span>
        SunNext
      </a>
      <nav aria-label="Main navigation">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        @for (service of services; track service.slug) {
          <a [routerLink]="['/', service.slug]" routerLinkActive="active">{{ service.title }}</a>
        }
        <a routerLink="/rebates" routerLinkActive="active">Rebates</a>
        <a routerLink="/check-eligibility" routerLinkActive="active">Check eligibility</a>
      </nav>
    </header>
  `,
})
export class HeaderComponent {
  protected readonly services = [
    { slug: 'solar-panels', title: 'Solar Panels' },
    { slug: 'solar-batteries', title: 'Solar Batteries' },
    { slug: 'smart-air-conditioning', title: 'Smart Air-Conditioning' },
    { slug: 'hot-water', title: 'Hot Water' },
    { slug: 'led', title: 'LED' },
  ]
}
