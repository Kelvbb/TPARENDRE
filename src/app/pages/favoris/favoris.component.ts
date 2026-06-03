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
    <header class="page-header">
      <h1>Mes favoris</h1>
      <p class="hint">
        Sauvegardés dans le navigateur (localStorage) — ils persistent après rechargement.
      </p>
    </header>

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
      <p class="empty-state">
        Aucun favori pour le moment.
        <a routerLink="/characters">Parcourir les personnages →</a>
      </p>
    }
  `,
  styles: `
    .hint {
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavorisComponent {
  readonly favorisService = inject(FavorisService);
}
