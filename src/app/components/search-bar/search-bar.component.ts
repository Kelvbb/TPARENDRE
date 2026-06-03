import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="search-bar">
      <label for="search">Rechercher par nom</label>
      <input
        id="search"
        type="search"
        placeholder="Ex : Rick, Morty…"
        [(ngModel)]="term"
        (ngModelChange)="onSearch($event)"
      />
    </div>
  `,
  styles: `
    .search-bar {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      flex: 1;
      min-width: 200px;
    }
    label {
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    input {
      padding: 0.65rem 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--text);
      font-size: 1rem;
    }
    input:focus {
      outline: 2px solid var(--accent);
      border-color: transparent;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBarComponent {
  readonly search = output<string>();
  term = '';

  onSearch(value: string): void {
    this.search.emit(value);
  }
}
