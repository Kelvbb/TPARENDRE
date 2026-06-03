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
      border-radius: var(--radius);
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
    img {
      width: 100%;
      aspect-ratio: 1;
      object-fit: cover;
    }
    .card-body {
      padding: 1rem;
    }
    h3 {
      margin: 0 0 0.5rem;
      font-size: 1.1rem;
    }
    h3 a {
      color: var(--text);
      text-decoration: none;
    }
    h3 a:hover {
      color: var(--accent);
    }
    .status {
      font-weight: 600;
      margin: 0 0 0.25rem;
    }
    .meta {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin: 0 0 0.75rem;
    }
    .fav-btn {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.95rem;
    }
    .fav-btn.active {
      color: #fbbf24;
      border-color: #fbbf24;
    }
    .fav-btn:hover {
      background: rgba(251, 191, 36, 0.1);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterCardComponent {
  readonly character = input.required<Character>();
  readonly isFavori = input(false);
  readonly toggleFavori = output<Character>();
}
