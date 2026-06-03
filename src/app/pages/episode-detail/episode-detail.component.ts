import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  catchError,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { Character } from '../../models/character.model';
import { Episode } from '../../models/episode.model';
import { CharacterService } from '../../services/character.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { extractIdsFromUrls } from '../../utils/url.utils';

interface EpisodeDetailVm {
  loading: boolean;
  error: string | null;
  episode: Episode | null;
  characters: Character[];
}

@Component({
  selector: 'app-episode-detail',
  standalone: true,
  imports: [
    AsyncPipe,
    RouterLink,
    LoaderComponent,
    ErrorMessageComponent,
    CharacterCardComponent,
  ],
  template: `
    @if (vm$ | async; as vm) {
      @if (vm.loading) {
        <app-loader />
      } @else if (vm.error) {
        <app-error-message [message]="vm.error" (retry)="reload()" />
      } @else if (vm.episode) {
        <h1>{{ vm.episode.name }}</h1>
        <p class="meta">{{ vm.episode.episode }} · {{ vm.episode.air_date }}</p>

        <section>
          <h2>Personnages ({{ vm.characters.length }})</h2>
          <div class="grid">
            @for (character of vm.characters; track character.id) {
              <app-character-card
                [character]="character"
                [isFavori]="favorisService.isFavori(character.id)"
                (toggleFavori)="favorisService.toggle($event)"
              />
            }
          </div>
        </section>

        <a routerLink="/episodes" class="back">← Retour aux épisodes</a>
      }
    }
  `,
  styles: `
    .meta {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .back {
      color: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EpisodeDetailComponent {
  readonly id = input.required<string>();

  private readonly episodeService = inject(EpisodeService);
  private readonly characterService = inject(CharacterService);
  readonly favorisService = inject(FavorisService);

  readonly vm$ = toObservable(this.id).pipe(
    switchMap((routeId) =>
      this.episodeService.getById(Number(routeId)).pipe(
        switchMap((episode) =>
          this.characterService
            .getMany(extractIdsFromUrls(episode.characters))
            .pipe(
              map(
                (characters): EpisodeDetailVm => ({
                  loading: false,
                  error: null,
                  episode,
                  characters,
                })
              )
            )
        ),
        catchError(() =>
          of<EpisodeDetailVm>({
            loading: false,
            error: 'Épisode introuvable.',
            episode: null,
            characters: [],
          })
        ),
        startWith<EpisodeDetailVm>({
          loading: true,
          error: null,
          episode: null,
          characters: [],
        })
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  reload(): void {
    window.location.reload();
  }
}
