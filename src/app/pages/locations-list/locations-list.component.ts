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
import { LocationService } from '../../services/location.service';

@Component({
  selector: 'app-locations-list',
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
      <h1>Lieux</h1>
      <p>Dimensions et planètes de l'univers</p>
    </header>

    @if (data$ | async; as vm) {
      @if (vm.loading) {
        <app-loader />
      } @else if (vm.error) {
        <app-error-message [message]="vm.error" (retry)="retry()" />
      } @else if (vm.data) {
        <ul class="list">
          @for (loc of vm.data.results; track loc.id) {
            <li>
              <a [routerLink]="['/locations', loc.id]">
                <strong>{{ loc.name }}</strong>
                <span>{{ loc.type }} · {{ loc.dimension | truncate:60 }}</span>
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
export class LocationsListComponent {
  private readonly locationService = inject(LocationService);
  readonly page = signal(1);

  readonly data$ = toObservable(this.page).pipe(
    switchMap((p) =>
      this.locationService.getAll(p).pipe(
        map((data) => ({ loading: false, error: null as string | null, data })),
        catchError(() =>
          of({ loading: false, error: 'Erreur de chargement des lieux.', data: null })
        ),
        startWith({ loading: true, error: null, data: null })
      )
    )
  );

  retry(): void {
    this.page.update((p) => p);
  }
}
