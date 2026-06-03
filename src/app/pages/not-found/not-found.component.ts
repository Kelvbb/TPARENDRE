import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <span class="portal" aria-hidden="true">🌀</span>
      <h1>404</h1>
      <p>Cette dimension n'existe pas…</p>
      <a routerLink="/dashboard" class="btn">Retour au tableau de bord</a>
    </div>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding: 5rem 1.5rem;
      max-width: 420px;
      margin: 0 auto;
    }
    .portal {
      display: block;
      font-size: 4rem;
      margin-bottom: 1rem;
      animation: pulse 2s ease-in-out infinite;
    }
    h1 {
      font-size: clamp(4rem, 15vw, 7rem);
      margin: 0;
      background: linear-gradient(135deg, var(--accent), var(--portal));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      line-height: 1;
    }
    p {
      color: var(--text-muted);
      margin: 1rem 0 2rem;
      font-size: 1.1rem;
    }
    @keyframes pulse {
      0%,
      100% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.08);
        opacity: 0.85;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {}
