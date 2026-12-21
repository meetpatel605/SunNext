import { Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'
import { FooterComponent, HeaderComponent } from '@sunnext/shared-ui'

@Component({
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
