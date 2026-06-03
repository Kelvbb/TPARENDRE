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
import { Location } from '../../models/location.model';
import { CharacterService } from '../../services/character.service';
import { FavorisService } from '../../services/favoris.service';
import { LocationService } from '../../services/location.service';
import { extractIdsFromUrls } from '../../utils/url.utils';

interface LocationDetailVm {
  loading: boolean;
  error: string | null;
  location: Location | null;
  residents: Character[];
}

@Component({
  selector: 'app-location-detail',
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
      } @else if (vm.location) {
        <h1>{{ vm.location.name }}</h1>
        <p class="meta">{{ vm.location.type }} · {{ vm.location.dimension }}</p>

        <section>
          <h2>Résidents ({{ vm.residents.length }})</h2>
          @if (vm.residents.length > 0) {
            <div class="grid">
              @for (resident of vm.residents; track resident.id) {
                <app-character-card
                  [character]="resident"
                  [isFavori]="favorisService.isFavori(resident.id)"
                  (toggleFavori)="favorisService.toggle($event)"
                />
              }
            </div>
          } @else {
            <p class="empty">Aucun résident connu.</p>
          }
        </section>

        <a routerLink="/locations" class="back">← Retour aux lieux</a>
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
    .empty {
      color: var(--text-muted);
    }
    .back {
      color: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationDetailComponent {
  readonly id = input.required<string>();

  private readonly locationService = inject(LocationService);
  private readonly characterService = inject(CharacterService);
  readonly favorisService = inject(FavorisService);

  readonly vm$ = toObservable(this.id).pipe(
    switchMap((routeId) =>
      this.locationService.getById(Number(routeId)).pipe(
        switchMap((location) =>
          this.characterService
            .getMany(extractIdsFromUrls(location.residents))
            .pipe(
              map(
                (residents): LocationDetailVm => ({
                  loading: false,
                  error: null,
                  location,
                  residents,
                })
              )
            )
        ),
        catchError(() =>
          of<LocationDetailVm>({
            loading: false,
            error: 'Lieu introuvable.',
            location: null,
            residents: [],
          })
        ),
        startWith<LocationDetailVm>({
          loading: true,
          error: null,
          location: null,
          residents: [],
        })
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  reload(): void {
    window.location.reload();
  }
}
