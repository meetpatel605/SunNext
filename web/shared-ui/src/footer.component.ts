import { Component } from '@angular/core'

@Component({
  selector: 'sn-footer',
  standalone: true,
  template: `
    <footer class="site-footer">
      <p>SunNext helps homes and businesses switch to cleaner, smarter energy.</p>
      <p>© {{ year }} SunNext</p>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear()
}
