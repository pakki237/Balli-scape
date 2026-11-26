import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT, LEVELS, PHYSICS } from '../game/constants.js';
import {
  drawGrassBackground,
  drawTrees,
  drawTrackPath,
  drawStartZone,
  drawCheckeredFinish,
  drawWalls,
  drawSprings,
  drawHearts,
  drawSpikes,
  drawPlayerBall,
  drawTrajectory,
  drawParticles
} from '../game/renderer.js';
import {
  updatePlayerMovement,
  updateParticles,
  resetPlayer,
  checkSpringCollisions,
  checkHeartCollisions,
  checkSpikeCollisions,
  checkFinishCollision,
  resolvePlayerVsPlayer,
  createPixelExplosion
} from '../game/physics.js';
import { sound } from '../game/audio.js';

export default function GameCanvas({ mode = 'solo', onBackToMenu }) {
  const isMultiplayer = mode === 'multi';

  const canvasRef = useRef(null);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [activeTurn, setActiveTurn] = useState(1); // 1 = P1 (Blue), 2 = P2 (Red)
  const [p1Score, setP1Score] = useState({ shots: 0, resets: 0, hasHeart: false, finished: false });
  const [p2Score, setP2Score] = useState({ shots: 0, resets: 0, hasHeart: false, finished: false });
  const [gameResult, setGameResult] = useState(null); // { winner: 1|2|'draw'|'solo', title: '', desc: '' }
  const [soundEnabled, setSoundEnabled] = useState(sound.enabled);

  const levelRef = useRef(JSON.parse(JSON.stringify(LEVELS[1])));

  // Simulation State
  const simRef = useRef({
    p1: {
      id: 1,
      name: 'P1 (BLUE)',
      x: LEVELS[1].startPoint.x,
      y: LEVELS[1].startPoint.y,
      radius: PHYSICS.radius,
      vx: 0,
      vy: 0,
      isMoving: false,
      color: '#38bdf8',
      outlineColor: '#0284c7',
      hasHeart: false,
      invulnerableFrames: 0,
      hasFinished: false,
      shots: 0,
      resets: 0
    },
    p2: {
      id: 2,
      name: 'P2 (RED)',
      x: LEVELS[1].startPoint.x,
      y: LEVELS[1].startPoint.y + 4,
      radius: PHYSICS.radius,
      vx: 0,
      vy: 0,
      isMoving: false,
      color: '#ef4444',
      outlineColor: '#991b1b',
      hasHeart: false,
      invulnerableFrames: 0,
      hasFinished: false,
      shots: 0,
      resets: 0
    },
    activeTurn: 1,
    turnInProgress: false,
    drag: {
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0
    },
    particles: [],
    gameTime: 0,
    gameOver: false
  });

  const syncReactState = useCallback(() => {
    const sim = simRef.current;
    setP1Score({
      shots: sim.p1.shots,
      resets: sim.p1.resets,
      hasHeart: sim.p1.hasHeart,
      finished: sim.p1.hasFinished
    });
    if (isMultiplayer) {
      setP2Score({
        shots: sim.p2.shots,
        resets: sim.p2.resets,
        hasHeart: sim.p2.hasHeart,
        finished: sim.p2.hasFinished
      });
      setActiveTurn(sim.activeTurn);
    }
  }, [isMultiplayer]);

  const loadLevel = useCallback((lvlId) => {
    const raw = LEVELS[lvlId] || LEVELS[1];
    levelRef.current = JSON.parse(JSON.stringify(raw));
    setCurrentLevel(lvlId);

    const sim = simRef.current;
    sim.gameOver = false;
    sim.turnInProgress = false;
    sim.activeTurn = 1;
    sim.particles = [];

    // Reset P1
    sim.p1.shots = 0;
    sim.p1.resets = 0;
    sim.p1.hasHeart = false;
    sim.p1.invulnerableFrames = 0;
    sim.p1.hasFinished = false;
    resetPlayer(sim.p1, levelRef.current.startPoint);

    // Reset P2 (if multiplayer)
    if (isMultiplayer) {
      sim.p2.shots = 0;
      sim.p2.resets = 0;
      sim.p2.hasHeart = false;
      sim.p2.invulnerableFrames = 0;
      sim.p2.hasFinished = false;
      resetPlayer(sim.p2, {
        x: levelRef.current.startPoint.x,
        y: levelRef.current.startPoint.y + 4
      });
    }

    setGameResult(null);
    syncReactState();
  }, [isMultiplayer, syncReactState]);

  const checkGameOverCondition = useCallback(() => {
    const sim = simRef.current;
    if (sim.gameOver) return;

    if (!isMultiplayer) {
      // Solo Mode Game Over
      if (sim.p1.hasFinished) {
        sim.gameOver = true;
        setGameResult({
          winner: 'solo',
          title: currentLevel === 1 ? 'STAGE 1 CLEAR! 🏆' : 'STAGE 2 CLEAR! 🏆',
          desc: `You escaped with ${sim.p1.shots} drags and ${sim.p1.resets} resets!`
        });
      }
      return;
    }

    // Multiplayer Mode Game Over
    if (sim.p1.hasFinished || sim.p2.hasFinished) {
      sim.gameOver = true;

      const p1S = sim.p1.shots;
      const p2S = sim.p2.shots;

      if (sim.p1.hasFinished && !sim.p2.hasFinished) {
        setGameResult({
          winner: 1,
          title: 'PLAYER 1 (BLUE) WINS! 🏆',
          desc: `P1 reached finish in ${p1S} drags! P2 had ${p2S} drags.`
        });
      } else if (sim.p2.hasFinished && !sim.p1.hasFinished) {
        setGameResult({
          winner: 2,
          title: 'PLAYER 2 (RED) WINS! 🏆',
          desc: `P2 reached finish in ${p2S} drags! P1 had ${p1S} drags.`
        });
      } else {
        if (p1S < p2S) {
          setGameResult({
            winner: 1,
            title: 'PLAYER 1 (BLUE) WINS! 🏆',
            desc: `P1 finished with fewer drags (${p1S} vs ${p2S})!`
          });
        } else if (p2S < p1S) {
          setGameResult({
            winner: 2,
            title: 'PLAYER 2 (RED) WINS! 🏆',
            desc: `P2 finished with fewer drags (${p2S} vs ${p1S})!`
          });
        } else {
          setGameResult({
            winner: 'draw',
            title: "IT'S A DRAW! 🤝",
            desc: `Both players finished with exactly ${p1S} drags!`
          });
        }
      }
    }
  }, [isMultiplayer, currentLevel]);

  const handleManualReset = () => {
    sound.init();
    loadLevel(currentLevel);
  };

  const toggleSound = () => {
    sound.init();
    sound.enabled = !soundEnabled;
    setSoundEnabled(sound.enabled);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    let animId;

    const gameLoop = () => {
      const sim = simRef.current;
      const lvl = levelRef.current;
      sim.gameTime++;

      // 1. Move players
      updatePlayerMovement(sim.p1, lvl);
      if (isMultiplayer) {
        updatePlayerMovement(sim.p2, lvl);
        // Ball vs Ball subtle collision & push
        resolvePlayerVsPlayer(sim.p1, sim.p2, sim.particles);
      }

      // 2. Environment collisions
      const playersList = isMultiplayer ? [sim.p1, sim.p2] : [sim.p1];
      playersList.forEach(p => {
        checkSpringCollisions(p, lvl.springs, sim.particles);
        checkHeartCollisions(p, lvl.hearts, sim, (heart, pl) => {
          createPixelExplosion(sim.particles, heart.x, heart.y, '#f43f5e', 20);
          syncReactState();
        });
        checkSpikeCollisions(
          p,
          lvl.spikes,
          sim.particles,
          (victim) => {
            victim.resets++;
            resetPlayer(victim, lvl.startPoint);
            syncReactState();
          },
          (victim) => {
            syncReactState();
          }
        );
        checkFinishCollision(p, lvl.finishZone, sim.particles, (winner) => {
          syncReactState();
          checkGameOverCondition();
        });
      });

      // 3. Turn switching in multiplayer mode
      if (isMultiplayer && sim.turnInProgress && !sim.gameOver) {
        const ballsStopped = !sim.p1.isMoving && !sim.p2.isMoving;
        if (ballsStopped) {
          sim.turnInProgress = false;
          const nextTurn = sim.activeTurn === 1 ? 2 : 1;
          const nextPlayer = nextTurn === 1 ? sim.p1 : sim.p2;
          if (!nextPlayer.hasFinished) {
            sim.activeTurn = nextTurn;
          }
          syncReactState();
          checkGameOverCondition();
        }
      }

      updateParticles(sim.particles);

      // 4. Render Scene
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      drawGrassBackground(ctx);
      drawTrees(ctx, lvl.trees);
      drawTrackPath(ctx, lvl.corridors);
      drawStartZone(ctx, lvl.startZone);
      drawCheckeredFinish(ctx, lvl.finishZone);
      drawWalls(ctx, lvl.walls);
      drawSprings(ctx, lvl.springs);
      drawHearts(ctx, lvl.hearts, sim.gameTime);
      drawSpikes(ctx, lvl.spikes);

      // Trajectory
      const activeP = !isMultiplayer || sim.activeTurn === 1 ? sim.p1 : sim.p2;
      drawTrajectory(ctx, activeP, sim.drag);

      drawParticles(ctx, sim.particles);

      // Draw Balls
      if (isMultiplayer) {
        const inactiveP = sim.activeTurn === 1 ? sim.p2 : sim.p1;
        drawPlayerBall(ctx, inactiveP, false, sim.gameTime);
        drawPlayerBall(ctx, activeP, true, sim.gameTime);
      } else {
        drawPlayerBall(ctx, sim.p1, true, sim.gameTime);
      }

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isMultiplayer, checkGameOverCondition, syncReactState]);

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT
    };
  };

  const handlePointerDown = (e) => {
    const sim = simRef.current;
    sound.init();
    if (sim.gameOver || (isMultiplayer && sim.turnInProgress)) return;

    const activeP = !isMultiplayer || sim.activeTurn === 1 ? sim.p1 : sim.p2;
    if (activeP.hasFinished || activeP.isMoving) return;

    const pos = getCanvasCoordinates(e);
    sim.drag.active = true;
    sim.drag.startX = activeP.x;
    sim.drag.startY = activeP.y;
    sim.drag.currentX = pos.x;
    sim.drag.currentY = pos.y;
  };

  const handlePointerMove = (e) => {
    const sim = simRef.current;
    if (!sim.drag.active) return;
    const pos = getCanvasCoordinates(e);
    sim.drag.currentX = pos.x;
    sim.drag.currentY = pos.y;
  };

  const handlePointerUp = () => {
    const sim = simRef.current;
    if (!sim.drag.active) return;
    sim.drag.active = false;

    const activeP = !isMultiplayer || sim.activeTurn === 1 ? sim.p1 : sim.p2;

    const dx = sim.drag.startX - sim.drag.currentX;
    const dy = sim.drag.startY - sim.drag.currentY;
    const dist = Math.hypot(dx, dy);

    if (dist > 8) {
      const launchPower = Math.min(dist, PHYSICS.maxDragDistance) / PHYSICS.powerDivisor;
      const angle = Math.atan2(dy, dx);
      activeP.vx = Math.cos(angle) * launchPower;
      activeP.vy = Math.sin(angle) * launchPower;
      activeP.isMoving = true;
      activeP.shots++;

      if (isMultiplayer) {
        sim.turnInProgress = true;
      }
      sound.playShoot();
      syncReactState();
    }
  };

  useEffect(() => {
    const onMove = (e) => handlePointerMove(e);
    const onUp = () => handlePointerUp();

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, []);

  return (
    <div className="game-wrapper">
      {/* Top Arcade Header */}
      <header className="game-header">
        <div className="header-left">
          {/* Back to Home Menu Button */}
          <button className="pixel-btn menu-home-btn" onClick={onBackToMenu} title="Return to Main Menu">
            ◀ MENU
          </button>
          
          <span className="game-title">
            {isMultiplayer ? 'MULTIPLAYER (2P)' : 'PLAY (SOLO)'}
          </span>

          <div className="level-buttons">
            <button
              className={`pixel-btn ${currentLevel === 1 ? 'active-level' : ''}`}
              onClick={() => loadLevel(1)}
            >
              LVL 1
            </button>
            <button
              className={`pixel-btn ${currentLevel === 2 ? 'active-level' : ''}`}
              onClick={() => loadLevel(2)}
            >
              LVL 2
            </button>
          </div>
        </div>

        {/* Status HUD: Single Player or Multiplayer */}
        {isMultiplayer ? (
          <div className="players-hud">
            <div className={`player-card p1-card ${activeTurn === 1 ? 'active-turn' : ''}`}>
              <span className="player-indicator p1-dot"></span>
              <span className="player-name">P1</span>
              <span className="player-stat">L: <b>{p1Score.shots}</b></span>
              <span className="player-stat">R: <b>{p1Score.resets}</b></span>
              {p1Score.hasHeart && <span className="heart-badge">❤️</span>}
            </div>

            <div className="vs-badge">
              <span className="vs-text">VS</span>
              <span className="turn-label">{activeTurn === 1 ? 'P1 TURN' : 'P2 TURN'}</span>
            </div>

            <div className={`player-card p2-card ${activeTurn === 2 ? 'active-turn' : ''}`}>
              <span className="player-indicator p2-dot"></span>
              <span className="player-name">P2</span>
              <span className="player-stat">L: <b>{p2Score.shots}</b></span>
              <span className="player-stat">R: <b>{p2Score.resets}</b></span>
              {p2Score.hasHeart && <span className="heart-badge">❤️</span>}
            </div>
          </div>
        ) : (
          <div className="solo-hud">
            <div className="status-pill heart-pill">
              <span className="heart-icon">❤️</span>
              <span>{p1Score.hasHeart ? 'SHIELD ON' : 'x0'}</span>
            </div>
            <div className="status-pill">
              <span className="resets-label">DRAGS:</span>
              <span className="resets-val">{p1Score.shots}</span>
            </div>
            <div className="status-pill">
              <span className="resets-label">RESETS:</span>
              <span className="resets-val">{p1Score.resets}</span>
            </div>
          </div>
        )}

        <div className="header-right">
          <button className="pixel-btn" onClick={toggleSound}>
            {soundEnabled ? '🔊 ON' : '🔇 OFF'}
          </button>
          <button className="pixel-btn reset-btn" onClick={handleManualReset}>
            RESET ↺
          </button>
        </div>
      </header>

      {/* Main Canvas Container */}
      <div className="game-container">
        <canvas
          ref={canvasRef}
          id="gameCanvas"
          className="game-canvas"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onContextMenu={(e) => e.preventDefault()}
          onMouseDown={handlePointerDown}
          onTouchStart={(e) => {
            handlePointerDown(e);
            e.preventDefault();
          }}
        />

        {/* Victory / Result Modal */}
        {gameResult && (
          <div className="win-overlay active">
            <div className="trophy">🏆</div>
            <div className="win-title">{gameResult.title}</div>
            <p className="win-desc">{gameResult.desc}</p>
            {isMultiplayer && (
              <div className="match-summary">
                <div className="summary-row p1-color">P1 (BLUE): {p1Score.shots} DRAGS | {p1Score.resets} RESETS</div>
                <div className="summary-row p2-color">P2 (RED): {p2Score.shots} DRAGS | {p2Score.resets} RESETS</div>
              </div>
            )}
            <div className="modal-buttons-row">
              <button className="play-again-btn" onClick={() => loadLevel(currentLevel)}>
                PLAY AGAIN ↺
              </button>
              {currentLevel === 1 && (
                <button className="play-again-btn btn-next-stage" onClick={() => loadLevel(2)}>
                  STAGE 2 ➔
                </button>
              )}
              <button className="play-again-btn btn-menu-exit" onClick={onBackToMenu}>
                MENU 🏠
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
