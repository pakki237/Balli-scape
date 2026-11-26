// Global Game Constants & Levels Configuration
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const PHYSICS = {
  radius: 12,
  friction: 0.98,
  restitution: 0.78,
  minSpeed: 0.06,
  maxDragDistance: 140,
  powerDivisor: 7.2
};

export const LEVELS = {
  1: {
    id: 1,
    name: "STAGE 1: THE PIXEL MAZE",
    startPoint: { x: 120, y: 500 },
    startZone: { x: 60, y: 450, width: 120, height: 100 },
    finishZone: { x: 660, y: 350, width: 100, height: 120 },
    corridors: [
      { x: 60, y: 30, width: 120, height: 520 },  // Left vertical
      { x: 60, y: 30, width: 500, height: 140 },  // Top horizontal
      { x: 400, y: 30, width: 160, height: 320 }, // Mid drop
      { x: 400, y: 330, width: 360, height: 140 } // Finish corridor
    ],
    walls: [
      { x: 40, y: 30, width: 20, height: 540 },
      { x: 40, y: 550, width: 160, height: 20 },
      { x: 180, y: 170, width: 20, height: 400 },
      { x: 40, y: 30, width: 540, height: 20 },
      { x: 180, y: 170, width: 240, height: 20 },
      { x: 560, y: 30, width: 20, height: 320 },
      { x: 400, y: 190, width: 20, height: 290 },
      { x: 570, y: 330, width: 200, height: 20 },
      { x: 400, y: 470, width: 380, height: 20 },
      { x: 760, y: 330, width: 20, height: 160 }
    ],
    spikes: [
      { x: 60, y: 330, dir: 'right', count: 4 },
      { x: 180, y: 250, dir: 'left', count: 4 },
      { x: 60, y: 150, dir: 'right', count: 4 },
      { x: 100, y: 50, dir: 'bottom', count: 5 },
      { x: 260, y: 170, dir: 'top', count: 5 },
      { x: 560, y: 210, dir: 'left', count: 4 },
      { x: 420, y: 350, dir: 'right', count: 4 },
      { x: 540, y: 470, dir: 'top', count: 6 }
    ],
    springs: [],
    hearts: [],
    trees: [
      { x: 120, y: 5 }, { x: 280, y: 5 }, { x: 440, y: 5 },
      { x: 230, y: 230 }, { x: 310, y: 230 }, { x: 260, y: 340 }, { x: 330, y: 420 },
      { x: 600, y: 100 }, { x: 680, y: 100 }, { x: 610, y: 230 }, { x: 690, y: 230 },
      { x: 440, y: 500 }, { x: 520, y: 510 }, { x: 640, y: 510 }
    ]
  },
  2: {
    id: 2,
    name: "STAGE 2: SPRING & HEART",
    startPoint: { x: 110, y: 500 },
    startZone: { x: 50, y: 450, width: 100, height: 100 },
    finishZone: { x: 650, y: 450, width: 100, height: 100 },
    corridors: [
      { x: 50, y: 440, width: 280, height: 110 }, // Bottom corridor
      { x: 50, y: 130, width: 180, height: 120 }, // Top-left alcove pocket
      { x: 230, y: 30, width: 100, height: 540 },  // Central vertical shaft
      { x: 230, y: 30, width: 540, height: 110 },  // Top horizontal path
      { x: 640, y: 30, width: 130, height: 540 }   // Right vertical drop
    ],
    walls: [
      { x: 30, y: 130, width: 20, height: 440 },
      { x: 30, y: 550, width: 330, height: 20 },
      { x: 210, y: 230, width: 20, height: 230 },
      { x: 30, y: 130, width: 200, height: 20 },
      { x: 30, y: 230, width: 180, height: 20 },
      { x: 30, y: 440, width: 200, height: 20 },
      { x: 230, y: 30, width: 540, height: 20 },
      { x: 310, y: 130, width: 330, height: 20 },
      { x: 310, y: 130, width: 20, height: 440 },
      { x: 230, y: 30, width: 20, height: 120 },
      { x: 750, y: 30, width: 20, height: 540 },
      { x: 620, y: 130, width: 20, height: 440 },
      { x: 620, y: 550, width: 150, height: 20 }
    ],
    spikes: [
      { x: 150, y: 460, dir: 'bottom', count: 4 },
      { x: 160, y: 550, dir: 'top', count: 5 },
      { x: 60, y: 150, dir: 'bottom', count: 6 },
      { x: 60, y: 230, dir: 'top', count: 6 },
      { x: 230, y: 280, dir: 'right', count: 4 },
      { x: 310, y: 320, dir: 'left', count: 5 },
      { x: 380, y: 50, dir: 'bottom', count: 4 },
      { x: 480, y: 130, dir: 'top', count: 8 },
      { x: 640, y: 200, dir: 'right', count: 10 }
    ],
    springs: [
      {
        x: 260,
        y: 520,
        width: 36,
        height: 28,
        dir: 'up',
        bounceVx: 0,
        bounceVy: -14,
        squish: 0
      },
      {
        x: 500,
        y: 50,
        width: 36,
        height: 28,
        dir: 'down',
        bounceVx: 0,
        bounceVy: 14,
        squish: 0
      },
    
      {
        x: 722,
        y: 220,
        width: 28,
        height: 36,
        dir: 'left',
        bounceVx: -14,
        bounceVy: 0,
        squish: 0
      }
    ],
    // Array of hearts that can be easily extended
    hearts: [
  {
    id: 1,
    x: 120,          // X coordinate on canvas (0 to 800)
    y: 190,          // Y coordinate on canvas (0 to 600)
    radius: 14,      // Hitbox radius
    collected: false // Initial status
  },
  // To add another heart, simply add another object:
  {
    id: 2,
    x: 220,
    y: 500,
    radius: 14,
    collected: false
  }
],
    trees: [
      { x: 80, y: 270 }, { x: 140, y: 270 },
      { x: 360, y: 200 }, { x: 440, y: 200 }, { x: 520, y: 200 },
      { x: 360, y: 340 }, { x: 440, y: 340 }, { x: 520, y: 340 },
      { x: 380, y: 480 }, { x: 460, y: 480 }, { x: 540, y: 480 }
    ]
  }
};
