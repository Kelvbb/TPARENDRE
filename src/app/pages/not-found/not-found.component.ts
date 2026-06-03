import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <p>Cette dimension n'existe pas…</p>
      <a routerLink="/dashboard" class="btn">Retour au tableau de bord</a>
    </div>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding: 4rem 1rem;
    }
    h1 {
      font-size: 6rem;
      margin: 0;
      color: var(--accent);
    }
    p {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {}
