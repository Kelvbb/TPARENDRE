import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, of } from 'rxjs';
import { LoaderComponent } from '../../components/loader/loader.component';
import { CharacterService } from '../../services/character.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { LocationService } from '../../services/location.service';

interface ResourceStats {
  count: number;
  pages: number;
}

interface ApiStats {
  characters: ResourceStats;
  locations: ResourceStats;
  episodes: ResourceStats;
}

export interface DashboardMetric {
  label: string;
  value: string | number;
  hint?: string;
  link?: string;
}

export type DashboardView = 'api' | 'favoris';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly characterService = inject(CharacterService);
  private readonly locationService = inject(LocationService);
  private readonly episodeService = inject(EpisodeService);
  private readonly favorisService = inject(FavorisService);

  private readonly apiStats = toSignal(
    forkJoin({
      characters: this.characterService.getAll(1).pipe(
        map((r) => ({ count: r.info.count, pages: r.info.pages }))
      ),
      locations: this.locationService.getAll(1).pipe(
        map((r) => ({ count: r.info.count, pages: r.info.pages }))
      ),
      episodes: this.episodeService.getAll(1).pipe(
        map((r) => ({ count: r.info.count, pages: r.info.pages }))
      ),
    }).pipe(catchError(() => of<ApiStats | null>(null))),
    { initialValue: undefined }
  );

  readonly activeView = signal<DashboardView>('api');

  readonly loading = computed(() => this.apiStats() === undefined);

  setView(view: DashboardView): void {
    this.activeView.set(view);
  }

  readonly apiMetrics = computed((): DashboardMetric[] => {
    const s = this.apiStats();
    if (!s) return [];

    const total = s.characters.count + s.locations.count + s.episodes.count;
    const totalPages =
      s.characters.pages + s.locations.pages + s.episodes.pages;

    return [
      { label: 'Personnages', value: s.characters.count, link: '/characters' },
      { label: 'Lieux', value: s.locations.count, link: '/locations' },
      { label: 'Épisodes', value: s.episodes.count, link: '/episodes' },
      { label: 'Entrées totales', value: total, hint: 'Somme des 3 ressources' },
      { label: 'Pages API', value: totalPages, hint: 'Pagination cumulée' },
      {
        label: 'Pages personnages',
        value: s.characters.pages,
        hint: '20 entrées / page',
      },
      { label: 'Pages lieux', value: s.locations.pages },
      { label: 'Pages épisodes', value: s.episodes.pages },
    ];
  });

  readonly favorisMetrics = computed((): DashboardMetric[] => {
    const list = this.favorisService.favoris();
    const rep = this.favorisService.repartitionParStatut();
    const total = list.length;
    const chars = this.apiStats()?.characters.count ?? 0;

    const male = list.filter((c) => c.gender === 'Male').length;
    const female = list.filter((c) => c.gender === 'Female').length;
    const otherGender = total - male - female;

    const species = new Set(list.map((c) => c.species)).size;
    const episodeRefs = list.reduce((sum, c) => sum + c.episode.length, 0);
    const share =
      chars > 0 && total > 0
        ? `${((total / chars) * 100).toFixed(1)} %`
        : total > 0
          ? '—'
          : '0 %';

    return [
      { label: 'Favoris', value: total, link: '/favoris' },
      { label: 'Vivants', value: rep.alive },
      { label: 'Morts', value: rep.dead },
      { label: 'Inconnus', value: rep.unknown },
      { label: 'Part du catalogue', value: share, hint: 'Favoris / personnages API' },
      { label: 'Espèces distinctes', value: species },
      { label: 'Hommes', value: male },
      { label: 'Femmes', value: female },
      { label: 'Autres genres', value: otherGender },
      {
        label: 'Refs. épisodes',
        value: episodeRefs,
        hint: 'Nombre total d\'apparitions listées',
      },
    ];
  });
}
