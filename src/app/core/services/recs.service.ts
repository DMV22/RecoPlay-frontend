import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  TrainResponse,
  UserRecsResponse,
  SimilarRecsResponse,
} from '../models/recs.model';

@Injectable({ providedIn: 'root' })
export class RecsService {
  private readonly base = `${environment.apiBase}/recoplay/recs`;
  private readonly ratingsBase = `${environment.apiBase}/recoplay/ratings`;

  constructor(private http: HttpClient) {}

  
  train(): Observable<TrainResponse> {
    return this.http.post<TrainResponse>(`${this.base}/train`, {});
  }

  
  getUserRecs(userId: string, topN = 12): Observable<UserRecsResponse> {
    return this.http.get<UserRecsResponse>(`${this.base}/user/${userId}?topN=${topN}`);
  }

  
  getSimilar(gameId: string, topN = 12): Observable<SimilarRecsResponse> {
    return this.http.get<SimilarRecsResponse>(`${this.base}/similar/${gameId}?topN=${topN}`);
  }

  
  postRating(payload: { userId?: string; gameId: string; rating: number }): Observable<unknown> {
    const { gameId, rating } = payload;
    return this.http.post(`${this.ratingsBase}`, { gameId, rating });
  }
}
