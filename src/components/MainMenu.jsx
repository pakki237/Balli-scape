import React, { useState } from 'react';
import { sound } from '../game/audio.js';

export default function MainMenu({ onStartGame, soundEnabled, onToggleSound }) {
  const [showOptions, setShowOptions] = useState(false);

  const handleSelect = (mode) => {
    sound.init();
    sound.playBounce();
    sound.startBGM(); 
    onStartGame(mode); // 'solo' or 'multi'
  };

  const handleToggleSfx = () => {
    sound.init();
    onToggleSound();
  };

  return (
    <div className="menu-container">
      {/* Decorative Pixel Grass & Trees */}
      <div className="menu-pixel-bg">
        <div className="menu-grass-pattern"></div>
        <img src="./assets/tree.png" alt="tree" className="menu-deco-tree tree-1" />
        <img src="./assets/tree.png" alt="tree" className="menu-deco-tree tree-2" />
        <img src="./assets/tree.png" alt="tree" className="menu-deco-tree tree-3" />
        <img src="./assets/tree.png" alt="tree" className="menu-deco-tree tree-4" />
      </div>

      {/* Main Arcade Card */}
      <div className="menu-card">
        <div className="title-section">
          <div className="ball-badge-row">
            <span className="pixel-ball blue-ball"></span>
            <span className="vs-tag">ESCAPE</span>
            <span className="pixel-ball red-ball"></span>
          </div>
          <h1 className="game-main-title">BALLI-SCAPE</h1>
          <p className="game-subtitle">★ 8-BIT RETRO SLINGSHOT ★</p>
        </div>

        {/* 3 Main Buttons: PLAY, MULTIPLAYER, OPTIONS */}
        <div className="menu-buttons-list">
          <button
            className="menu-pixel-btn btn-play"
            onClick={() => handleSelect('solo')}
          >
            ▶ PLAY
          </button>

          <button
            className="menu-pixel-btn btn-multiplayer"
            onClick={() => handleSelect('multi')}
          >
            ⚔ MULTIPLAYER
          </button>

          <button
            className="menu-pixel-btn btn-options"
            onClick={() => {
              sound.init();
              sound.playBounce();
              setShowOptions(true);
            }}
          >
            ⚙ OPTIONS
          </button>
        </div>

        <div className="menu-footer-hint">
          AIM • PULL BACK • REACH FINISH
        </div>
      </div>

      {/* Options Popup Modal */}
      {showOptions && (
        <div className="options-modal-overlay">
          <div className="options-card">
            <h2 className="options-title">⚙ OPTIONS</h2>

            <div className="options-setting-row">
              <span className="setting-label">SOUND SFX:</span>
              <button
                className={`toggle-sfx-btn ${soundEnabled ? 'sfx-on' : 'sfx-off'}`}
                onClick={handleToggleSfx}
              >
                {soundEnabled ? '🔊 ON' : '🔇 OFF'}
              </button>
            </div>

            <p className="options-hint">
              TOGGLE PROCEDURAL 8-BIT SOUND EFFECTS
            </p>

            <button
              className="menu-pixel-btn btn-close-options"
              onClick={() => {
                sound.init();
                sound.playBounce();
                setShowOptions(false);
              }}
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
