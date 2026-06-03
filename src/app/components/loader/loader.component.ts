import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader" role="status" aria-label="Chargement">
      <div class="spinner"></div>
      <p>Chargement…</p>
    </div>
  `,
  styles: `
    .loader {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
      padding: 4rem 2rem;
      color: var(--text-muted);
    }
    .spinner {
      width: 52px;
      height: 52px;
      border: 3px solid var(--border);
      border-top-color: var(--accent);
      border-right-color: var(--portal);
      border-radius: 50%;
      animation: spin 0.9s linear infinite;
      box-shadow: 0 0 24px rgba(151, 206, 76, 0.15);
    }
    .loader p {
      margin: 0;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoaderComponent {}
