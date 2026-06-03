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
    <h1>Épisodes</h1>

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
  styles: `
    .list {
      list-style: none;
      padding: 0;
    }
    .list li {
      margin-bottom: 0.5rem;
    }
    .list a {
      display: block;
      padding: 1rem 1.25rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      text-decoration: none;
      color: var(--text);
    }
    .list a:hover {
      border-color: var(--accent);
    }
    .list span {
      display: block;
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
  `,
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
