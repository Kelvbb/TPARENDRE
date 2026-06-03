import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { gql } from 'apollo-angular';
import { Apollo } from 'apollo-angular';
import { filter, map, Observable, of } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { Character } from '../models/character.model';
import { Info } from '../models/info.model';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

const CHARACTERS_GRAPHQL = gql`
  query CharactersPage($page: Int, $name: String, $status: String) {
    characters(page: $page, filter: { name: $name, status: $status }) {
      info {
        count
        pages
        next
        prev
      }
      results {
        id
        name
        status
        species
        type
        gender
        image
        origin {
          id
          name
        }
        location {
          id
          name
        }
        episode {
          id
          name
        }
      }
    }
  }
`;

interface GraphqlLocationRef {
  id: string;
  name: string;
}

interface GraphqlCharacterResult {
  id: string;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  image: string;
  origin: GraphqlLocationRef | null;
  location: GraphqlLocationRef | null;
  episode: { id: string; name: string }[];
}

interface GraphqlCharactersResponse {
  characters: {
    info: Info;
    results: GraphqlCharacterResult[];
  };
}

@Injectable({ providedIn: 'root' })
export class CharacterService {
  private readonly http = inject(HttpClient);
  private readonly apollo = inject(Apollo);

  getAll(
    page: number,
    name?: string,
    status?: string
  ): Observable<ApiResponse<Character>> {
    let params = new HttpParams().set('page', page.toString());
    if (name?.trim()) {
      params = params.set('name', name.trim());
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<ApiResponse<Character>>(BASE_URL, { params });
  }

  getAllGraphql(
    page: number,
    name?: string,
    status?: string
  ): Observable<ApiResponse<Character>> {
    return this.apollo
      .watchQuery<GraphqlCharactersResponse>({
        query: CHARACTERS_GRAPHQL,
        variables: {
          page,
          name: name?.trim() || undefined,
          status: status || undefined,
        },
      })
      .valueChanges.pipe(
        map((result) => this.parseGraphqlResponse(result.data)),
        filter((response): response is ApiResponse<Character> => response !== null)
      );
  }

  getById(id: number): Observable<Character> {
    return this.http.get<Character>(`${BASE_URL}/${id}`);
  }

  getMany(ids: number[]): Observable<Character[]> {
    if (ids.length === 0) {
      return of([]);
    }
    return this.http.get<Character[]>(`${BASE_URL}/${ids.join(',')}`);
  }

  private parseGraphqlResponse(data: unknown): ApiResponse<Character> | null {
    const payload = data as GraphqlCharactersResponse | null | undefined;
    const characters = payload?.characters;
    if (!characters?.info || !characters.results?.length) {
      if (characters?.info && characters.results?.length === 0) {
        return { info: characters.info, results: [] };
      }
      return characters?.info
        ? { info: characters.info, results: [] }
        : null;
    }
    return {
      info: characters.info,
      results: characters.results.map((c) => this.mapGraphqlToCharacter(c)),
    };
  }

  private mapGraphqlToCharacter(c: GraphqlCharacterResult): Character {
    const apiBase = 'https://rickandmortyapi.com/api';
    return {
      id: Number(c.id),
      name: c.name,
      status: c.status,
      species: c.species,
      type: c.type ?? '',
      gender: c.gender,
      image: c.image,
      url: `${apiBase}/character/${c.id}`,
      origin: {
        name: c.origin?.name ?? 'unknown',
        url: c.origin?.id ? `${apiBase}/location/${c.origin.id}` : '',
      },
      location: {
        name: c.location?.name ?? 'unknown',
        url: c.location?.id ? `${apiBase}/location/${c.location.id}` : '',
      },
      episode: (c.episode ?? []).map(
        (ep) => `${apiBase}/episode/${ep.id}`
      ),
    };
  }
}
