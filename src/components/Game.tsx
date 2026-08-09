import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, Team, teamsDB } from '../db';
import { PlayerCard } from './PlayerCard';
import { sounds } from '../sound';
import { GameMode } from './Menu';

const fieldRows = [
  [{ pos: 'LW', idx: 0 }, { pos: 'ST', idx: 1 }, { pos: 'RW', idx: 2 }],
  [{ pos: 'LM', idx: 3 }, { pos: 'CM', idx: 4 }, { pos: 'RM', idx: 5 }],
  [{ pos: 'LB', idx: 6 }, { pos: 'CB', idx: 7 }, { pos: 'CB', idx: 8 }, { pos: 'RB', idx: 9 }],
  [{ pos: 'GK', idx: 10 }]
];

const posMap: Record<string, number> = {
  'LW': 0, 'ST': 1, 'RW': 2,
  'LM': 3, 'CM': 4, 'RM': 5,
  'LB': 6, 'RB': 9, 'GK': 10
};

interface GameProps {
  mode: GameMode;
  onExit: () => void;
}

export function GameBoard({ mode, onExit }: GameProps) {
  const initialRolls = mode === 'HARDCORE' ? 11 : (mode === 'SPEED' ? 999 : 15);
  const [rollsLeft, setRollsLeft] = useState(initialRolls);
  const [isRolling, setIsRolling] = useState(false);
  const [currentTeam, setCurrentTeam] = useState<{country: string, year: number} | null>(null);
  const [choices, setChoices] = useState<Player[]>([]);
  const [squad, setSquad] = useState<(Player | null)[]>(Array(11).fill(null));
  
  const [timeLeft, setTimeLeft] = useState(mode === 'SPEED' ? 60 : null);
  const [opponentSquad, setOpponentSquad] = useState<Player[] | null>(null);
  const [cheatCode, setCheatCode] = useState('');

  // Timer for speed mode
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || isComplete) return;
    const timer = setInterval(() => setTimeLeft(prev => prev! - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const checkCanPlace = (pos: string) => {
    if (pos === 'CB') return !squad[7] || !squad[8];
    const idx = posMap[pos];
    return !squad[idx];
  };

  const selectPlayer = (player: Player) => {
    setSquad(prev => {
       const next = [...prev];
       if (player.position === 'CB') {
          if (!next[7]) next[7] = player;
          else if (!next[8]) next[8] = player;
       } else {
          const idx = posMap[player.position];
          next[idx] = player;
       }
       return next;
    });
    setChoices([]);
    setCurrentTeam(null);
  };

  const handleRoll = () => {
    sounds.init();
    if (rollsLeft <= 0 && mode !== 'SPEED') return;
    if (mode !== 'SPEED') setRollsLeft(prev => prev - 1);
    
    setIsRolling(true);
    setChoices([]);

    let count = 0;
    const interval = setInterval(() => {
       sounds.playTick();
       const randomTeam = teamsDB[Math.floor(Math.random() * teamsDB.length)];
       setCurrentTeam({ country: randomTeam.country, year: randomTeam.year });
       count++;
       if (count > 12) {
          clearInterval(interval);
          setIsRolling(false);
          sounds.playSelect();
          
          let selectedPlayers: Player[] = [];
          if (cheatCode === 'Renad2011') {
             const allPlayers = teamsDB.flatMap(t => t.players.map(p => ({...p, country: t.country, year: t.year})));
             const allPositions = [...Object.keys(posMap), 'CB'];
             const missingPos = allPositions.filter(pos => checkCanPlace(pos));
             const targetPos = missingPos.sort(() => 0.5 - Math.random()).slice(0, 4);
             
             selectedPlayers = targetPos.map(pos => {
                const playersForPos = allPlayers.filter(p => p.position === pos).sort((a,b) => (b.overall || 0) - (a.overall || 0));
                return playersForPos[0];
             }).filter(Boolean) as Player[];
             
             const bestOverall = allPlayers.sort((a,b) => (b.overall || 0) - (a.overall || 0));
             let i = 0;
             while(selectedPlayers.length < 4 && i < bestOverall.length) {
                if (!selectedPlayers.some(p => p.name === bestOverall[i].name)) {
                   selectedPlayers.push(bestOverall[i]);
                }
                i++;
             }
             setCurrentTeam({ country: selectedPlayers[0].country || 'un', year: selectedPlayers[0].year || 2024 });
          } else {
             const allPlayers = teamsDB.flatMap(t => t.players.map(p => ({...p, country: t.country, year: t.year})));
             const missingPosPlayers = allPlayers.filter(p => checkCanPlace(p.position));
             selectedPlayers = missingPosPlayers.sort(() => 0.5 - Math.random()).slice(0, 4);
             if (selectedPlayers.length > 0) {
                 setCurrentTeam({ country: selectedPlayers[0].country || 'un', year: selectedPlayers[0].year || 2024 });
             } else {
                 setCurrentTeam(null);
             }
          }
          
          selectedPlayers = selectedPlayers.map(p => ({
             ...p,
             id: Math.random().toString()
          }));
          setChoices(selectedPlayers);
       }
    }, 60);
  };

  const restart = () => {
    sounds.init();
    setRollsLeft(initialRolls);
    setSquad(Array(11).fill(null));
    setChoices([]);
    setCurrentTeam(null);
    setIsRolling(false);
    setTimeLeft(mode === 'SPEED' ? 60 : null);
    setOpponentSquad(null);
  };

  const calculateOverall = (team: (Player | null)[]) => {
    const filled = team.filter(p => p !== null) as Player[];
    if (filled.length === 0) return 0;
    let sum = filled.reduce((acc, p) => acc + (p.overall || 0), 0);
    
    if (mode === 'CHEMISTRY') {
       const countryCounts: Record<string, number> = {};
       filled.forEach(p => {
          if (p.country) countryCounts[p.country] = (countryCounts[p.country] || 0) + 1;
       });
       let chemBonus = 0;
       Object.values(countryCounts).forEach(count => {
          if (count > 1) chemBonus += count * 2; // +2 for each player sharing a country
       });
       sum += chemBonus;
    }
    
    return Math.round(sum / team.length);
  };

  const myOverall = calculateOverall(squad);
  const oppOverall = opponentSquad ? calculateOverall(opponentSquad) : 0;

  const isComplete = squad.every(p => p !== null);
  const hasPlaceableChoices = choices.some(p => checkCanPlace(p.position));
  const isGameOver = (rollsLeft === 0 && !isComplete && !hasPlaceableChoices && mode !== 'SPEED') || (mode === 'SPEED' && timeLeft === 0 && !isComplete);

  useEffect(() => {
     if (isComplete) {
        setChoices([]);
        setCurrentTeam(null);
        
        if (mode === 'VERSUS' && !opponentSquad) {
           // Generate random bot squad
           setTimeout(() => {
              const botSquad: Player[] = [];
              const posList = ['LW', 'ST', 'RW', 'LM', 'CM', 'RM', 'LB', 'CB', 'CB', 'RB', 'GK'];
              posList.forEach(pos => {
                 let playerFound = false;
                 while(!playerFound) {
                    const rTeam = teamsDB[Math.floor(Math.random() * teamsDB.length)];
                    const p = rTeam.players.find(x => x.position === pos);
                    if (p) {
                       botSquad.push({...p, country: rTeam.country, year: rTeam.year});
                       playerFound = true;
                    }
                 }
              });
              setOpponentSquad(botSquad);
           }, 1000);
        }
     }
  }, [isComplete, mode, opponentSquad]);

  let matchResult = null;
  if (isComplete && mode === 'VERSUS' && opponentSquad) {
     if (myOverall > oppOverall) matchResult = 'WIN';
     else if (myOverall < oppOverall) matchResult = 'LOSS';
     else matchResult = 'DRAW';
  }

  return (
    <div 
      className="min-h-screen flex relative overflow-hidden font-sans select-none" 
      style={{ 
         backgroundColor: '#4ade80',
         backgroundImage: 'radial-gradient(circle, #22c55e 10%, transparent 10%), radial-gradient(circle, #22c55e 10%, transparent 10%)', 
         backgroundSize: '24px 24px', 
         backgroundPosition: '0 0, 12px 12px' 
      }}
    >
      {/* Left Control Panel */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-40">
        
        <div className="bg-black/40 p-4 rounded-xl mb-4 border border-white/20 shadow-lg text-center backdrop-blur-md">
           <h2 className="text-white font-black text-2xl italic uppercase">{
              mode === 'CLASSIC' ? 'كلاسيك' : 
              mode === 'VERSUS' ? 'مواجهة' : 
              mode === 'SPEED' ? 'تحدي السرعة' : 
              mode === 'HARDCORE' ? 'هاردكور' : 
              mode === 'CHEMISTRY' ? 'التناغم' : 
              'درافت أعمى'
           }</h2>
           {mode === 'CHEMISTRY' && <p className="text-green-300 text-xs font-bold leading-tight mt-1">نفس البلد = زيادة التناغم</p>}
        </div>

        {mode !== 'SPEED' ? (
          <div className="text-[#6aff6a] font-black text-sm italic drop-shadow-[0_1px_1px_rgba(0,0,0,1)] uppercase -mb-1" dir="rtl">{rollsLeft} متبقية</div>
        ) : (
          <div className="text-[#ff3b30] font-black text-2xl italic drop-shadow-[0_1px_1px_rgba(0,0,0,1)] uppercase -mb-1" dir="rtl">
             {timeLeft} ثانية
          </div>
        )}
        
        <button 
          onClick={handleRoll} 
          disabled={(rollsLeft <= 0 && mode !== 'SPEED') || isRolling || isComplete || (mode === 'SPEED' && timeLeft === 0)} 
          className="w-56 h-20 bg-[#3a8b44] border-4 border-black rounded flex items-center justify-center text-white font-black text-4xl hover:bg-[#45a04f] active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ boxShadow: 'inset 0 4px 0 rgba(255,255,255,0.2)' }}
        >
          <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">{choices.length > 0 ? 'إعادة لف' : 'لف'}</span>
        </button>
        
        <div className="w-56 h-16 bg-black border-4 border-black rounded flex shadow-lg overflow-hidden relative">
          <div className="absolute inset-0 border-[3px] border-[#3b82f6] pointer-events-none rounded-[1px]" />
          {currentTeam ? (
            <>
              <div className="w-[35%] flex items-center justify-center border-r-2 border-gray-600 bg-[#1a1a1a]">
                <img src={`https://flagcdn.com/w80/${
                  {
                    "Portugal": "pt", "Netherlands": "nl", "Argentina": "ar", "Italy": "it", 
                    "Spain": "es", "France": "fr", "Brazil": "br", "Germany": "de", 
                    "England": "gb-eng", "Croatia": "hr", "Egypt": "eg", "Mexico": "mx", 
                    "South Korea": "kr", "Uruguay": "uy", "Belgium": "be", "Colombia": "co",
                    "Morocco": "ma", "Senegal": "sn", "Japan": "jp", "USA": "us", 
                    "Chile": "cl", "Nigeria": "ng", "Cameroon": "cm"
                  }[currentTeam.country] || "un"
                }.png`} alt={currentTeam.country} className="w-10 h-7 object-cover shadow border border-white/20" />
              </div>
              <div className="w-[65%] flex items-center justify-center bg-[#1a1a1a]">
                <span className="text-white font-black text-3xl">{currentTeam.year}</span>
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-center bg-[#1a1a1a]">
               <span className="text-gray-600 font-black text-3xl">---</span>
            </div>
          )}
        </div>
        
        <button onClick={restart} className="w-56 h-12 bg-black border-4 border-black rounded text-white font-black text-xl hover:bg-gray-900 active:scale-95 transition-transform mt-2 relative">
          <div className="absolute inset-0 border-[3px] border-[#3b82f6] pointer-events-none rounded-[1px]" />
          إعادة
        </button>
        <button onClick={onExit} className="w-56 h-12 bg-black border-4 border-black rounded text-white font-black text-xl hover:bg-gray-900 active:scale-95 transition-transform mt-1 relative">
          <div className="absolute inset-0 border-[3px] border-[#ef4444] pointer-events-none rounded-[1px]" />
          خروج
        </button>

        <input
          type="text"
          value={cheatCode}
          onChange={(e) => setCheatCode(e.target.value)}
          placeholder="بحث..."
          className="w-56 h-10 bg-black/40 border border-white/20 rounded mt-4 text-white px-3 text-right placeholder:text-white/50 focus:outline-none focus:border-white/50"
          dir="rtl"
        />
      </div>

      {/* Choice Cards Popup */}
      <AnimatePresence>
        {choices.length > 0 && !isRolling && !isComplete && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, x: -20 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            exit={{ scale: 0.8, opacity: 0, x: -20 }}
            className="absolute left-[360px] top-1/2 -translate-y-1/2 grid grid-cols-2 gap-4 z-50 bg-black/40 p-5 rounded-2xl backdrop-blur-md border border-white/20 shadow-2xl"
          >
             {choices.map((player) => (
                <PlayerCard 
                  key={player.id} 
                  player={player} 
                  onClick={() => selectPlayer(player)} 
                  isChoice={true} 
                  canPlace={checkCanPlace(player.position)}
                  isBlind={mode === 'BLIND'}
                />
             ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Field - Player Squad */}
      <div className={`flex-1 h-full flex flex-col items-center justify-center relative z-10 ${mode === 'VERSUS' ? 'pl-[250px]' : 'pl-[450px]'} pb-10 pt-10`}>
        <div className="text-white font-black text-6xl mb-6 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] text-center tracking-tight" dir="rtl">
          التقييم {myOverall}
        </div>
        
        <div className={`flex flex-col ${mode === 'VERSUS' ? 'gap-6 scale-75' : 'gap-10'} items-center w-full max-w-4xl`}>
           {fieldRows.map((row, rIdx) => (
             <div key={rIdx} className={`flex justify-center ${mode === 'VERSUS' ? 'gap-10' : 'gap-20'} w-full`}>
                {row.map(slot => (
                   <div key={slot.idx} className="relative flex justify-center w-[100px]">
                      {squad[slot.idx] ? (
                        <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                           <PlayerCard player={squad[slot.idx]!} isChoice={false} />
                        </motion.div>
                      ) : (
                        <div className="w-[100px] h-[140px] rounded-[12px] border-4 border-white/30 bg-black/20 flex items-center justify-center shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                          <span className="text-white/40 font-black text-3xl drop-shadow-md">{slot.pos}</span>
                        </div>
                      )}
                   </div>
                ))}
             </div>
           ))}
        </div>
      </div>
      
      {/* Versus Mode - Opponent Field */}
      {mode === 'VERSUS' && opponentSquad && (
         <motion.div 
           initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
           className="flex-1 h-full flex flex-col items-center justify-center relative z-10 pr-10 pb-10 pt-10 border-l-4 border-dashed border-white/30 bg-black/20"
         >
            <div className="text-red-400 font-black text-6xl mb-6 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] text-center tracking-tight" dir="rtl">
              التقييم {oppOverall}
            </div>
            <div className="flex flex-col gap-6 items-center w-full max-w-4xl scale-75">
               {fieldRows.map((row, rIdx) => (
                 <div key={rIdx} className="flex justify-center gap-10 w-full">
                    {row.map(slot => (
                       <div key={slot.idx} className="relative flex justify-center w-[100px]">
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: slot.idx * 0.1 }}>
                             <PlayerCard player={opponentSquad[slot.idx]!} isChoice={false} />
                          </motion.div>
                       </div>
                    ))}
                 </div>
               ))}
            </div>
         </motion.div>
      )}

      {/* Game Over / Complete Overlays */}
      <AnimatePresence>
        {isComplete && mode !== 'VERSUS' && (
          <motion.div 
             initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} 
             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/90 px-16 py-10 rounded-3xl border-8 border-yellow-400 z-[100] text-center shadow-[0_0_80px_rgba(250,204,21,0.6)] backdrop-blur-sm"
          >
             <h2 className="text-6xl font-black text-yellow-400 mb-6 drop-shadow-lg">اكتملت التشكيلة!</h2>
             <p className="text-4xl text-white font-black mb-8 drop-shadow-md">التقييم النهائي: <span className="text-green-400">{myOverall}</span></p>
             <button onClick={restart} className="px-10 py-4 bg-green-500 text-white font-black text-3xl rounded-xl hover:bg-green-400 transition-colors shadow-lg active:scale-95 border-b-4 border-green-700">العب مرة أخرى</button>
          </motion.div>
        )}
        
        {isComplete && mode === 'VERSUS' && opponentSquad && (
          <motion.div 
             initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.5, type: 'spring' }}
             className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/90 px-20 py-12 rounded-3xl border-8 z-[100] text-center backdrop-blur-sm ${matchResult === 'WIN' ? 'border-green-500 shadow-[0_0_100px_rgba(34,197,94,0.6)]' : matchResult === 'LOSS' ? 'border-red-600 shadow-[0_0_100px_rgba(220,38,38,0.6)]' : 'border-yellow-400 shadow-[0_0_100px_rgba(250,204,21,0.6)]'}`}
          >
             <h2 className={`text-8xl font-black mb-6 drop-shadow-lg uppercase italic tracking-tighter ${matchResult === 'WIN' ? 'text-green-500' : matchResult === 'LOSS' ? 'text-red-500' : 'text-yellow-400'}`}>
                {matchResult === 'WIN' ? 'أنت فزت!' : matchResult === 'LOSS' ? 'لقد خسرت!' : 'تعادل!'}
             </h2>
             <div className="flex items-center justify-center gap-10 mb-8 text-white font-black text-4xl">
                 <span className="text-green-400">{myOverall}</span>
                 <span className="text-gray-500 text-2xl">ضد</span>
                 <span className="text-red-400">{oppOverall}</span>
             </div>
             <button onClick={restart} className="px-12 py-5 bg-blue-600 text-white font-black text-3xl rounded-xl hover:bg-blue-500 transition-colors shadow-lg active:scale-95 border-b-4 border-blue-800">إعادة المباراة</button>
          </motion.div>
        )}
        
        {isGameOver && (
          <motion.div 
             initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} 
             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/90 px-16 py-10 rounded-3xl border-8 border-red-600 z-[100] text-center shadow-[0_0_80px_rgba(220,38,38,0.6)] backdrop-blur-sm"
          >
             <h2 className="text-6xl font-black text-red-500 mb-6 drop-shadow-lg">نهاية اللعبة</h2>
             <p className="text-3xl text-white font-bold mb-8">
                {mode === 'SPEED' ? 'انتهى الوقت!' : 'لقد نفذت لفاتك!'}
             </p>
             <button onClick={restart} className="px-10 py-4 bg-red-600 text-white font-black text-3xl rounded-xl hover:bg-red-500 transition-colors shadow-lg active:scale-95 border-b-4 border-red-800">حاول مرة أخرى</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
