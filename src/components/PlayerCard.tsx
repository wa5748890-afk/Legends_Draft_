import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player } from '../db';
import { sounds } from '../sound';

const flagMap: Record<string, string> = {
  "Portugal": "pt",
  "Netherlands": "nl",
  "Argentina": "ar",
  "Italy": "it",
  "Spain": "es",
  "France": "fr",
  "Brazil": "br",
  "Germany": "de",
  "England": "gb-eng",
  "Croatia": "hr",
  "Egypt": "eg",
  "Mexico": "mx",
  "South Korea": "kr",
  "Uruguay": "uy",
  "Belgium": "be",
  "Colombia": "co",
  "Morocco": "ma",
  "Senegal": "sn",
  "Japan": "jp",
  "USA": "us",
  "Chile": "cl",
  "Nigeria": "ng",
  "Cameroon": "cm"
};

const shirtMap: Record<string, string> = {
  "Portugal": "#8b0000",
  "Netherlands": "#e67300",
  "Argentina": "#75aadb",
  "Italy": "#0047AB",
  "Spain": "#C60B1E",
  "France": "#002395",
  "Brazil": "#FFDF00",
  "Germany": "#FFFFFF",
  "England": "#FFFFFF",
  "Croatia": "#FF0000",
  "Egypt": "#CE1126",
  "Mexico": "#006847",
  "South Korea": "#C60C30",
  "Uruguay": "#5CBFEB",
  "Belgium": "#E30613",
  "Colombia": "#FCD116",
  "Morocco": "#C1272D",
  "Senegal": "#FFFFFF",
  "Japan": "#000555",
  "USA": "#FFFFFF",
  "Chile": "#D52B1E",
  "Nigeria": "#008751",
  "Cameroon": "#007A5E"
};

const Flag = ({ country }: { country: string }) => {
  const code = flagMap[country];
  if (!code) return <span className="text-black text-[8px]">{country}</span>;
  return <img src={`https://flagcdn.com/w40/${code}.png`} alt={country} className="w-6 h-4 object-cover shadow-sm border border-black/20 rounded-[2px]" />;
}

const PlayerAvatarSmall = ({ name }: { name: string }) => {
  const isDarkHair = name.length % 2 === 0;
  const hairColor = isDarkHair ? '#3E2723' : '#FFD54F'; 
  const skinColor = name.length % 3 === 0 ? '#8D6E63' : '#FFE0B2'; 
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-end bg-blue-100">
      <div className="w-[80%] h-3 rounded-t-sm z-20" style={{ backgroundColor: hairColor }} />
      <div className="w-[70%] h-4 rounded-b-sm border-x border-b border-black/30 relative z-10" style={{ backgroundColor: skinColor }}>
         <div className="absolute top-1 left-1 w-0.5 h-0.5 bg-black rounded-full" />
         <div className="absolute top-1 right-1 w-0.5 h-0.5 bg-black rounded-full" />
         <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2 h-0.5 border-b border-black rounded-full" />
      </div>
    </div>
  )
}

interface PlayerCardProps {
  player: Player;
  onClick?: () => void;
  isChoice?: boolean;
  canPlace?: boolean;
  isBlind?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, onClick, isChoice = false, canPlace = true, isBlind = false }) => {
  let bgClass = 'bg-[#f0f0f0] border-gray-400';
  let rarityClass = 'from-gray-200 to-gray-400';
  
  if (!isBlind) {
    if (player.overall >= 95) {
       bgClass = 'bg-[#ffcdd2] border-[#e57373]';
       rarityClass = 'from-pink-300 to-pink-400';
    } else if (player.overall >= 90) {
       bgClass = 'bg-[#bbdefb] border-[#64b5f6]';
       rarityClass = 'from-blue-200 to-blue-400';
    } else if (player.overall >= 85) {
       bgClass = 'bg-[#fff9c4] border-[#ffd54f]';
       rarityClass = 'from-yellow-200 to-yellow-400';
    }
  } else {
    bgClass = 'bg-[#404040] border-[#202020]';
    rarityClass = 'from-gray-700 to-gray-900';
  }

  const shirtColor = player.country ? (shirtMap[player.country] || '#555') : '#555';

  return (
    <div className="relative group">
      <div 
        onClick={() => { 
          if(isChoice) {
             if(canPlace && onClick) {
                sounds.playSelect();
                onClick(); 
             } else {
                sounds.playError();
             }
          }
        }}
        className={`w-[110px] h-[150px] rounded-[12px] border-[4px] ${bgClass} bg-gradient-to-b ${rarityClass} flex flex-col items-center relative overflow-hidden transition-transform shadow-xl ${isChoice ? 'cursor-pointer hover:scale-105 hover:z-50' : ''}`}
      >
        <div className={`absolute top-1 left-2 font-black text-2xl ${isBlind ? 'text-white/30' : 'text-black/80'}`}>
           {isBlind ? '?' : player.overall}
        </div>
        
        <div className="absolute top-2 right-2 flex flex-col items-center gap-0.5">
           <div className="w-5 h-5 bg-white rounded-full border border-black/20 flex items-center justify-center overflow-hidden">
              {isBlind ? <div className="text-[10px] font-bold text-gray-400">?</div> : <PlayerAvatarSmall name={player.name} />}
           </div>
           <span className={`font-bold text-[10px] ${isBlind ? 'text-white/60' : 'text-black/80'}`}>{player.position}</span>
        </div>
        
        <div className="mt-8 flex flex-col items-center gap-1.5 w-full px-2 z-10">
           <Flag country={player.country || ''} />
           <div className="w-16 h-8 shadow-sm border border-black/10 rounded-sm" style={{ backgroundColor: shirtColor }} />
        </div>
        
        <div className={`mt-auto w-full flex items-center justify-center pb-2 pt-1 z-10 ${isBlind ? 'bg-black/50' : 'bg-white/50'}`}>
           <span className={`font-black text-[12px] uppercase truncate px-1 tracking-tight ${isBlind ? 'text-white/50' : 'text-black/90'}`}>
              {isBlind ? 'UNKNOWN' : player.name}
           </span>
        </div>
      </div>
      
      <AnimatePresence>
        {isChoice && !canPlace && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center rounded-[12px] pointer-events-none backdrop-blur-[1px]"
          >
            <span className="text-red-600 font-black text-[11px] text-center leading-tight border-2 border-red-600 bg-black/80 rotate-[-15deg] p-1 rounded shadow-lg uppercase">POSITION<br/>FILLED</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
