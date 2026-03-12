import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  Users, 
  DollarSign, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  LogOut, 
  Download, 
  ChevronRight,
  ShieldCheck,
  LayoutDashboard,
  Gavel,
  History,
  FileSpreadsheet,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, Team, Category, AuctionState } from './types';
import { 
  INITIAL_TEAMS, 
  INITIAL_PLAYERS, 
  CATEGORIES, 
  MIN_BASE_PRICE, 
  TOTAL_PLAYERS_PER_TEAM, 
  INITIAL_BUDGET 
} from './constants';

const STORAGE_KEY = 'nostalgic_cricket_auction_2026';

export default function App() {
  const [state, setState] = useState<AuctionState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return {
      players: INITIAL_PLAYERS,
      teams: INITIAL_TEAMS,
      currentUserTeamId: undefined
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleLogin = (id: string) => {
    setState(prev => ({ ...prev, currentUserTeamId: id }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUserTeamId: undefined }));
  };

  const resetAuction = () => {
    setState({
      players: INITIAL_PLAYERS,
      teams: INITIAL_TEAMS,
      currentUserTeamId: 'admin'
    });
  };

  const undoSale = (playerId: string) => {
    const player = state.players.find(p => p.id === playerId);
    if (!player || !player.soldTo) return;

    const teamId = player.soldTo;
    const soldPrice = player.soldPrice || 0;

    setState(prev => ({
      ...prev,
      players: prev.players.map(p => p.id === playerId ? { ...p, soldTo: undefined, soldPrice: undefined } : p),
      teams: prev.teams.map(t => t.id === teamId ? { 
        ...t, 
        budget: t.budget + soldPrice, 
        players: t.players.filter(id => id !== playerId) 
      } : t)
    }));
  };

  const updatePlayerBasePrice = (playerId: string, price: number) => {
    setState(prev => ({
      ...prev,
      players: prev.players.map(p => p.id === playerId ? { ...p, basePrice: price } : p)
    }));
  };

  const updateTeamBudget = (teamId: string, budget: number) => {
    setState(prev => ({
      ...prev,
      teams: prev.teams.map(t => t.id === teamId ? { ...t, budget } : t)
    }));
  };

  const updateCategoryBasePrice = (category: string, price: number) => {
    setState(prev => ({
      ...prev,
      players: prev.players.map(p => p.category === category && !p.soldTo ? { ...p, basePrice: price } : p)
    }));
  };

  const handlePurchase = (playerId: string, teamId: string, price: number) => {
    const player = state.players.find(p => p.id === playerId);
    const team = state.teams.find(t => t.id === teamId);

    if (!player || !team) return;

    // Validation
    if (player.soldTo) {
      alert('Player already sold!');
      return;
    }

    if (team.players.length >= TOTAL_PLAYERS_PER_TEAM) {
      alert('Team already has 10 players!');
      return;
    }

    const teamPlayers = state.players.filter(p => p.soldTo === teamId);
    if (teamPlayers.some(p => p.category === player.category)) {
      alert(`Team already has a player from ${player.category} category!`);
      return;
    }

    if (price < player.basePrice) {
      alert(`Bid cannot be lower than base price (${player.basePrice})!`);
      return;
    }

    const filledCategories = teamPlayers.map(p => p.category);
    const missingCategories = CATEGORIES.filter(cat => !filledCategories.includes(cat));
    const otherMissingCategories = missingCategories.filter(cat => cat !== player.category);
    
    let reserve = 0;
    otherMissingCategories.forEach(cat => {
      const unsoldInCat = state.players.filter(p => p.category === cat && !p.soldTo);
      const minPrice = unsoldInCat.length > 0 
        ? Math.min(...unsoldInCat.map(p => p.basePrice))
        : MIN_BASE_PRICE;
      reserve += minPrice;
    });

    const maxBidAllowed = team.budget - reserve;

    if (price > maxBidAllowed) {
      alert(`Bid exceeds maximum allowed bid (${maxBidAllowed})! You must reserve budget for remaining categories.`);
      return;
    }

    setState(prev => ({
      ...prev,
      players: prev.players.map(p => p.id === playerId ? { ...p, soldTo: teamId, soldPrice: price } : p),
      teams: prev.teams.map(t => t.id === teamId ? { 
        ...t, 
        budget: t.budget - price, 
        players: [...t.players, playerId] 
      } : t)
    }));
  };

  const exportToExcel = () => {
    const teamData = state.teams.flatMap(t => {
      const teamPlayers = state.players.filter(p => p.soldTo === t.id);
      return teamPlayers.map(p => ({
        'Team Name': t.name,
        'Player Name': p.name,
        'Category': p.category,
        'Type': p.type,
        'Sold Price': p.soldPrice,
        'Remaining Budget': t.budget
      }));
    });

    const unsoldData = state.players.filter(p => !p.soldTo).map(p => ({
      'Team Name': 'UNSOLD',
      'Player Name': p.name,
      'Category': p.category,
      'Type': p.type,
      'Sold Price': '-',
      'Remaining Budget': '-'
    }));

    const allData = [...teamData, ...unsoldData];
    
    // @ts-ignore
    const XLSX = window.XLSX;
    const ws = XLSX.utils.json_to_sheet(allData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Auction Results");
    
    XLSX.writeFile(wb, `nostalgic_auction_2026_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportData = () => {
    // ... (existing exportData logic)
    const data = {
      teams: state.teams.map(t => ({
        name: t.name,
        budget_remaining: t.budget,
        players: state.players.filter(p => p.soldTo === t.id).map(p => ({
          name: p.name,
          category: p.category,
          price: p.soldPrice
        }))
      })),
      unsold_players: state.players.filter(p => !p.soldTo).map(p => ({
        name: p.name,
        category: p.category,
        base_price: p.basePrice
      }))
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auction_results_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!state.currentUserTeamId) {
    return <LoginScreen teams={state.teams} onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 p-2 rounded-lg">
                <Trophy className="w-6 h-6 text-neutral-950" />
              </div>
              <span className="text-xl font-bold tracking-tight hidden sm:block">
                NOSTALGIC <span className="text-emerald-500">CRICKET</span> AUCTION 2026
              </span>
              <span className="text-xl font-bold tracking-tight sm:hidden">
                NCA <span className="text-emerald-500">2026</span>
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
                <Users className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-medium">
                  {state.currentUserTeamId === 'admin' ? 'Administrator' : state.teams.find(t => t.id === state.currentUserTeamId)?.name}
                </span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-neutral-400 hover:text-white"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state.currentUserTeamId === 'admin' ? (
          <AdminView 
            state={state} 
            onPurchase={handlePurchase} 
            onUndoSale={undoSale}
            onUpdatePrice={updatePlayerBasePrice}
            onUpdateTeamBudget={updateTeamBudget}
            onUpdateCategoryPrice={updateCategoryBasePrice}
            onExport={exportData}
            onExportExcel={exportToExcel}
            onReset={resetAuction}
          />
        ) : (
          <TeamView 
            teamId={state.currentUserTeamId} 
            state={state} 
            onExport={exportData}
            onExportExcel={exportToExcel}
          />
        )}
      </main>
    </div>
  );
}

function LoginScreen({ teams, onLogin }: { teams: Team[], onLogin: (id: string) => void }) {
  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex p-4 bg-emerald-500 rounded-2xl mb-4 shadow-lg shadow-emerald-500/20">
            <Trophy className="w-10 h-10 text-neutral-950" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            NOSTALGIC <span className="text-emerald-500">CRICKET</span>
          </h1>
          <p className="text-neutral-400 font-medium">PLAYER AUCTION 2026</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => onLogin('admin')}
            className="group relative flex items-center justify-between p-5 bg-neutral-900 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-neutral-800 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl group-hover:bg-emerald-500/20">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="text-left">
                <p className="font-bold text-white">Auctioneer Panel</p>
                <p className="text-xs text-neutral-500">Manage live bidding and players</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-700 group-hover:text-emerald-500" />
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5"></span></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-neutral-950 px-2 text-neutral-500">Team Dashboards</span></div>
          </div>

          {teams.map(team => (
            <button
              key={team.id}
              onClick={() => onLogin(team.id)}
              className="group relative flex items-center justify-between p-5 bg-neutral-900 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-neutral-800 transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/5 rounded-xl group-hover:bg-emerald-500/10">
                  <Users className="w-6 h-6 text-neutral-400 group-hover:text-emerald-500" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-white">{team.name}</p>
                  <p className="text-xs text-neutral-500">View squad and budget</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-700 group-hover:text-emerald-500" />
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function AdminView({ 
  state, 
  onPurchase, 
  onUndoSale, 
  onUpdatePrice, 
  onUpdateTeamBudget,
  onUpdateCategoryPrice,
  onExport, 
  onExportExcel, 
  onReset 
}: { 
  state: AuctionState, 
  onPurchase: (p: string, t: string, pr: number) => void,
  onUndoSale: (p: string) => void,
  onUpdatePrice: (p: string, pr: number) => void,
  onUpdateTeamBudget: (t: string, b: number) => void,
  onUpdateCategoryPrice: (c: string, p: number) => void,
  onExport: () => void,
  onExportExcel: () => void,
  onReset: () => void
}) {
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Management State
  const [mgmtTeamId, setMgmtTeamId] = useState('');
  const [mgmtBudget, setMgmtBudget] = useState<number>(0);
  const [mgmtCategory, setMgmtCategory] = useState('');
  const [mgmtCatPrice, setMgmtCatPrice] = useState<number>(0);

  const selectedPlayer = state.players.find(p => p.id === selectedPlayerId);
  const selectedTeam = state.teams.find(t => t.id === selectedTeamId);

  const maxBidAllowed = useMemo(() => {
    if (!selectedTeam) return 0;
    
    const teamPlayers = state.players.filter(p => p.soldTo === selectedTeam.id);
    const filledCategories = teamPlayers.map(p => p.category);
    const missingCategories = CATEGORIES.filter(cat => !filledCategories.includes(cat));
    
    const currentPlayerCategory = selectedPlayer?.category;
    const otherMissingCategories = currentPlayerCategory 
      ? missingCategories.filter(cat => cat !== currentPlayerCategory)
      : missingCategories.slice(1); // Fallback if no player selected

    let reserve = 0;
    otherMissingCategories.forEach(cat => {
      const unsoldInCat = state.players.filter(p => p.category === cat && !p.soldTo);
      const minPrice = unsoldInCat.length > 0 
        ? Math.min(...unsoldInCat.map(p => p.basePrice))
        : MIN_BASE_PRICE;
      reserve += minPrice;
    });

    return selectedTeam.budget - reserve;
  }, [selectedTeam, selectedPlayer, state.players]);

  useEffect(() => {
    if (selectedPlayer) {
      setBidAmount(selectedPlayer.basePrice);
    }
  }, [selectedPlayer]);

  const handleConfirm = () => {
    if (!selectedPlayerId || !selectedTeamId || bidAmount <= 0) {
      alert('Please select player, team and enter valid bid amount');
      return;
    }
    onPurchase(selectedPlayerId, selectedTeamId, bidAmount);
    setSelectedPlayerId('');
    setSelectedTeamId('');
    setBidAmount(0);
  };

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {state.teams.map(team => {
          const teamPlayers = state.players.filter(p => p.soldTo === team.id);
          const filledCategories = teamPlayers.map(p => p.category);
          const missingCategories = CATEGORIES.filter(cat => !filledCategories.includes(cat));
          
          let maxBid = 0;
          if (missingCategories.length > 0) {
            const minPrices = missingCategories.map(cat => {
              const unsoldInCat = state.players.filter(p => p.category === cat && !p.soldTo);
              return unsoldInCat.length > 0 
                ? Math.min(...unsoldInCat.map(p => p.basePrice))
                : MIN_BASE_PRICE;
            });
            
            const totalMinReserve = minPrices.reduce((a, b) => a + b, 0);
            const maxMinPrice = Math.max(...minPrices);
            maxBid = team.budget - (totalMinReserve - maxMinPrice);
          }
          
          return (
            <div key={team.id} className="bg-neutral-900 border border-white/10 p-4 rounded-2xl space-y-3">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-emerald-500">{team.name}</h3>
                <span className="text-xs font-mono text-neutral-500">{teamPlayers.length}/10</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Budget</p>
                  <p className="text-lg font-bold">৳{team.budget}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Max Bid</p>
                  <p className="text-lg font-bold text-amber-500">৳{maxBid}</p>
                </div>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500" 
                  style={{ width: `${(teamPlayers.length / 10) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Auction Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-neutral-900 border border-white/10 p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Gavel className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold">Live Auction Panel</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-widest mb-2">Select Player</label>
                <select 
                  value={selectedPlayerId}
                  onChange={(e) => setSelectedPlayerId(e.target.value)}
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="">Choose a player...</option>
                  {CATEGORIES.map(cat => (
                    <optgroup key={cat} label={cat}>
                      {state.players
                        .filter(p => p.category === cat && !p.soldTo)
                        .map(p => (
                          <option key={p.id} value={p.id}>{p.name} (Base: {p.basePrice})</option>
                        ))
                      }
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-widest mb-2">Select Team</label>
                <select 
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="">Choose a team...</option>
                  {state.teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-500 uppercase tracking-widest mb-2">Bid Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 font-bold">৳</span>
                    <input 
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(Number(e.target.value))}
                      className="w-full bg-neutral-800 border border-white/10 rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <button 
                    onClick={() => setBidAmount(prev => prev + 10)}
                    className="flex-1 bg-neutral-800 border border-white/10 rounded-xl py-3 font-bold hover:bg-neutral-700 transition-colors"
                  >
                    +10
                  </button>
                  <button 
                    onClick={() => setBidAmount(prev => Math.max(0, prev - 10))}
                    className="flex-1 bg-neutral-800 border border-white/10 rounded-xl py-3 font-bold hover:bg-neutral-700 transition-colors"
                  >
                    -10
                  </button>
                </div>
              </div>

              {selectedTeam && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-amber-500/80 font-medium uppercase">Max Bid Allowed</span>
                    <span className="font-bold text-amber-500">৳{maxBidAllowed}</span>
                  </div>
                  <p className="text-[10px] text-neutral-500 leading-tight">
                    Reserving budget for remaining categories based on their minimum available base prices.
                  </p>
                </div>
              )}

              <button 
                onClick={handleConfirm}
                disabled={!selectedPlayerId || !selectedTeamId || bidAmount > maxBidAllowed || bidAmount < (selectedPlayer?.basePrice || 0)}
                className="w-full bg-emerald-500 text-neutral-950 font-black py-4 rounded-xl hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 shadow-lg shadow-emerald-500/20"
              >
                CONFIRM PURCHASE
              </button>
            </div>
          </div>

          <div className="bg-neutral-900 border border-white/10 p-6 rounded-3xl space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-500" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={onExportExcel}
                className="flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/20 py-3 rounded-xl text-sm font-bold text-emerald-500 hover:bg-emerald-500/20 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Download Excel Report
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={onExport}
                  className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-3 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export JSON
                </button>
                <button 
                  onClick={() => setShowResetConfirm(true)}
                  className="flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/20 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-500/20 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  New Auction
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showResetConfirm && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-red-500/10 border border-red-500/20 p-6 rounded-3xl space-y-4"
              >
                <div className="flex items-center gap-3 text-red-500">
                  <XCircle className="w-5 h-5" />
                  <h3 className="font-bold">Reset Auction?</h3>
                </div>
                <p className="text-sm text-neutral-400">This will clear all sales and budgets. This action cannot be undone.</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => {
                      onReset();
                      setShowResetConfirm(false);
                    }}
                    className="bg-red-500 text-white py-2 rounded-xl text-sm font-bold hover:bg-red-600 transition-colors"
                  >
                    Yes, Reset
                  </button>
                  <button 
                    onClick={() => setShowResetConfirm(false)}
                    className="bg-white/5 border border-white/10 py-2 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Management Panel */}
          <div className="bg-neutral-900 border border-white/10 p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold">Auction Management</h2>
            </div>

            <div className="space-y-6">
              {/* Team Budget Update */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-widest">Update Team Budget</label>
                <div className="grid grid-cols-2 gap-2">
                  <select 
                    value={mgmtTeamId}
                    onChange={(e) => {
                      setMgmtTeamId(e.target.value);
                      const t = state.teams.find(team => team.id === e.target.value);
                      if (t) setMgmtBudget(t.budget);
                    }}
                    className="bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select Team</option>
                    {state.teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <input 
                    type="number"
                    value={mgmtBudget}
                    onChange={(e) => setMgmtBudget(Number(e.target.value))}
                    placeholder="New Budget"
                    className="bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button 
                  onClick={() => {
                    if (mgmtTeamId) {
                      onUpdateTeamBudget(mgmtTeamId, mgmtBudget);
                      alert('Budget updated successfully');
                    }
                  }}
                  disabled={!mgmtTeamId}
                  className="w-full bg-white/5 border border-white/10 py-2 rounded-xl text-xs font-bold hover:bg-white/10 disabled:opacity-50 transition-colors"
                >
                  Update Budget
                </button>
              </div>

              {/* Category Price Update */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-widest">Update Category Base Price</label>
                <div className="grid grid-cols-2 gap-2">
                  <select 
                    value={mgmtCategory}
                    onChange={(e) => setMgmtCategory(e.target.value)}
                    className="bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <input 
                    type="number"
                    value={mgmtCatPrice}
                    onChange={(e) => setMgmtCatPrice(Number(e.target.value))}
                    placeholder="New Base Price"
                    className="bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button 
                  onClick={() => {
                    if (mgmtCategory) {
                      onUpdateCategoryPrice(mgmtCategory, mgmtCatPrice);
                      alert(`Base price for ${mgmtCategory} updated`);
                    }
                  }}
                  disabled={!mgmtCategory}
                  className="w-full bg-white/5 border border-white/10 py-2 rounded-xl text-xs font-bold hover:bg-white/10 disabled:opacity-50 transition-colors"
                >
                  Update Category Price
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* ... (rest of the AdminView) */}

        {/* Player List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <Users className="w-5 h-5 text-emerald-500" />
                Player Pool
              </h2>
              <div className="flex gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-neutral-400">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span className="text-neutral-400">Sold</span>
                </div>
              </div>
            </div>
            
            <div className="max-h-[800px] overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {CATEGORIES.map(cat => (
                  <div key={cat} className="space-y-3">
                    <h3 className="text-xs font-black text-neutral-500 uppercase tracking-widest border-l-2 border-emerald-500 pl-2">{cat}</h3>
                    <div className="space-y-2">
                      {state.players.filter(p => p.category === cat).map(p => (
                        <div 
                          key={p.id} 
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                            p.soldTo 
                              ? 'bg-red-500/5 border-red-500/20 opacity-60' 
                              : 'bg-white/5 border-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                              p.soldTo ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'
                            }`}>
                              {p.type}
                            </div>
                            <div>
                              <p className="font-bold text-sm">{p.name}</p>
                              {p.soldTo ? (
                                <div className="flex items-center gap-2">
                                  <p className="text-[10px] text-red-500 font-medium uppercase">
                                    Sold to {state.teams.find(t => t.id === p.soldTo)?.name} for ৳{p.soldPrice}
                                  </p>
                                  <button 
                                    onClick={() => onUndoSale(p.id)}
                                    className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded border border-red-500/20 hover:bg-red-500/20 transition-colors"
                                  >
                                    Undo
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-neutral-500 uppercase">Base: ৳</span>
                                  <input 
                                    type="number"
                                    value={p.basePrice}
                                    onChange={(e) => onUpdatePrice(p.id, Number(e.target.value))}
                                    className="bg-transparent text-[10px] font-bold text-emerald-500 w-12 focus:outline-none"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          {p.soldTo ? (
                            <CheckCircle className="w-4 h-4 text-red-500" />
                          ) : (
                            <button 
                              onClick={() => setSelectedPlayerId(p.id)}
                              className="p-1.5 hover:bg-emerald-500/20 rounded-lg transition-colors group"
                            >
                              <ChevronRight className="w-4 h-4 text-neutral-600 group-hover:text-emerald-500" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamView({ teamId, state, onExport, onExportExcel }: { teamId: string, state: AuctionState, onExport: () => void, onExportExcel: () => void }) {
  const team = state.teams.find(t => t.id === teamId)!;
  const teamPlayers = state.players.filter(p => p.soldTo === teamId);
  const remainingPlayers = TOTAL_PLAYERS_PER_TEAM - teamPlayers.length;
  const maxBid = team.budget - ((remainingPlayers - 1) * MIN_BASE_PRICE);

  return (
    <div className="space-y-8">
      {/* Team Dashboard Header */}
      <div className="bg-neutral-900 border border-white/10 p-8 rounded-[2rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Trophy className="w-64 h-64 text-emerald-500" />
        </div>
        
        <div className="relative z-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 text-xs font-bold uppercase tracking-widest">
                Team Dashboard
              </div>
              <h1 className="text-5xl font-black tracking-tighter">{team.name}</h1>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={onExportExcel}
                className="flex items-center gap-2 bg-emerald-500 text-neutral-950 px-6 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-all active:scale-95"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Excel Report
              </button>
              <button 
                onClick={onExport}
                className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-all active:scale-95"
              >
                <Download className="w-5 h-5" />
                JSON
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-1">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Remaining Budget</p>
              <p className="text-3xl font-black text-white">৳{team.budget}</p>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-1">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Spent</p>
              <p className="text-3xl font-black text-emerald-500">৳{INITIAL_BUDGET - team.budget}</p>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-1">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Players Bought</p>
              <p className="text-3xl font-black text-white">{teamPlayers.length}<span className="text-neutral-600 text-xl">/10</span></p>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-2xl space-y-1">
              <p className="text-xs text-amber-500 font-bold uppercase tracking-widest">Max Bid Allowed</p>
              <p className="text-3xl font-black text-amber-500">৳{maxBid}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Squad List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <Users className="w-5 h-5 text-emerald-500" />
                Current Squad
              </h2>
            </div>
            <div className="p-6">
              {teamPlayers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teamPlayers.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 font-bold">
                          {p.type}
                        </div>
                        <div>
                          <p className="font-bold">{p.name}</p>
                          <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">{p.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-neutral-500 font-medium">Bought for</p>
                        <p className="font-black text-emerald-500">৳{p.soldPrice}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="inline-flex p-4 bg-white/5 rounded-full">
                    <UserPlus className="w-8 h-8 text-neutral-600" />
                  </div>
                  <p className="text-neutral-500 font-medium">No players bought yet. Wait for the auction to begin!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Checklist */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <LayoutDashboard className="w-5 h-5 text-emerald-500" />
                Category Status
              </h2>
            </div>
            <div className="p-6 space-y-3">
              {CATEGORIES.map(cat => {
                const isOwned = teamPlayers.some(p => p.category === cat);
                return (
                  <div 
                    key={cat} 
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isOwned ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-white/5 border-white/5'
                    }`}
                  >
                    <span className={`text-xs font-bold uppercase tracking-wider ${isOwned ? 'text-emerald-500' : 'text-neutral-500'}`}>
                      {cat}
                    </span>
                    {isOwned ? (
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-neutral-700"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
