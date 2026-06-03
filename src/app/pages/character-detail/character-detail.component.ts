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
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { Character } from '../../models/character.model';
import { Episode } from '../../models/episode.model';
import { StatusPipe } from '../../pipes/status.pipe';
import { CharacterService } from '../../services/character.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { extractIdFromUrl, extractIdsFromUrls } from '../../utils/url.utils';

interface DetailViewModel {
  loading: boolean;
  error: string | null;
  character: Character | null;
  episodes: Episode[];
}

@Component({
  selector: 'app-character-detail',
  standalone: true,
  imports: [
    AsyncPipe,
    RouterLink,
    LoaderComponent,
    ErrorMessageComponent,
    StatusPipe,
  ],
  template: `
    @if (vm$ | async; as vm) {
      @if (vm.loading) {
        <app-loader />
      } @else if (vm.error) {
        <app-error-message [message]="vm.error" (retry)="reload()" />
      } @else if (vm.character) {
        <article class="detail">
          <div class="hero">
            <img [src]="vm.character.image" [alt]="vm.character.name" />
            <div>
              <h1>{{ vm.character.name }}</h1>
              <p class="status">{{ vm.character.status | status }}</p>
              <p>{{ vm.character.species }} · {{ vm.character.gender }}</p>
              <p>Type : {{ vm.character.type || 'N/A' }}</p>
              <button
                type="button"
                class="btn"
                (click)="favorisService.toggle(vm.character)"
              >
                {{ favorisService.isFavori(vm.character.id) ? '★ Retirer des favoris' : '☆ Ajouter aux favoris' }}
              </button>
            </div>
          </div>

          <section class="relations">
            <h2>Relations</h2>
            <div class="relation-links">
              @if (originId(vm.character); as oid) {
                <a [routerLink]="['/locations', oid]">
                  Origine : {{ vm.character.origin.name }}
                </a>
              }
              @if (locationId(vm.character); as lid) {
                <a [routerLink]="['/locations', lid]">
                  Lieu actuel : {{ vm.character.location.name }}
                </a>
              }
            </div>

            <h3>Épisodes ({{ vm.episodes.length }})</h3>
            <div class="episode-grid">
              @for (ep of vm.episodes; track ep.id) {
                <a class="episode-card" [routerLink]="['/episodes', ep.id]">
                  <strong>{{ ep.episode }}</strong>
                  <span>{{ ep.name }}</span>
                </a>
              }
            </div>
          </section>
        </article>
      }
    }
  `,
  styles: `
    .hero {
      display: flex;
      gap: 2rem;
      flex-wrap: wrap;
      margin-bottom: 2rem;
    }
    .hero img {
      width: 280px;
      border-radius: var(--radius);
      border: 2px solid var(--accent);
    }
    .status {
      font-size: 1.1rem;
      font-weight: 600;
    }
    .relations h2,
    .relations h3 {
      margin-bottom: 1rem;
    }
    .relation-links {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .relation-links a {
      color: var(--accent);
    }
    .episode-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 0.75rem;
    }
    .episode-card {
      display: flex;
      flex-direction: column;
      padding: 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      text-decoration: none;
      color: var(--text);
      transition: border-color 0.2s;
    }
    .episode-card:hover {
      border-color: var(--accent);
    }
    .episode-card span {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterDetailComponent {
  readonly id = input.required<string>();

  private readonly characterService = inject(CharacterService);
  private readonly episodeService = inject(EpisodeService);
  readonly favorisService = inject(FavorisService);

  private readonly reloadTrigger$ = toObservable(this.id);

  readonly vm$ = this.reloadTrigger$.pipe(
    switchMap((routeId) =>
      this.characterService.getById(Number(routeId)).pipe(
        switchMap((character) =>
          this.episodeService
            .getMany(extractIdsFromUrls(character.episode))
            .pipe(
              map(
                (episodes): DetailViewModel => ({
                  loading: false,
                  error: null,
                  character,
                  episodes,
                })
              )
            )
        ),
        catchError(() =>
          of<DetailViewModel>({
            loading: false,
            error: 'Personnage introuvable.',
            character: null,
            episodes: [],
          })
        ),
        startWith<DetailViewModel>({
          loading: true,
          error: null,
          character: null,
          episodes: [],
        })
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  originId(character: Character): number | null {
    const id = extractIdFromUrl(character.origin.url);
    return id > 0 ? id : null;
  }

  locationId(character: Character): number | null {
    const id = extractIdFromUrl(character.location.url);
    return id > 0 ? id : null;
  }

  reload(): void {
    window.location.reload();
  }
}
