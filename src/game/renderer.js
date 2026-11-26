import { CANVAS_WIDTH, CANVAS_HEIGHT, PHYSICS } from './constants.js';

const treeImage = typeof Image !== 'undefined' ? new Image() : null;
if (treeImage) {
  treeImage.src = './assets/tree.png';
}

export function drawGrassBackground(ctx) {
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = '#166534';
  for (let x = 0; x < CANVAS_WIDTH; x += 16) {
    for (let y = 0; y < CANVAS_HEIGHT; y += 16) {
      if ((x + y) % 32 === 0) {
        ctx.fillRect(x + 2, y + 2, 4, 4);
      }
    }
  }
}

export function drawTrees(ctx, trees) {
  if (!trees) return;
  const treeWidth = 32;
  const treeHeight = 32;

  trees.forEach(({ x, y }) => {
    if (treeImage && treeImage.complete && treeImage.naturalWidth !== 0) {
      ctx.drawImage(treeImage, x - 2, y - 2, treeWidth, treeHeight);
    } else {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 10, y + 20, 8, 14);

      ctx.fillStyle = '#15803d';
      ctx.fillRect(x + 2, y + 8, 24, 14);
      ctx.fillRect(x + 6, y + 2, 16, 8);

      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x + 4, y + 4, 8, 6);
    }
  });
}

export function drawTrackPath(ctx, corridors) {
  if (!corridors) return;
  ctx.fillStyle = '#334155';
  corridors.forEach(c => {
    ctx.fillRect(c.x, c.y, c.width, c.height);
  });
}

export function drawStartZone(ctx, startZone) {
  if (!startZone) return;
  ctx.fillStyle = '#ff3333';
  ctx.fillRect(startZone.x, startZone.y, startZone.width, startZone.height);

  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(startZone.x, startZone.y, startZone.width, startZone.height);

  ctx.fillStyle = '#000000';
  ctx.font = '11px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(
    'START',
    startZone.x + startZone.width / 2,
    startZone.y + startZone.height / 2 + 4
  );
}

export function drawCheckeredFinish(ctx, finishZone) {
  if (!finishZone) return;
  const tileSize = 16;
  const cols = finishZone.width / tileSize;
  const rows = finishZone.height / tileSize;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isBlack = (r + c) % 2 === 0;
      ctx.fillStyle = isBlack ? '#000000' : '#ffffff';
      ctx.fillRect(
        finishZone.x + c * tileSize,
        finishZone.y + r * tileSize,
        tileSize,
        tileSize
      );
    }
  }

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(finishZone.x, finishZone.y, finishZone.width, finishZone.height);

  ctx.fillStyle = '#facc15';
  ctx.font = '10px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('FINISH', finishZone.x + finishZone.width / 2, finishZone.y - 8);
}

export function drawWalls(ctx, walls) {
  if (!walls) return;
  walls.forEach(wall => {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
  });
}

export function drawSprings(ctx, springs) {
  if (!springs) return;
  springs.forEach(spring => {
    if (spring.dir === 'left' || spring.dir === 'right') {
      let sWidth = spring.width - (spring.squish || 0);
      let sX = spring.dir === 'left' ? spring.x + (spring.squish || 0) : spring.x;

      let capX = spring.dir === 'right' ? sX + sWidth - 8 : sX;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(capX, spring.y, 8, spring.height);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2;
      ctx.strokeRect(capX, spring.y, 8, spring.height);

      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const coils = 4;
      const coilStep = (sWidth - 8) / coils;
      let startX = spring.dir === 'right' ? sX : sX + 8;

      for (let i = 0; i <= coils; i++) {
        let cy = i % 2 === 0 ? spring.y + 6 : spring.y + spring.height - 6;
        let cx = startX + i * coilStep;
        if (i === 0) ctx.moveTo(startX, spring.y + spring.height / 2);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    } else {
      let sHeight = spring.height - (spring.squish || 0);
      let sY = spring.dir === 'up' ? spring.y + (spring.squish || 0) : spring.y;

      let capY = spring.dir === 'down' ? sY + sHeight - 8 : sY;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(spring.x, capY, spring.width, 8);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2;
      ctx.strokeRect(spring.x, capY, spring.width, 8);

      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const coils = 4;
      const coilStep = (sHeight - 8) / coils;
      let startY = spring.dir === 'down' ? sY : sY + 8;

      for (let i = 0; i <= coils; i++) {
        let cx = i % 2 === 0 ? spring.x + 6 : spring.x + spring.width - 6;
        let cy = startY + i * coilStep;
        if (i === 0) ctx.moveTo(spring.x + spring.width / 2, startY);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  });
}

export function drawHearts(ctx, hearts, gameTime = 0) {
  if (!hearts || !hearts.length) return;

  hearts.forEach(heart => {
    if (heart.collected) return;

    const floatY = heart.y + Math.sin(gameTime * 0.08) * 4;

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(heart.x - 5, floatY - 4, 7, 0, Math.PI * 2);
    ctx.arc(heart.x + 5, floatY - 4, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(heart.x - 12, floatY - 2);
    ctx.lineTo(heart.x + 12, floatY - 2);
    ctx.lineTo(heart.x, floatY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(heart.x - 6, floatY - 6, 3, 3);
  });
}

export function drawSpikes(ctx, spikes) {
  if (!spikes) return;
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;

  const spikeSize = 16;
  spikes.forEach(group => {
    for (let i = 0; i < group.count; i++) {
      ctx.beginPath();
      let x = group.x;
      let y = group.y;

      if (group.dir === 'right') {
        y += i * spikeSize;
        ctx.moveTo(x, y);
        ctx.lineTo(x + spikeSize, y + spikeSize / 2);
        ctx.lineTo(x, y + spikeSize);
      } else if (group.dir === 'left') {
        y += i * spikeSize;
        ctx.moveTo(x, y);
        ctx.lineTo(x - spikeSize, y + spikeSize / 2);
        ctx.lineTo(x, y + spikeSize);
      } else if (group.dir === 'bottom') {
        x += i * spikeSize;
        ctx.moveTo(x, y);
        ctx.lineTo(x + spikeSize / 2, y + spikeSize);
        ctx.lineTo(x + spikeSize, y);
      } else if (group.dir === 'top') {
        x += i * spikeSize;
        ctx.moveTo(x, y);
        ctx.lineTo(x + spikeSize / 2, y - spikeSize);
        ctx.lineTo(x + spikeSize, y);
      }

      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });
}

export function drawPlayerBall(ctx, player, isActive = false, gameTime = 0) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(player.x - 10, player.y + 8, 20, 6);

  // Active Player Turn Pulsing Ring
  if (isActive && !player.hasFinished) {
    const pulse = Math.sin(gameTime * 0.12) * 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 6 + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Protected Red Circle Aura if Heart shield collected
  if (player.hasHeart) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Finished indicator
  if (player.hasFinished) {
    ctx.fillStyle = '#facc15';
    ctx.font = '7px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('DONE', player.x, player.y - player.radius - 8);
  }

  // Ball Body
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = player.color;
  ctx.fill();

  ctx.strokeStyle = player.outlineColor || '#0369a1';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(player.x - 5, player.y - 5, 4, 4);

  // Player Label Tag (P1 / P2)
  ctx.fillStyle = '#0f172a';
  ctx.font = '6px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(player.id === 1 ? 'P1' : 'P2', player.x, player.y + 2);
}

export function drawTrajectory(ctx, player, drag) {
  if (!drag.active) return;

  const dx = drag.startX - drag.currentX;
  const dy = drag.startY - drag.currentY;
  const dist = Math.hypot(dx, dy);

  if (dist < 5) return;

  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(drag.currentX, drag.currentY);
  ctx.strokeStyle = player.color === '#ef4444' ? '#f43f5e' : '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  const launchPower = Math.min(dist, PHYSICS.maxDragDistance) / PHYSICS.powerDivisor;
  const angle = Math.atan2(dy, dx);
  const pVx = Math.cos(angle) * launchPower;
  const pVy = Math.sin(angle) * launchPower;

  let simX = player.x;
  let simY = player.y;

  for (let i = 0; i < 14; i++) {
    simX += pVx * 2;
    simY += pVy * 2;
    ctx.fillStyle = player.color === '#ef4444' ? '#fca5a5' : '#7dd3fc';
    ctx.fillRect(Math.round(simX) - 2, Math.round(simY) - 2, 4, 4);
  }
}

export function drawParticles(ctx, particles) {
  particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  });
}
