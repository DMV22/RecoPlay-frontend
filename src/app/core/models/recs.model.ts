export interface GameCard {
  gameId: string;
  title: string;
  coverUrl?: string | null;
  img?: string | null;
  score?: number;
  rationale?: string;
  similarity?: number;
  genres?: string[];
}

export interface TrainResponse {
  message: string;
}

export interface UserRecsResponse {
  userId: string;
  items: GameCard[];
  generatedAt: string;
}

export interface SimilarRecsResponse {
  gameId: string;
  items: GameCard[];
  generatedAt: string;
}
