import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, pluck, shareReplay, switchMap } from 'rxjs/operators';
import { UserService } from '../../../core/services/user.service';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class GamesService {
  constructor(
    private http: HttpClient,
    private currentUserService: UserService,
    private router: Router,
    @Inject('BASE_URL') private baseUrl: string, 
  ) {}

  getAllGames$(
    search: string = '',
    maxPrice: number = 100,
    genres: GameGenres[] = []
  ): Observable<Game[]> {
    let params = new HttpParams()
      .set('search', search || '')
      .set('maxPrice', String(maxPrice > 0 ? maxPrice : 100));

    
    for (const g of genres || []) {
      params = params.append('genres', String(g));
    }

    return this.http
      .get<{ games: Game[] }>(`${this.baseUrl}/games`, { params })
      .pipe(map(({ games }) => games));
  }

  isGameInLibrary$(gameId: string): Observable<boolean> {
    return this.currentUserService.getCurrentUserInfo$().pipe(
      map((user: any) => user?.games ?? []),
      map((games: Array<{ _id: string }>) => games.some(({ _id }) => gameId === _id)),
      shareReplay(1)
    );
  }

  getGameById$(gameId: string): Observable<Game> {
    return this.http
      .get<{ game: Game }>(`${this.baseUrl}/games/${gameId}`)
      .pipe(pluck('game'), shareReplay(1));
  }

  addGameToLibrary$(gameId: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/profile/me/games`, { gameId }).pipe(
      catchError((err) => {
        if (err?.status === 401) {
          console.warn('You must log in');
          this.router.navigate(['/auth/login']);
        }
        return of({});
      }),
      switchMap(() => this.currentUserService.updateCurrentUserInfo$())
    );
  }

  
  getGameAverage$(gameId: string): Observable<{ avg: number; count: number }> {
    return this.http.get<{ avg: number; count: number }>(
      `${this.baseUrl}/ratings/game/${gameId}/avg`
    );
  }
}
