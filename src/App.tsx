/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Menu, GameMode } from './components/Menu';
import { GameBoard } from './components/Game';

export default function App() {
  const [mode, setMode] = useState<GameMode | 'MENU'>('MENU');

  if (mode === 'MENU') {
     return <Menu onSelect={setMode} />;
  }

  return <GameBoard mode={mode} onExit={() => setMode('MENU')} />;
}

