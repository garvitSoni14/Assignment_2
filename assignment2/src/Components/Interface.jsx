import React from 'react';
import GridWave from './GridWave'; // assuming you move GridWave to separate file
import './Interface.css';

export default function Interface() {
  return (
    <div className="game-container">
      {/* Top HUD */}
      <div className="hud top">
        <div className="status">SCORE: 0000</div>
        <div className="status">LEVEL: 1</div>
        <div className="status">LIVES: 3</div>
      </div>

      {/* Main Grid */}
      <div className="grid-wrapper">
        <GridWave cols={20} rows={15} speed={10} />
      </div>

      {/* Bottom HUD / Controls */}
      <div className="hud bottom">
        <div className="control">MOVE: ← ↑ → ↓</div>
        <div className="control">ACTION: SPACE</div>
      </div>
    </div>
  );
}
