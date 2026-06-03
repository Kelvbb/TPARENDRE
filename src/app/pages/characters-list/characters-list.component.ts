import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { PaginatorComponent } from '../../components/paginator/paginator.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { Character } from '../../models/character.model';
import { ApiResponse } from '../../models/api-response.model';
import { CharacterService } from '../../services/character.service';
import { FavorisService } from '../../services/favoris.service';

interface ListViewModel {
  loading: boolean;
  error: string | null;
  data: ApiResponse<Character> | null;
}

@Component({
  selector: 'app-characters-list',
  standalone: true,
  imports: [
    AsyncPipe,
    CharacterCardComponent,
    SearchBarComponent,
    PaginatorComponent,
    LoaderComponent,
    ErrorMessageComponent,
  ],
  template: `
    <header class="page-header">
      <h1>Personnages</h1>
      <p>Parcourez tous les habitants du multivers</p>
      <span class="badge">Liste via GraphQL (bonus)</span>
    </header>

    <div class="filters">
      <app-search-bar (search)="onSearch($event)" />
      <div class="status-filter">
        <label for="status">Statut</label>
        <select id="status" [value]="statusFilter()" (change)="onStatusChange($event)">
          <option value="">Tous</option>
          <option value="alive">Vivant</option>
          <option value="dead">Mort</option>
          <option value="unknown">Inconnu</option>
        </select>
      </div>
    </div>

    @if (vm$ | async; as vm) {
      @if (vm.loading) {
        <app-loader />
      } @else if (vm.error) {
        <app-error-message [message]="vm.error" (retry)="retry()" />
      } @else if (vm.data) {
        <div class="grid">
          @for (character of vm.data.results; track character.id) {
            <app-character-card
              [character]="character"
              [isFavori]="favorisService.isFavori(character.id)"
              (toggleFavori)="favorisService.toggle($event)"
            />
          } @empty {
            <p class="empty">Aucun personnage trouvé.</p>
          }
        </div>
        <app-paginator
          [currentPage]="page()"
          [totalPages]="vm.data.info.pages"
          (prev)="goToPage(page() - 1)"
          (next)="goToPage(page() + 1)"
        />
      }
    }
  `,
  styles: `
    .empty {
      grid-column: 1 / -1;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharactersListComponent {
  private readonly characterService = inject(CharacterService);
  readonly favorisService = inject(FavorisService);

  readonly page = signal(1);
  readonly statusFilter = signal('');

  private readonly searchTerm$ = new Subject<string>();
  private readonly retry$ = new Subject<void>();

  readonly vm$ = combineLatest([
    this.searchTerm$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      startWith('')
    ),
    toObservable(this.statusFilter),
    toObservable(this.page),
    this.retry$.pipe(startWith(null)),
  ]).pipe(
    switchMap(([name, status, currentPage]) =>
      this.characterService
        .getAllGraphql(
          currentPage,
          name || undefined,
          status || undefined
        )
        .pipe(
          map(
            (data): ListViewModel => ({
              loading: false,
              error: null,
              data,
            })
          ),
          catchError(() =>
            of<ListViewModel>({
              loading: false,
              error: 'Impossible de charger les personnages.',
              data: null,
            })
          ),
          startWith<ListViewModel>({ loading: true, error: null, data: null })
        )
    )
  );

  onSearch(term: string): void {
    this.page.set(1);
    this.searchTerm$.next(term);
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(value);
    this.page.set(1);
  }

  goToPage(p: number): void {
    this.page.set(p);
  }

  retry(): void {
    this.retry$.next();
  }
}
