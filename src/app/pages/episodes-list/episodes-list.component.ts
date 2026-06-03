import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  catchError,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { PaginatorComponent } from '../../components/paginator/paginator.component';
import { TruncatePipe } from '../../pipes/truncate.pipe';
import { EpisodeService } from '../../services/episode.service';

@Component({
  selector: 'app-episodes-list',
  standalone: true,
  imports: [
    AsyncPipe,
    RouterLink,
    PaginatorComponent,
    LoaderComponent,
    ErrorMessageComponent,
    TruncatePipe,
  ],
  template: `
    <header class="page-header">
      <h1>Épisodes</h1>
      <p>Tous les épisodes de la série</p>
    </header>

    @if (data$ | async; as vm) {
      @if (vm.loading) {
        <app-loader />
      } @else if (vm.error) {
        <app-error-message [message]="vm.error" (retry)="retry()" />
      } @else if (vm.data) {
        <ul class="list">
          @for (ep of vm.data.results; track ep.id) {
            <li>
              <a [routerLink]="['/episodes', ep.id]">
                <strong>{{ ep.episode }} — {{ ep.name | truncate:50 }}</strong>
                <span>{{ ep.air_date }}</span>
              </a>
            </li>
          }
        </ul>
        <app-paginator
          [currentPage]="page()"
          [totalPages]="vm.data.info.pages"
          (prev)="page.set(page() - 1)"
          (next)="page.set(page() + 1)"
        />
      }
    }
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EpisodesListComponent {
  private readonly episodeService = inject(EpisodeService);
  readonly page = signal(1);

  readonly data$ = toObservable(this.page).pipe(
    switchMap((p) =>
      this.episodeService.getAll(p).pipe(
        map((data) => ({ loading: false, error: null as string | null, data })),
        catchError(() =>
          of({ loading: false, error: 'Erreur de chargement des épisodes.', data: null })
        ),
        startWith({ loading: true, error: null, data: null })
      )
    )
  );

  retry(): void {
    this.page.update((p) => p);
  }
}
