import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs/operators';

import { RecsService } from '../../core/services/recs.service';
import {
  GameCard,
  UserRecsResponse,
  SimilarRecsResponse,
} from '../../core/models/recs.model';

@Component({
  selector: 'app-recs-page',
  templateUrl: './recs-page.component.html',
  styleUrls: ['./recs-page.component.css'],
})
export class RecsPageComponent implements OnInit {
  
  loading = false;
  error: string | null = null;
  items: GameCard[] = [];

  
  similarLoading = false;
  similarError: string | null = null;
  similar: GameCard[] = [];

  private userId: string | null = null;

  constructor(private recs: RecsService) {}

  ngOnInit(): void {
    this.userId = this.extractUserIdFromJwt() ?? null;
    if (!this.userId) this.userId = '68b4338bd2617b10076f62d6'; 
    this.fetch();
  }

  private extractUserIdFromJwt(): string | undefined {
    const token = localStorage.getItem('jwt_token');
    if (!token) return undefined;
    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return undefined;
      
      const payload = JSON.parse(
        atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'))
      );
      return payload.userId ?? payload.id ?? payload._id ?? payload.sub;
    } catch {
      return undefined;
    }
  }

  fetch(): void {
    if (!this.userId) return;
    this.loading = true;
    this.error = null;

    this.recs
      .getUserRecs(this.userId, 12)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res: UserRecsResponse) => {
          this.items = res?.items ?? [];
        },
        error: (e: any) => {
          this.items = [];
          this.error = e?.error?.message || 'failed to load recommendations';
        },
      });
  }

  retrain(): void {
    this.loading = true;
    this.error = null;

    this.recs
      .train()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => this.fetch(),
        error: (e: any) => {
          this.error = e?.error?.message || 'train failed';
        },
      });
  }

  selectGame(gameId: string): void {
    this.similar = [];
    this.similarError = null;
    this.similarLoading = true;

    this.recs
      .getSimilar(gameId, 8)
      .pipe(finalize(() => (this.similarLoading = false)))
      .subscribe({
        next: (res: SimilarRecsResponse) => (this.similar = res?.items ?? []),
        error: (e: any) => {
          this.similar = [];
          this.similarError = e?.error?.message || 'failed to load similar games';
        },
      });
  }

  
  rate(gameId: string, rating: number): void {
    if (!this.userId) return;
    this.error = null;

    this.recs
      .postRating({ userId: this.userId, gameId, rating })
      .subscribe({
        next: () => this.retrain(),
        error: (e: any) => {
          this.error = e?.error?.message || 'rating failed';
        },
      });
  }
}
