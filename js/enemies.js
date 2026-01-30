// ==================== ENEMIES ====================

class EnemyBullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.enemyBullet.width;
        this.height = CONFIG.enemyBullet.height;
        this.speed = CONFIG.enemyBullet.speed;
    }

    update() {
        this.x -= this.speed;
    }

    draw() {
        ctx.save();

        // Outer glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = CONFIG.enemyBullet.color;

        // Gradient bullet
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.width / 2
        );
        gradient.addColorStop(0, '#ffaa66');
        gradient.addColorStop(0.5, CONFIG.enemyBullet.color);
        gradient.addColorStop(1, 'rgba(255, 51, 102, 0.3)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.x < -this.width;
    }
}

class Enemy {
    constructor(type) {
        this.type = type;
        const config = CONFIG.enemies[type];
        this.width = config.width;
        this.height = config.height;
        this.speed = config.speed;
        this.color = config.color;
        this.glowColor = config.glowColor;
        this.canShoot = config.canShoot;
        this.dodgeable = config.dodgeable;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.height);
        this.lastShootTime = Date.now();
        this.shootInterval = config.shootInterval || 0;
        this.animationPhase = Math.random() * Math.PI * 2; // For animations
    }

    update() {
        this.x -= this.speed;
        this.animationPhase += 0.05; // Animate

        // Shoot if capable
        if (this.canShoot) {
            const now = Date.now();
            if (now - this.lastShootTime > this.shootInterval) {
                enemyBullets.push(new EnemyBullet(this.x, this.y + this.height / 2));
                this.lastShootTime = now;
            }
        }
    }

    draw() {
        ctx.save();

        // Draw enemy based on type with scary red/orange/yellow designs
        if (this.type === 'small') {
            // Small ALIEN - circular creature with menacing eyes
            const centerX = this.x + this.width / 2;
            const centerY = this.y + this.height / 2;
            const radius = this.width / 2;

            // Outer glow (red/orange)
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'rgba(255, 80, 0, 0.8)';

            // Body gradient (red to orange)
            const bodyGradient = ctx.createRadialGradient(
                centerX - radius * 0.3, centerY - radius * 0.3, 0,
                centerX, centerY, radius
            );
            bodyGradient.addColorStop(0, '#ff6600'); // Bright orange
            bodyGradient.addColorStop(0.6, '#ff3300'); // Red-orange
            bodyGradient.addColorStop(1, '#cc1100'); // Dark red

            ctx.fillStyle = bodyGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();

            // Menacing eyes with animation
            const eyePulse = Math.sin(this.animationPhase) * 0.15 + 0.85;

            // Eye glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffff00';

            // Eye whites (yellowish)
            ctx.fillStyle = '#ffff66';
            ctx.beginPath();
            ctx.arc(centerX - radius * 0.35, centerY - radius * 0.15, radius * 0.28, 0, Math.PI * 2);
            ctx.arc(centerX + radius * 0.35, centerY - radius * 0.15, radius * 0.28, 0, Math.PI * 2);
            ctx.fill();

            // Pupils (red, animated)
            ctx.fillStyle = '#ff0000';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ff0000';
            ctx.beginPath();
            ctx.arc(centerX - radius * 0.35, centerY - radius * 0.15, radius * 0.18 * eyePulse, 0, Math.PI * 2);
            ctx.arc(centerX + radius * 0.35, centerY - radius * 0.15, radius * 0.18 * eyePulse, 0, Math.PI * 2);
            ctx.fill();

            // Angry mouth
            ctx.strokeStyle = '#330000';
            ctx.lineWidth = 2.5;
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.arc(centerX, centerY + radius * 0.35, radius * 0.35, 0.3, Math.PI - 0.3);
            ctx.stroke();

            // Teeth
            ctx.fillStyle = '#ffffff';
            for (let i = 0; i < 5; i++) {
                const angle = 0.3 + (i * (Math.PI - 0.6) / 4);
                const tx = centerX + Math.cos(angle) * radius * 0.35;
                const ty = centerY + radius * 0.35 + Math.sin(angle) * radius * 0.35;
                ctx.fillRect(tx - 1.5, ty, 3, 4);
            }

        } else if (this.type === 'medium') {
            // Medium SPACESHIP - menacing angular design
            const centerY = this.y + this.height / 2;

            // Shadow for depth
            ctx.shadowBlur = 25;
            ctx.shadowColor = 'rgba(255, 50, 0, 0.7)';

            // Main hull - angular, aggressive shape (red/orange gradient)
            const hullGradient = ctx.createLinearGradient(
                this.x, this.y,
                this.x, this.y + this.height
            );
            hullGradient.addColorStop(0, '#ff4400'); // Bright red-orange
            hullGradient.addColorStop(0.5, '#ff2200'); // Red
            hullGradient.addColorStop(1, '#cc1100'); // Dark red

            // Draw angular ship body
            ctx.fillStyle = hullGradient;
            ctx.beginPath();
            ctx.moveTo(this.x, centerY); // Left point
            ctx.lineTo(this.x + this.width * 0.3, this.y); // Top back
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.3); // Top front
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.7); // Bottom front
            ctx.lineTo(this.x + this.width * 0.3, this.y + this.height); // Bottom back
            ctx.closePath();
            ctx.fill();

            // Sharp edges highlight (yellow)
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffaa00';
            ctx.beginPath();
            ctx.moveTo(this.x, centerY);
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.3);
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
            ctx.lineTo(this.x, centerY);
            ctx.stroke();

            // Cockpit window (dark with red glow)
            ctx.fillStyle = 'rgba(100, 0, 0, 0.8)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ff0000';
            ctx.beginPath();
            ctx.arc(this.x + this.width * 0.65, centerY, this.height * 0.15, 0, Math.PI * 2);
            ctx.fill();

            // Engine glow (pulsing orange/yellow)
            const enginePulse = Math.sin(this.animationPhase * 2) * 0.4 + 0.6;
            const engineGradient = ctx.createRadialGradient(
                this.x + 10, centerY, 0,
                this.x + 10, centerY, 12
            );
            engineGradient.addColorStop(0, `rgba(255, 255, 100, ${enginePulse})`);
            engineGradient.addColorStop(0.5, `rgba(255, 150, 0, ${enginePulse * 0.8})`);
            engineGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');

            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ffaa00';
            ctx.fillStyle = engineGradient;
            ctx.beginPath();
            ctx.arc(this.x + 10, centerY, 12, 0, Math.PI * 2);
            ctx.fill();

            // Weapon ports (if shoots) - glowing red
            if (this.canShoot) {
                const weaponPulse = Math.sin(this.animationPhase * 3) * 0.3 + 0.7;
                ctx.fillStyle = `rgba(255, 0, 0, ${weaponPulse})`;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ff0000';
                [centerY - this.height * 0.2, centerY + this.height * 0.2].forEach(weaponY => {
                    ctx.beginPath();
                    ctx.arc(this.x + this.width - 5, weaponY, 4, 0, Math.PI * 2);
                    ctx.fill();
                });
            }

        } else if (this.type === 'large') {
            // Large BATTLESHIP - massive, intimidating design
            const centerY = this.y + this.height / 2;

            // Shadow for depth
            ctx.shadowBlur = 30;
            ctx.shadowColor = 'rgba(200, 0, 0, 0.8)';

            // Main hull gradient (dominant red with orange highlights)
            const hullGradient = ctx.createLinearGradient(
                this.x, this.y,
                this.x, this.y + this.height
            );
            hullGradient.addColorStop(0, '#cc2200'); // Dark red-orange
            hullGradient.addColorStop(0.5, '#ff3300'); // Bright red
            hullGradient.addColorStop(1, '#991100'); // Very dark red

            // Main body - imposing rectangle
            ctx.fillStyle = hullGradient;
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // Armor plating details (darker red lines)
            ctx.strokeStyle = 'rgba(80, 0, 0, 0.8)';
            ctx.lineWidth = 3;
            ctx.shadowBlur = 0;
            ctx.beginPath();
            // Vertical panels
            ctx.moveTo(this.x + this.width * 0.25, this.y);
            ctx.lineTo(this.x + this.width * 0.25, this.y + this.height);
            ctx.moveTo(this.x + this.width * 0.5, this.y);
            ctx.lineTo(this.x + this.width * 0.5, this.y + this.height);
            ctx.moveTo(this.x + this.width * 0.75, this.y);
            ctx.lineTo(this.x + this.width * 0.75, this.y + this.height);
            // Horizontal panel
            ctx.moveTo(this.x, centerY);
            ctx.lineTo(this.x + this.width, centerY);
            ctx.stroke();

            // Yellow/orange highlights on edges
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffaa00';
            ctx.strokeRect(this.x, this.y, this.width, this.height);

            // Bridge/command center (glowing red window)
            ctx.fillStyle = 'rgba(150, 0, 0, 0.9)';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff0000';
            ctx.fillRect(this.x + this.width * 0.7, this.y + this.height * 0.35, this.width * 0.25, this.height * 0.3);

            // Multiple engine glows (pulsing orange/red)
            const enginePulse = Math.sin(this.animationPhase * 2) * 0.4 + 0.6;
            const enginePositions = [
                centerY - this.height * 0.3,
                centerY,
                centerY + this.height * 0.3
            ];

            enginePositions.forEach(engineY => {
                const engineGradient = ctx.createRadialGradient(
                    this.x + this.width - 8, engineY, 0,
                    this.x + this.width - 8, engineY, 15
                );
                engineGradient.addColorStop(0, `rgba(255, 220, 100, ${enginePulse})`);
                engineGradient.addColorStop(0.4, `rgba(255, 120, 0, ${enginePulse * 0.8})`);
                engineGradient.addColorStop(1, 'rgba(200, 0, 0, 0)');

                ctx.shadowBlur = 25;
                ctx.shadowColor = '#ff6600';
                ctx.fillStyle = engineGradient;
                ctx.beginPath();
                ctx.arc(this.x + this.width - 8, engineY, 15, 0, Math.PI * 2);
                ctx.fill();
            });

            // Weapon ports (if shoots) - menacing red glows
            if (this.canShoot) {
                const weaponPulse = Math.sin(this.animationPhase * 3) * 0.3 + 0.7;
                ctx.fillStyle = `rgba(255, 0, 0, ${weaponPulse})`;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#ff0000';

                const weaponPositions = [
                    centerY - this.height * 0.25,
                    centerY - this.height * 0.1,
                    centerY + this.height * 0.1,
                    centerY + this.height * 0.25
                ];

                weaponPositions.forEach(weaponY => {
                    ctx.beginPath();
                    ctx.arc(this.x + 15, weaponY, 5, 0, Math.PI * 2);
                    ctx.fill();
                });
            }

            // Intimidating spikes/protrusions
            ctx.fillStyle = '#ff4400';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ff4400';
            ctx.beginPath();
            ctx.moveTo(this.x + this.width, this.y + this.height * 0.2);
            ctx.lineTo(this.x + this.width + 8, this.y + this.height * 0.25);
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.3);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(this.x + this.width, this.y + this.height * 0.7);
            ctx.lineTo(this.x + this.width + 8, this.y + this.height * 0.75);
            ctx.lineTo(this.x + this.width, this.y + this.height * 0.8);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }
}

// ==================== BOSS ====================
class Boss {
    constructor() {
        this.width = CONFIG.boss.width;
        this.height = CONFIG.boss.height;
        this.speed = CONFIG.boss.speed;
        this.maxHealth = CONFIG.boss.maxHealth;
        this.health = this.maxHealth;
        this.x = canvas.width - this.width - 100; // Spawn near right side
        this.y = canvas.height / 2 - this.height / 2; // Center vertically
        this.lastShootTime = Date.now();
        this.shootInterval = CONFIG.boss.shootInterval;
        this.animationPhase = 0;
        this.moveDirection = 1; // 1 for down, -1 for up
        this.moveSpeed = 0.5;
    }

    update() {
        this.animationPhase += 0.03;

        // Boss moves up and down slowly
        this.y += this.moveDirection * this.moveSpeed;

        // Bounce at screen edges
        if (this.y <= 0) {
            this.moveDirection = 1;
        } else if (this.y + this.height >= canvas.height) {
            this.moveDirection = -1;
        }

        // Shoot in 8 directions
        const now = Date.now();
        if (now - this.lastShootTime > this.shootInterval) {
            this.shoot();
            this.lastShootTime = now;
        }
    }

    shoot() {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        // Shoot in 8 directions (360 degrees / 8 = 45 degrees each)
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const bullet = new BossBullet(centerX, centerY, angle);
            enemyBullets.push(bullet);
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.health = 0;
        }
    }

    draw() {
        ctx.save();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        // Massive shadow/glow
        ctx.shadowBlur = 40;
        ctx.shadowColor = 'rgba(255, 0, 0, 0.9)';

        // Main body - hexagonal shape
        const bodyGradient = ctx.createRadialGradient(
            centerX - this.width * 0.2, centerY - this.height * 0.2, 0,
            centerX, centerY, this.width / 2
        );
        bodyGradient.addColorStop(0, '#ff6600');
        bodyGradient.addColorStop(0.4, '#ff3300');
        bodyGradient.addColorStop(1, '#990000');

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6;
            const x = centerX + Math.cos(angle) * (this.width / 2);
            const y = centerY + Math.sin(angle) * (this.height / 2);
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();

        // Core (pulsing)
        const corePulse = Math.sin(this.animationPhase * 3) * 0.2 + 0.8;
        const coreGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, 40 * corePulse
        );
        coreGradient.addColorStop(0, `rgba(255, 255, 100, ${corePulse})`);
        coreGradient.addColorStop(0.5, `rgba(255, 100, 0, ${corePulse * 0.8})`);
        coreGradient.addColorStop(1, 'rgba(200, 0, 0, 0)');

        ctx.fillStyle = coreGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 40 * corePulse, 0, Math.PI * 2);
        ctx.fill();

        // Weapon ports (8 directions)
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0000';
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const portX = centerX + Math.cos(angle) * (this.width / 2 - 20);
            const portY = centerY + Math.sin(angle) * (this.height / 2 - 20);

            const weaponPulse = Math.sin(this.animationPhase * 4 + i) * 0.3 + 0.7;
            ctx.globalAlpha = weaponPulse;
            ctx.beginPath();
            ctx.arc(portX, portY, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Armor plating
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ffaa00';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6;
            const x = centerX + Math.cos(angle) * (this.width / 2);
            const y = centerY + Math.sin(angle) * (this.height / 2);
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();

        ctx.restore();

        // Draw health bar below boss
        this.drawHealthBar();
    }

    drawHealthBar() {
        const barWidth = this.width;
        const barHeight = 15;
        const barX = this.x;
        const barY = this.y + this.height + 20;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Health fill
        const healthPercent = this.health / this.maxHealth;
        const fillWidth = barWidth * healthPercent;

        const healthGradient = ctx.createLinearGradient(barX, barY, barX + fillWidth, barY);
        if (healthPercent > 0.5) {
            healthGradient.addColorStop(0, '#ff6600');
            healthGradient.addColorStop(1, '#ff3300');
        } else if (healthPercent > 0.25) {
            healthGradient.addColorStop(0, '#ff3300');
            healthGradient.addColorStop(1, '#ff0000');
        } else {
            healthGradient.addColorStop(0, '#ff0000');
            healthGradient.addColorStop(1, '#990000');
        }

        ctx.fillStyle = healthGradient;
        ctx.fillRect(barX, barY, fillWidth, barHeight);

        // Border
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Health text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.ceil(this.health)} / ${this.maxHealth}`, barX + barWidth / 2, barY + barHeight - 3);
    }

    isDead() {
        return this.health <= 0;
    }
}

// Boss bullet that travels in a specific direction
class BossBullet {
    constructor(x, y, angle) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.speed = CONFIG.boss.bulletSpeed;
        this.width = 25;
        this.height = 25;
        this.damage = CONFIG.boss.bulletDamage;
    }

    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
    }

    draw() {
        ctx.save();

        // Outer glow
        ctx.shadowBlur = 25;
        ctx.shadowColor = '#ff0000';

        // Gradient bullet
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.width / 2
        );
        gradient.addColorStop(0, '#ffff00');
        gradient.addColorStop(0.5, '#ff6600');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0.3)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.x < -50 || this.x > canvas.width + 50 ||
            this.y < -50 || this.y > canvas.height + 50;
    }
}
