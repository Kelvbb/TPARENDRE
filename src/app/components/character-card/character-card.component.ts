import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Character } from '../../models/character.model';
import { StatusPipe } from '../../pipes/status.pipe';

@Component({
  selector: 'app-character-card',
  standalone: true,
  imports: [RouterLink, StatusPipe],
  template: `
    <article class="card">
      <img [src]="character().image" [alt]="character().name" loading="lazy" />
      <div class="card-body">
        <h3>
          <a [routerLink]="['/characters', character().id]">{{ character().name }}</a>
        </h3>
        <p class="status">{{ character().status | status }}</p>
        <p class="meta">{{ character().species }} · {{ character().gender }}</p>
        <button
          type="button"
          class="fav-btn"
          [class.active]="isFavori()"
          [attr.aria-pressed]="isFavori()"
          (click)="toggleFavori.emit(character()); $event.preventDefault()"
        >
          {{ isFavori() ? '★' : '☆' }} Favori
        </button>
      </div>
    </article>
  `,
  styles: `
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition:
        transform var(--transition),
        box-shadow var(--transition),
        border-color var(--transition);
    }
    .card:hover {
      transform: translateY(-6px);
      border-color: rgba(151, 206, 76, 0.25);
      box-shadow: var(--shadow), var(--shadow-glow);
    }
    img {
      width: 100%;
      aspect-ratio: 1;
      object-fit: cover;
      background: var(--bg-elevated);
    }
    .card-body {
      padding: 1.1rem 1.15rem 1.15rem;
    }
    h3 {
      margin: 0 0 0.4rem;
      font-size: 1.08rem;
    }
    h3 a {
      color: var(--text);
      text-decoration: none;
      transition: color var(--transition);
    }
    h3 a:hover {
      color: var(--accent);
    }
    .status {
      font-weight: 600;
      margin: 0 0 0.2rem;
      font-size: 0.9rem;
    }
    .meta {
      color: var(--text-muted);
      font-size: 0.85rem;
      margin: 0 0 0.85rem;
    }
    .fav-btn {
      width: 100%;
      padding: 0.55rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.9rem;
      font-family: inherit;
      font-weight: 500;
      transition:
        background var(--transition),
        border-color var(--transition),
        color var(--transition);
    }
    .fav-btn.active {
      color: var(--warning);
      border-color: rgba(251, 191, 36, 0.5);
      background: rgba(251, 191, 36, 0.08);
    }
    .fav-btn:hover {
      border-color: var(--warning);
      color: var(--warning);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterCardComponent {
  readonly character = input.required<Character>();
  readonly isFavori = input(false);
  readonly toggleFavori = output<Character>();
}
