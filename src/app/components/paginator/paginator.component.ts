import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-paginator',
  standalone: true,
  template: `
    <nav class="paginator" aria-label="Pagination">
      <button
        type="button"
        class="btn btn-secondary"
        [disabled]="currentPage() <= 1"
        (click)="prev.emit()"
      >
        ← Précédent
      </button>
      <span>Page {{ currentPage() }} / {{ totalPages() }}</span>
      <button
        type="button"
        class="btn btn-secondary"
        [disabled]="currentPage() >= totalPages()"
        (click)="next.emit()"
      >
        Suivant →
      </button>
    </nav>
  `,
  styles: `
    .paginator {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.25rem;
      margin-top: 2.5rem;
      flex-wrap: wrap;
      padding: 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
    }
    .paginator span {
      color: var(--text);
      font-weight: 600;
      font-size: 0.95rem;
      padding: 0.35rem 0.85rem;
      background: var(--bg-elevated);
      border-radius: var(--radius-sm);
      min-width: 7rem;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly prev = output<void>();
  readonly next = output<void>();
}
