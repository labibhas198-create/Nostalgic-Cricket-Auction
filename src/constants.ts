import { Player, Team, Category } from './types';

export const INITIAL_TEAMS: Team[] = [
  { id: 'team-1', name: 'Kanchanpur Kings', budget: 1000, players: [] },
  { id: 'team-2', name: 'Kanchanpur Cyclone', budget: 1000, players: [] },
  { id: 'team-3', name: 'Kanchanpur Titans', budget: 1000, players: [] },
  { id: 'team-4', name: 'Kanchanpur Warriors', budget: 1000, players: [] },
];

export const CATEGORIES: Category[] = [
  'Platinum SR', 'Platinum JR',
  'Diamond SR', 'Diamond JR',
  'Gold SR', 'Gold JR',
  'Silver SR', 'Silver JR',
  'Bronze SR', 'Bronze JR'
];

export const INITIAL_PLAYERS: Player[] = [
  // SR Players
  { id: 'sr-p1', name: 'LABLU', category: 'Platinum SR', type: 'SR', basePrice: 100 },
  { id: 'sr-p2', name: 'NAZMUL', category: 'Platinum SR', type: 'SR', basePrice: 100 },
  { id: 'sr-p3', name: 'ALOMGIR', category: 'Platinum SR', type: 'SR', basePrice: 100 },
  { id: 'sr-p4', name: 'NASIM', category: 'Platinum SR', type: 'SR', basePrice: 100 },

  { id: 'sr-d1', name: 'JOSIM SR', category: 'Diamond SR', type: 'SR', basePrice: 80 },
  { id: 'sr-d2', name: 'SHOHAG SR', category: 'Diamond SR', type: 'SR', basePrice: 80 },
  { id: 'sr-d3', name: 'SUMON JR', category: 'Diamond SR', type: 'SR', basePrice: 80 }, // As per user request
  { id: 'sr-d4', name: 'RONY', category: 'Diamond SR', type: 'SR', basePrice: 80 },

  { id: 'sr-g1', name: 'CHAYON', category: 'Gold SR', type: 'SR', basePrice: 70 },
  { id: 'sr-g2', name: 'SHAMIM', category: 'Gold SR', type: 'SR', basePrice: 70 },
  { id: 'sr-g3', name: 'SUMON SR', category: 'Gold SR', type: 'SR', basePrice: 70 },
  { id: 'sr-g4', name: 'SOIKOT', category: 'Gold SR', type: 'SR', basePrice: 70 },

  { id: 'sr-s1', name: 'H MASUD', category: 'Silver SR', type: 'SR', basePrice: 60 },
  { id: 'sr-s2', name: 'ANIS', category: 'Silver SR', type: 'SR', basePrice: 60 },
  { id: 'sr-s3', name: 'SAGOR SR', category: 'Silver SR', type: 'SR', basePrice: 60 },
  { id: 'sr-s4', name: 'AMIR SR', category: 'Silver SR', type: 'SR', basePrice: 60 },

  { id: 'sr-b1', name: 'KAKON', category: 'Bronze SR', type: 'SR', basePrice: 50 },
  { id: 'sr-b2', name: 'LOKKHON', category: 'Bronze SR', type: 'SR', basePrice: 50 },
  { id: 'sr-b3', name: 'MITHUN', category: 'Bronze SR', type: 'SR', basePrice: 50 },
  { id: 'sr-b4', name: 'SHAKIL', category: 'Bronze SR', type: 'SR', basePrice: 50 },

  // JR Players
  { id: 'jr-p1', name: 'MONIR', category: 'Platinum JR', type: 'JR', basePrice: 100 },
  { id: 'jr-p2', name: 'LITON', category: 'Platinum JR', type: 'JR', basePrice: 100 },
  { id: 'jr-p3', name: 'MEHEDI', category: 'Platinum JR', type: 'JR', basePrice: 100 },
  { id: 'jr-p4', name: 'SAGOR', category: 'Platinum JR', type: 'JR', basePrice: 100 },

  { id: 'jr-d1', name: 'WASIM', category: 'Diamond JR', type: 'JR', basePrice: 80 },
  { id: 'jr-d2', name: 'JOSIM', category: 'Diamond JR', type: 'JR', basePrice: 80 },
  { id: 'jr-d3', name: 'EMON', category: 'Diamond JR', type: 'JR', basePrice: 80 },
  { id: 'jr-d4', name: 'TITON', category: 'Diamond JR', type: 'JR', basePrice: 80 },

  { id: 'jr-g1', name: 'SHOHAG JR', category: 'Gold JR', type: 'JR', basePrice: 70 },
  { id: 'jr-g2', name: 'ROBIUL', category: 'Gold JR', type: 'JR', basePrice: 70 },
  { id: 'jr-g3', name: 'SOMRAT', category: 'Gold JR', type: 'JR', basePrice: 70 },
  { id: 'jr-g4', name: 'AMIR JR', category: 'Gold JR', type: 'JR', basePrice: 70 },

  { id: 'jr-s1', name: 'KAJOL', category: 'Silver JR', type: 'JR', basePrice: 60 },
  { id: 'jr-s2', name: 'NASIM', category: 'Silver JR', type: 'JR', basePrice: 60 },
  { id: 'jr-s3', name: 'HABIB', category: 'Silver JR', type: 'JR', basePrice: 60 },
  { id: 'jr-s4', name: 'KOSIM', category: 'Silver JR', type: 'JR', basePrice: 60 },

  { id: 'jr-b1', name: 'SUJON', category: 'Bronze JR', type: 'JR', basePrice: 50 },
  { id: 'jr-b2', name: 'JUWEL', category: 'Bronze JR', type: 'JR', basePrice: 50 },
  { id: 'jr-b3', name: 'MARUF', category: 'Bronze JR', type: 'JR', basePrice: 50 },
  { id: 'jr-b4', name: 'PITON', category: 'Bronze JR', type: 'JR', basePrice: 50 },
];

export const MIN_BASE_PRICE = 50;
export const TOTAL_PLAYERS_PER_TEAM = 10;
export const INITIAL_BUDGET = 1000;
