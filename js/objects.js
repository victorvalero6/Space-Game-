// ==================== GAME OBJECTS ====================

class Bullet {
    constructor(x, y, vx = null, vy = null) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.bullet.width;
        this.height = CONFIG.bullet.height;

        // Support custom velocities for multi-directional shots
        if (vx !== null && vy !== null) {
            this.vx = vx;
            this.vy = vy;
        } else {
            this.vx = CONFIG.bullet.speed;
            this.vy = 0;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.save();
        ctx.fillStyle = CONFIG.bullet.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = CONFIG.bullet.color;

        // Rotate bullet based on velocity
        const angle = Math.atan2(this.vy, this.vx);
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(angle);
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Bullet trail
        const gradient = ctx.createLinearGradient(-10, 0, 0, 0);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, CONFIG.bullet.color);
        ctx.fillStyle = gradient;
        ctx.fillRect(-10 - this.width / 2, -this.height / 2, 10, this.height);
        ctx.restore();
    }

    isOffScreen() {
        return this.x > canvas.width + 50 || this.x < -50 || this.y < -50 || this.y > canvas.height + 50;
    }
}

class Star {
    constructor() {
        this.width = CONFIG.star.width;
        this.height = CONFIG.star.height;
        this.speed = CONFIG.star.speed;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.height);
        this.rotation = 0;
    }

    update() {
        this.x -= this.speed;
        this.rotation += 0.05;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Draw star shape
        ctx.fillStyle = '#ffd700';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffd700';

        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const x = Math.cos(angle) * this.width / 2;
            const y = Math.sin(angle) * this.height / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);

            const innerAngle = angle + Math.PI / 5;
            const innerX = Math.cos(innerAngle) * this.width / 4;
            const innerY = Math.sin(innerAngle) * this.height / 4;
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }
}

class BlackHole {
    constructor() {
        this.radius = CONFIG.blackHole.radius;
        this.speed = CONFIG.blackHole.speed;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.radius * 2) + this.radius;
        this.rotation = 0;
        this.pulsePhase = 0;
    }

    update() {
        this.x -= this.speed;
        this.rotation += 0.08;
        this.pulsePhase += 0.1;
    }

    draw() {
        ctx.save();

        // Pulsing effect
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
        const currentRadius = this.radius * pulse;

        // Outer gravitational distortion rings
        for (let i = 3; i > 0; i--) {
            const ringRadius = currentRadius + (i * 8);
            const gradient = ctx.createRadialGradient(
                this.x, this.y, currentRadius,
                this.x, this.y, ringRadius
            );
            gradient.addColorStop(0, 'rgba(138, 43, 226, 0.3)');
            gradient.addColorStop(0.5, 'rgba(75, 0, 130, 0.2)');
            gradient.addColorStop(1, 'transparent');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Accretion disk (rotating)
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const diskRadius = currentRadius * 1.5;
            const x = Math.cos(angle) * diskRadius;
            const y = Math.sin(angle) * diskRadius * 0.3; // Flatten for disk effect

            ctx.fillStyle = `rgba(138, 43, 226, ${0.6 - i * 0.05})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#8a2be2';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // Main black hole body
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, currentRadius
        );
        gradient.addColorStop(0, '#000000');
        gradient.addColorStop(0.4, '#1a0033');
        gradient.addColorStop(0.7, '#4b0082');
        gradient.addColorStop(1, '#8a2be2');

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#8a2be2';
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        // Event horizon (pure black center)
        ctx.fillStyle = '#000000';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Bright edge highlight
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#9370db';
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius * 0.95, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.radius < 0;
    }

    // Helper for collision detection
    get width() { return this.radius * 2; }
    get height() { return this.radius * 2; }
}

class Comet {
    constructor() {
        this.width = 30;
        this.height = 30;
        this.speed = 3 + Math.random() * 2;
        this.rotation = 0;
        this.tailParticles = [];

        // Random movement direction
        const directions = ['bottom-up', 'top-down', 'diagonal-bl-tr', 'diagonal-br-tl', 'diagonal-tl-br', 'diagonal-tr-bl'];
        this.direction = directions[Math.floor(Math.random() * directions.length)];

        // Set starting position and velocity based on direction
        this.setupMovement();
    }

    setupMovement() {
        switch (this.direction) {
            case 'bottom-up':
                this.x = Math.random() * (canvas.width - this.width);
                this.y = canvas.height + 50;
                this.vx = 0;
                this.vy = -this.speed;
                break;
            case 'top-down':
                this.x = Math.random() * (canvas.width - this.width);
                this.y = -50;
                this.vx = 0;
                this.vy = this.speed;
                break;
            case 'diagonal-bl-tr': // Bottom-left to top-right
                this.x = -50;
                this.y = canvas.height + 50;
                this.vx = this.speed * 0.7;
                this.vy = -this.speed * 0.7;
                break;
            case 'diagonal-br-tl': // Bottom-right to top-left
                this.x = canvas.width + 50;
                this.y = canvas.height + 50;
                this.vx = -this.speed * 0.7;
                this.vy = -this.speed * 0.7;
                break;
            case 'diagonal-tl-br': // Top-left to bottom-right
                this.x = -50;
                this.y = -50;
                this.vx = this.speed * 0.7;
                this.vy = this.speed * 0.7;
                break;
            case 'diagonal-tr-bl': // Top-right to bottom-left
                this.x = canvas.width + 50;
                this.y = -50;
                this.vx = -this.speed * 0.7;
                this.vy = this.speed * 0.7;
                break;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += 0.05;

        // Create tail particles
        if (Math.random() > 0.7) {
            this.tailParticles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                size: Math.random() * 4 + 2,
                life: 1,
                vx: -this.vx * 0.3 + (Math.random() - 0.5) * 2,
                vy: -this.vy * 0.3 + (Math.random() - 0.5) * 2
            });
        }

        // Update tail particles
        this.tailParticles = this.tailParticles.filter(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.life -= 0.02;
            return p.life > 0;
        });
    }

    draw() {
        ctx.save();

        // Draw tail particles
        this.tailParticles.forEach(p => {
            const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            gradient.addColorStop(0, `rgba(255, 200, 100, ${p.life})`);
            gradient.addColorStop(0.5, `rgba(255, 150, 50, ${p.life * 0.7})`);
            gradient.addColorStop(1, `rgba(255, 100, 0, 0)`);

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw comet tail (long glow in opposite direction of movement)
        const tailAngle = Math.atan2(-this.vy, -this.vx);
        const tailLength = 100;

        const tailGradient = ctx.createLinearGradient(
            this.x + this.width / 2, this.y + this.height / 2,
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength
        );
        tailGradient.addColorStop(0, 'rgba(255, 200, 100, 0.8)');
        tailGradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.4)');
        tailGradient.addColorStop(1, 'transparent');

        ctx.fillStyle = tailGradient;
        ctx.beginPath();
        const perpAngle = tailAngle + Math.PI / 2;
        ctx.moveTo(
            this.x + this.width / 2 + Math.cos(perpAngle) * 10,
            this.y + this.height / 2 + Math.sin(perpAngle) * 10
        );
        ctx.lineTo(
            this.x + this.width / 2 - Math.cos(perpAngle) * 10,
            this.y + this.height / 2 - Math.sin(perpAngle) * 10
        );
        ctx.lineTo(
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength - Math.cos(perpAngle) * 5,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength - Math.sin(perpAngle) * 5
        );
        ctx.lineTo(
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength + Math.cos(perpAngle) * 5,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength + Math.sin(perpAngle) * 5
        );
        ctx.closePath();
        ctx.fill();

        // Draw comet body
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Outer glow
        const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width);
        glowGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
        glowGradient.addColorStop(0.3, 'rgba(255, 200, 100, 0.8)');
        glowGradient.addColorStop(0.6, 'rgba(255, 150, 50, 0.4)');
        glowGradient.addColorStop(1, 'transparent');

        ctx.fillStyle = glowGradient;
        ctx.shadowBlur = 30;
        ctx.shadowColor = 'rgba(255, 200, 100, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, this.width, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffcc00';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fill();

        // Add sparkles
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8 + this.rotation;
            const dist = this.width / 2;
            const x = Math.cos(angle) * dist;
            const y = Math.sin(angle) * dist;

            ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + Math.random() * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    isOffScreen() {
        return this.x < -100 || this.x > canvas.width + 100 ||
            this.y < -100 || this.y > canvas.height + 100;
    }
}

class Satellite {
    constructor() {
        this.width = 30;
        this.height = 30;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50;
        this.speed = 2;
        this.type = 'triple';
        this.angle = 0;
    }

    update() {
        this.y += this.speed;
        this.angle += 0.05;
        this.x += Math.sin(this.angle) * 1.5; // Gentle floating motion
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Draw satellite body
        ctx.fillStyle = '#00aaff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00aaff';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Draw orbiting rings
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 5, this.angle, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 5, -this.angle, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Supernova {
    constructor() {
        this.width = 35;
        this.height = 35;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50;
        this.speed = 1.5;
        this.type = 'radial';
        this.pulse = 0;
    }

    update() {
        this.y += this.speed;
        this.pulse += 0.1;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Pulsing core
        const scale = 1 + Math.sin(this.pulse) * 0.2;
        ctx.scale(scale, scale);

        // Star shape
        ctx.fillStyle = '#ff00ff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff00ff';

        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const r = i % 2 === 0 ? 15 : 5;
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();

        // Inner glow
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}
