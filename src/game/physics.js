import { PHYSICS } from './constants.js';
import { sound } from './audio.js';

export function createPixelExplosion(particles, x, y, color = '#f43f5e', count = 18) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      size: Math.random() > 0.5 ? 4 : 6,
      color,
      life: 25
    });
  }
}

export function updateParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

export function resetPlayer(player, startPoint) {
  player.x = startPoint.x;
  player.y = startPoint.y;
  player.vx = 0;
  player.vy = 0;
  player.isMoving = false;
}

export function checkSpringCollisions(player, springs, particles) {
  if (!springs) return;
  springs.forEach(spring => {
    if (
      player.x + player.radius > spring.x &&
      player.x - player.radius < spring.x + spring.width &&
      player.y + player.radius > spring.y &&
      player.y - player.radius < spring.y + spring.height
    ) {
      spring.squish = 10;
      player.vx = spring.bounceVx;
      player.vy = spring.bounceVy;
      player.isMoving = true;
      createPixelExplosion(particles, player.x, player.y, '#facc15', 10);
      sound.playSpring();
    }

    if (spring.squish > 0) {
      spring.squish--;
    }
  });
}

export function checkHeartCollisions(player, hearts, state, onHeartCollected) {
  if (!hearts || !hearts.length) return;

  hearts.forEach(heart => {
    if (heart && !heart.collected) {
      const dx = player.x - heart.x;
      const dy = player.y - heart.y;
      const dist = Math.hypot(dx, dy);

      if (dist < player.radius + heart.radius) {
        heart.collected = true;
        player.hasHeart = true;
        sound.playHeart();
        if (onHeartCollected) onHeartCollected(heart, player);
      }
    }
  });
}

export function checkSpikeCollisions(player, spikes, particles, onDeath, onShieldBreak) {
  if (!spikes) return false;

  if (player.invulnerableFrames > 0) {
    return false;
  }

  const spikeSize = 16;
  for (const group of spikes) {
    for (let i = 0; i < group.count; i++) {
      let tipX = group.x;
      let tipY = group.y;

      if (group.dir === 'right') {
        tipX = group.x + 12;
        tipY = group.y + i * spikeSize + 8;
      } else if (group.dir === 'left') {
        tipX = group.x - 12;
        tipY = group.y + i * spikeSize + 8;
      } else if (group.dir === 'bottom') {
        tipX = group.x + i * spikeSize + 8;
        tipY = group.y + 12;
      } else if (group.dir === 'top') {
        tipX = group.x + i * spikeSize + 8;
        tipY = group.y - 12;
      }

      const dx = player.x - tipX;
      const dy = player.y - tipY;
      const dist = Math.hypot(dx, dy);

      if (dist < player.radius + 6) {
        if (player.hasHeart) {
          player.hasHeart = false;
          player.invulnerableFrames = 45;

          sound.playShield();
          createPixelExplosion(particles, player.x, player.y, '#f43f5e', 24);

          let pushX = group.dir === 'left' ? -2 : group.dir === 'right' ? 2 : 0;
          let pushY = group.dir === 'top' ? -2 : group.dir === 'bottom' ? 2 : 0;
          player.x += pushX;
          player.y += pushY;

          player.vx = -player.vx * 0.2;
          player.vy = -player.vy * 0.2;

          if (onShieldBreak) onShieldBreak(player);
          return true;
        } else {
          createPixelExplosion(particles, player.x, player.y, player.color || '#ef4444');
          sound.playDeath();
          onDeath(player);
          return true;
        }
      }
    }
  }
  return false;
}

export function checkFinishCollision(player, finishZone, particles, onWin) {
  if (!finishZone || player.hasFinished) return false;
  if (
    player.x + player.radius >= finishZone.x &&
    player.x - player.radius <= finishZone.x + finishZone.width &&
    player.y + player.radius >= finishZone.y &&
    player.y - player.radius <= finishZone.y + finishZone.height
  ) {
    player.isMoving = false;
    player.vx = 0;
    player.vy = 0;
    player.hasFinished = true;
    createPixelExplosion(particles, player.x, player.y, '#facc15', 30);
    sound.playWin();
    if (onWin) onWin(player);
    return true;
  }
  return false;
}

// Subtle circle-circle collision between players (like the heart bounce mechanism: small 2px nudge and soft recoil)
export function resolvePlayerVsPlayer(p1, p2, particles) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  const minDist = p1.radius + p2.radius;

  if (dist < minDist && dist > 0.0001) {
    const nx = dx / dist;
    const ny = dy / dist;

    // Small subtle 2-pixel separation nudge
    p1.x -= nx * 1.0;
    p1.y -= ny * 1.0;
    p2.x += nx * 1.0;
    p2.y += ny * 1.0;

    // Soft, subtle momentum exchange (damped to 0.22 like heart bounce)
    const kx = p1.vx - p2.vx;
    const ky = p1.vy - p2.vy;
    const p = (nx * kx + ny * ky);

    p1.vx -= p * nx * 0.22;
    p1.vy -= p * ny * 0.22;
    p2.vx += p * nx * 0.22;
    p2.vy += p * ny * 0.22;

    p1.isMoving = Math.hypot(p1.vx, p1.vy) > PHYSICS.minSpeed;
    p2.isMoving = Math.hypot(p2.vx, p2.vy) > PHYSICS.minSpeed;

    sound.playBounce();
    createPixelExplosion(particles, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2, '#ffffff', 6);
  }
}

export function updatePlayerMovement(player, level) {
  if (player.invulnerableFrames > 0) {
    player.invulnerableFrames--;
  }

  if (!player.isMoving) return;

  player.vx *= PHYSICS.friction;
  player.vy *= PHYSICS.friction;

  if (Math.abs(player.vx) < PHYSICS.minSpeed && Math.abs(player.vy) < PHYSICS.minSpeed) {
    player.vx = 0;
    player.vy = 0;
    player.isMoving = false;
  }

  let nextX = player.x + player.vx;
  let nextY = player.y + player.vy;
  let bounced = false;

  if (level.walls) {
    level.walls.forEach(wall => {
      if (
        nextX + player.radius > wall.x &&
        nextX - player.radius < wall.x + wall.width &&
        player.y + player.radius > wall.y &&
        player.y - player.radius < wall.y + wall.height
      ) {
        player.vx = -player.vx * PHYSICS.restitution;
        nextX = player.x;
        bounced = true;
      }

      if (
        player.x + player.radius > wall.x &&
        player.x - player.radius < wall.x + wall.width &&
        nextY + player.radius > wall.y &&
        nextY - player.radius < wall.y + wall.height
      ) {
        player.vy = -player.vy * PHYSICS.restitution;
        nextY = player.y;
        bounced = true;
      }
    });
  }

  if (bounced) {
    sound.playBounce();
  }

  player.x = nextX;
  player.y = nextY;
}
