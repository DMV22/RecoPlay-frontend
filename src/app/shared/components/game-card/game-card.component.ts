import { Component, Input, TemplateRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { finalize, take } from 'rxjs/operators';
import { RatingsService } from '../../../core/services/ratings.service';
import { RecsService } from '../../../core/services/recs.service'; 

export type GameVm = {
  _id: string;
  title: string;
  coverUrl?: string;
  img?: string;
  price?: number;
  genre?: string;
  description?: string;
  rating?: number;
  year?: number;
};

@Component({
  selector: 'app-game-card',
  templateUrl: './game-card.component.html',
  styleUrls: ['./game-card.component.css'],
})
export class GameCardComponent implements OnInit, OnChanges {
  @Input() game!: GameVm;

  
  @Input() templateRef: TemplateRef<any> | null = null;

  currentRating = 0;          
  sending = false;            
  lastError: string | null = null;

  constructor(
    private ratings: RatingsService,
    private recs: RecsService, 
  ) {}

  ngOnInit(): void {
    this.loadMyRating();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['game']?.currentValue?._id &&
        changes['game']?.currentValue?._id !== changes['game']?.previousValue?._id) {
      this.loadMyRating();
    }
  }

  
  private loadMyRating(): void {
    if (!this.game?._id) return;
    this.lastError = null;

    this.ratings.getMyRatingForGame$(this.game._id)
      .pipe(take(1))
      .subscribe({
        next: (val) => { this.currentRating = val ?? 0; },
        error: () => { /*  */ },
      });
  }

  
  rate(stars: number): void {
    if (this.sending || !this.game?._id) return;

    const prev = this.currentRating;
    this.currentRating = stars; 
    this.lastError = null;
    this.sending = true;

    this.ratings
      .upsertMyRating$(this.game._id, stars)
      .pipe(finalize(() => (this.sending = false)))
      .subscribe({
        next: () => {
          
          
        },
        error: (e: any) => {
          this.currentRating = prev; // откат
          this.lastError = e?.error?.message || 'Failed to save rating';
        },
      });
  }
}
