import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, shareReplay, switchMap, catchError } from 'rxjs/operators';
import { UserService } from './user.service';

export type MyRatingItem = {
  _id?: string;
  userId: string;
  gameId: string;
  rating: number;
  updatedAt?: string;
  createdAt?: string;
};

@Injectable({ providedIn: 'root' })
export class RatingsService {
  private cache$: Observable<MyRatingItem[]> | null = null;

  constructor(
    private http: HttpClient,
    private users: UserService,
    @Inject('BASE_URL') private baseUrl: string, 
  ) {}

  
  getMyRatings$(): Observable<MyRatingItem[]> {
    if (this.cache$) return this.cache$;

    this.cache$ = this.users.getCurrentUserInfo$().pipe(
      
      map((u: any) => u?._id as string),
      switchMap((userId) => {
        if (!userId) return of<MyRatingItem[]>([]);
        return this.http.get<MyRatingItem[]>(`${this.baseUrl}/ratings/user/${userId}`);
      }),
      
      map((items) =>
        (items || []).map((r) => ({
          _id: r._id,
          userId: String(r.userId),
          gameId: String(r.gameId),
          rating: r.rating,
          updatedAt: r.updatedAt,
          createdAt: r.createdAt,
        }))
      ),
      shareReplay(1),
      catchError(() => of<MyRatingItem[]>([])),
    );

    return this.cache$;
  }

  
  getMyRatingForGame$(gameId: string): Observable<number | null> {
    return this.getMyRatings$().pipe(
      map((arr) => arr.find((r) => r.gameId === gameId)?.rating ?? null)
    );
  }

     
  upsertMyRating$(gameId: string, rating: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/ratings`, { gameId, rating }).pipe(
      map((res) => {
        
        this.cache$ = null;
        return res;
      })
    );
  }
}
