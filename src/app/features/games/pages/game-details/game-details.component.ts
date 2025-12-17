import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil, take, finalize } from 'rxjs/operators';

import { GamesService } from '../../services/games.service';


import { RecsService } from '../../../../core/services/recs.service';
import { SimilarRecsResponse } from '../../../../core/models/recs.model';


import { RatingsService } from '../../../../core/services/ratings.service';

type Game = {
  _id: string;
  title: string;
  img?: string;
  alt?: string;
  description?: string;
  price?: number;
  genre?: string;
  rating?: number;
  year?: number;
};

type SimilarItem = { gameId: string; title: string; coverUrl?: string; img?: string };

@Component({
  selector: 'app-game-details',
  templateUrl: './game-details.component.html',
  styleUrls: ['./game-details.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameDetailsComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  game$!: Observable<Game>;
  isInLibrary$!: Observable<boolean>;
  gameId = '';

  
  similarLoading = false;
  similarError: string | null = null;
  similar: SimilarItem[] = [];

  
  avgLoading = false;
  avgError: string | null = null;
  avg: number | null = null;     
  avgCount = 0;                  

  
  myRating = 0;                  
  sendingMyRating = false;
  myRatingError: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gamesService: GamesService,
    private recs: RecsService,
    private ratings: RatingsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe({
      next: (pm) => {
        this.gameId = pm.get('gameId') || '';
        if (!this.gameId) {
          this.router.navigate(['/404']);
          return;
        }

        
        this.game$ = this.gamesService.getGameById$(this.gameId);
        this.isInLibrary$ = this.gamesService.isGameInLibrary$(this.gameId);

        
        this.loadSimilar(this.gameId);
        this.loadAverage(this.gameId);
        this.loadMyRating(this.gameId);

        this.cdr.markForCheck();
      },
      error: () => this.router.navigate(['/404']),
    });
  }

  openGame(gameId: string): void {
    if (!gameId) return;
    this.router.navigate(['/games', gameId]);
  }

  private loadSimilar(gameId: string): void {
    this.similarLoading = true;
    this.similarError = null;
    this.similar = [];
    this.cdr.markForCheck();

    this.recs.getSimilar(gameId, 8).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res: SimilarRecsResponse) => {
        this.similar =
          (res?.items || []).map((x) => ({
            gameId: x.gameId,
            title: x.title,
            coverUrl: (x as any).coverUrl,
            img: (x as any).img,
          })) ?? [];
        this.similarLoading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.similarLoading = false;
        this.similarError = e?.error?.message || 'Failed to load similar';
        this.cdr.markForCheck();
      },
    });
  }

  
  private loadAverage(gameId: string): void {
    this.avgLoading = true;
    this.avgError = null;
    this.avg = null;
    this.avgCount = 0;
    this.cdr.markForCheck();

    this.gamesService
      .getGameAverage$(gameId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          
          this.avg = typeof res?.avg === 'number' ? res.avg : null;
          this.avgCount = typeof res?.count === 'number' ? res.count : 0;
          this.avgLoading = false;
          this.cdr.markForCheck();
        },
        error: (e: any) => {
          this.avgLoading = false;
          this.avgError = e?.error?.message || 'Failed to load average rating';
          this.cdr.markForCheck();
        },
      });
  }

  
  private loadMyRating(gameId: string): void {
    this.myRatingError = null;
    this.myRating = 0;

    this.ratings.getMyRatingForGame$(gameId).pipe(take(1)).subscribe({
      next: (val) => {
        this.myRating = val ?? 0;
        this.cdr.markForCheck();
      },
      error: () => {
        
        this.cdr.markForCheck();
      },
    });
  }

  
  setMyRating(stars: number): void {
    if (!this.gameId || this.sendingMyRating) return;

    const prev = this.myRating;
    this.myRating = stars; 
    this.myRatingError = null;
    this.sendingMyRating = true;
    this.cdr.markForCheck();

    this.ratings
      .upsertMyRating$(this.gameId, stars)
      .pipe(
        finalize(() => {
          this.sendingMyRating = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: () => {
          
          this.loadAverage(this.gameId);
        },
        error: (e: any) => {
          this.myRating = prev;
          this.myRatingError = e?.error?.message || 'Failed to save rating';
        },
      });
  }

  onAddToLibrary(): void {
    this.gamesService
      .addGameToLibrary$(this.gameId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {},
        error: () => {},
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
