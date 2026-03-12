export type Category = 
  | 'Platinum SR' | 'Platinum JR'
  | 'Diamond SR' | 'Diamond JR'
  | 'Gold SR' | 'Gold JR'
  | 'Silver SR' | 'Silver JR'
  | 'Bronze SR' | 'Bronze JR';

export interface Player {
  id: string;
  name: string;
  category: Category;
  type: 'SR' | 'JR';
  basePrice: number;
  soldTo?: string; // Team ID
  soldPrice?: number;
}

export interface Team {
  id: string;
  name: string;
  budget: number;
  players: string[]; // Player IDs
}

export interface AuctionState {
  players: Player[];
  teams: Team[];
  currentUserTeamId?: string; // 'admin' or team ID
}
