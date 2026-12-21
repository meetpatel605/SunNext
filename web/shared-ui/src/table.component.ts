import { Component, Input } from '@angular/core'

@Component({
  selector: 'sn-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        @if (caption) {
          <caption>{{ caption }}</caption>
        }
        <thead>
          <tr>@for (column of columns; track column) { <th scope="col">{{ column }}</th> }</tr>
        </thead>
        <tbody>
          @for (row of rows; track $index) {
            <tr>@for (column of columns; track column) { <td>{{ row[column] }}</td> }</tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TableComponent {
  @Input() columns: string[] = []
  @Input() rows: Array<Record<string, string>> = []
  @Input() caption = ''
}
