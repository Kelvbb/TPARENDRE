import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { Episode } from '../models/episode.model';

const BASE_URL = 'https://rickandmortyapi.com/api/episode';

@Injectable({ providedIn: 'root' })
export class EpisodeService {
  private readonly http = inject(HttpClient);

  getAll(page: number): Observable<ApiResponse<Episode>> {
    const params = new HttpParams().set('page', page.toString());
    return this.http.get<ApiResponse<Episode>>(BASE_URL, { params });
  }

  getById(id: number): Observable<Episode> {
    return this.http.get<Episode>(`${BASE_URL}/${id}`);
  }

  getMany(ids: number[]): Observable<Episode[]> {
    if (ids.length === 0) {
      return of([]);
    }
    return this.http.get<Episode[]>(`${BASE_URL}/${ids.join(',')}`);
  }
}
