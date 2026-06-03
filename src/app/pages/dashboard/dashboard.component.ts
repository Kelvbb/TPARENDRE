import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, map, catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { LoaderComponent } from '../../components/loader/loader.component';
import { CharacterService } from '../../services/character.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { LocationService } from '../../services/location.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  template: `
    <h1>Tableau de bord</h1>
    <p class="subtitle">Vue d'ensemble de l'univers Rick & Morty</p>

    @if (loading()) {
      <app-loader />
    } @else {
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-value">{{ totals().characters }}</span>
          <span class="stat-label">Personnages</span>
          <a routerLink="/characters">Explorer →</a>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ totals().locations }}</span>
          <span class="stat-label">Lieux</span>
          <a routerLink="/locations">Explorer →</a>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ totals().episodes }}</span>
          <span class="stat-label">Épisodes</span>
          <a routerLink="/episodes">Explorer →</a>
        </div>
        <div class="stat-card accent">
          <span class="stat-value">{{ favorisStats().total }}</span>
          <span class="stat-label">Favoris</span>
          <a routerLink="/favoris">Voir mes favoris →</a>
        </div>
      </div>

      <section class="fav-breakdown">
        <h2>Répartition des favoris par statut</h2>
        <ul>
          <li>🟢 Vivants : <strong>{{ favorisStats().alive }}</strong></li>
          <li>🔴 Morts : <strong>{{ favorisStats().dead }}</strong></li>
          <li>⚪ Inconnus : <strong>{{ favorisStats().unknown }}</strong></li>
        </ul>
      </section>
    }
  `,
  styles: `
    .subtitle {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2.5rem;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .stat-card.accent {
      border-color: var(--accent);
      background: rgba(132, 204, 22, 0.08);
    }
    .stat-value {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--accent);
    }
    .stat-label {
      color: var(--text-muted);
      text-transform: uppercase;
      font-size: 0.8rem;
      letter-spacing: 0.05em;
    }
    .stat-card a {
      margin-top: 0.75rem;
      font-size: 0.9rem;
      color: var(--accent);
    }
    .fav-breakdown {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.5rem;
    }
    .fav-breakdown ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .fav-breakdown li {
      padding: 0.5rem 0;
      border-bottom: 1px solid var(--border);
    }
    .fav-breakdown li:last-child {
      border-bottom: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly characterService = inject(CharacterService);
  private readonly locationService = inject(LocationService);
  private readonly episodeService = inject(EpisodeService);
  private readonly favorisService = inject(FavorisService);

  private readonly apiCounts = toSignal(
    forkJoin({
      characters: this.characterService.getAll(1).pipe(map((r) => r.info.count)),
      locations: this.locationService.getAll(1).pipe(map((r) => r.info.count)),
      episodes: this.episodeService.getAll(1).pipe(map((r) => r.info.count)),
    }).pipe(
      catchError(() =>
        of({ characters: 0, locations: 0, episodes: 0 })
      )
    ),
    { initialValue: null }
  );

  readonly loading = computed(() => this.apiCounts() === null);

  readonly totals = computed(() => {
    const counts = this.apiCounts();
    return counts ?? { characters: 0, locations: 0, episodes: 0 };
  });

  readonly favorisStats = computed(() => {
    const rep = this.favorisService.repartitionParStatut();
    return {
      total: this.favorisService.nombre(),
      alive: rep.alive,
      dead: rep.dead,
      unknown: rep.unknown,
    };
  });
}
