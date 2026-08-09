import React from 'react';
import { motion } from 'motion/react';
import { sounds } from '../sound';

export type GameMode = 'CLASSIC' | 'VERSUS' | 'SPEED' | 'HARDCORE' | 'CHEMISTRY' | 'BLIND';

interface MenuProps {
  onSelect: (mode: GameMode) => void;
}

export function Menu({ onSelect }: MenuProps) {
  const modes = [
    { id: 'CLASSIC', name: 'كلاسيك', desc: 'ابني تشكيلتك بـ 15 لفة.', color: 'from-blue-400 to-blue-600' },
    { id: 'VERSUS', name: 'مواجهة', desc: 'ابني تشكيلة وواجه خصم ذكاء اصطناعي!', color: 'from-red-400 to-red-600' },
    { id: 'SPEED', name: 'تحدي السرعة', desc: '60 ثانية. لفات غير محدودة. كن سريعاً!', color: 'from-yellow-400 to-orange-500' },
    { id: 'HARDCORE', name: 'هاردكور', desc: '11 لفة فقط. غير مسموح بالخطأ.', color: 'from-purple-500 to-gray-800' },
    { id: 'CHEMISTRY', name: 'التناغم', desc: 'لاعبين من نفس البلد يزيدون التقييم.', color: 'from-green-400 to-emerald-600' },
    { id: 'BLIND', name: 'درافت أعمى', desc: 'الطاقات والوجوه مخفية حتى تختار!', color: 'from-gray-600 to-black' }
  ];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center font-sans relative overflow-hidden" dir="rtl">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      
      <motion.h1 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-7xl font-black text-white mb-12 drop-shadow-[0_4px_4px_rgba(0,0,0,1)] uppercase italic tracking-tighter"
      >
        اختر المود
      </motion.h1>

      <div className="flex gap-6 flex-wrap justify-center max-w-5xl z-10 px-4">
        {modes.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => { sounds.playSelect(); onSelect(m.id as GameMode); }}
            className={`w-64 h-80 rounded-2xl bg-gradient-to-br ${m.color} p-1 cursor-pointer hover:scale-105 active:scale-95 transition-transform shadow-[0_10px_20px_rgba(0,0,0,0.5)] group relative`}
          >
            <div className="w-full h-full bg-black/40 rounded-xl flex flex-col items-center justify-center p-6 text-center border-2 border-white/20 group-hover:bg-black/20 transition-colors">
              <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md italic">{m.name}</h2>
              <p className="text-white/80 font-bold text-sm drop-shadow-sm">{m.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
