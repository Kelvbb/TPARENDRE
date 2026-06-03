import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { Location } from '../models/location.model';

const BASE_URL = 'https://rickandmortyapi.com/api/location';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly http = inject(HttpClient);

  getAll(page: number): Observable<ApiResponse<Location>> {
    const params = new HttpParams().set('page', page.toString());
    return this.http.get<ApiResponse<Location>>(BASE_URL, { params });
  }

  getById(id: number): Observable<Location> {
    return this.http.get<Location>(`${BASE_URL}/${id}`);
  }
}
