import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { FavorisService } from '../../services/favoris.service';

@Component({
  selector: 'app-favoris',
  standalone: true,
  imports: [CharacterCardComponent, RouterLink],
  template: `
    <h1>Mes favoris</h1>
    <p class="hint">
      Les favoris sont sauvegardés dans le navigateur (localStorage) et persistent après rechargement.
    </p>

    @if (favorisService.favoris().length > 0) {
      <div class="grid">
        @for (character of favorisService.favoris(); track character.id) {
          <app-character-card
            [character]="character"
            [isFavori]="true"
            (toggleFavori)="favorisService.toggle($event)"
          />
        }
      </div>
    } @else {
      <p class="empty">
        Aucun favori pour le moment.
        <a routerLink="/characters">Parcourir les personnages</a>
      </p>
    }
  `,
  styles: `
    .hint {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1.25rem;
    }
    .empty {
      text-align: center;
      padding: 3rem;
      color: var(--text-muted);
    }
    .empty a {
      display: block;
      margin-top: 0.5rem;
      color: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavorisComponent {
  readonly favorisService = inject(FavorisService);
}
