// ==================== ANIMATED SPACE BACKGROUND ====================
class SpaceBackground {
    constructor() {
        this.stars = [];
        this.planets = [];
        this.nebulaClouds = [];
        this.initialize();
    }

    initialize() {
        // Create diverse star field (150+ stars)
        // Bright twinkling stars
        for (let i = 0; i < 50; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 1.5,
                brightness: 0.8 + Math.random() * 0.2,
                twinkleSpeed: 0.02 + Math.random() * 0.03,
                twinklePhase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.5,
                type: 'bright'
            });
        }

        // Medium stars
        for (let i = 0; i < 60; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.5 + 0.8,
                brightness: 0.5 + Math.random() * 0.3,
                twinkleSpeed: 0.01 + Math.random() * 0.02,
                twinklePhase: Math.random() * Math.PI * 2,
                speed: 0.2 + Math.random() * 0.3,
                type: 'medium'
            });
        }

        // Dim background stars
        for (let i = 0; i < 50; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1 + 0.5,
                brightness: 0.2 + Math.random() * 0.3,
                twinkleSpeed: 0.005 + Math.random() * 0.01,
                twinklePhase: Math.random() * Math.PI * 2,
                speed: 0.1 + Math.random() * 0.2,
                type: 'dim'
            });
        }

        // Create planets (3-5 planets)
        const planetCount = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < planetCount; i++) {
            this.planets.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: 40 + Math.random() * 80,
                color: this.getRandomPlanetColor(),
                speed: 0.05 + Math.random() * 0.15,
                rotation: Math.random() * Math.PI * 2,
                hasRings: Math.random() > 0.7
            });
        }

        // Create nebula clouds (5-8 clouds)
        const nebulaCount = 5 + Math.floor(Math.random() * 4);
        for (let i = 0; i < nebulaCount; i++) {
            this.nebulaClouds.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: 150 + Math.random() * 250,
                color: this.getRandomNebulaColor(),
                speed: 0.03 + Math.random() * 0.07,
                opacity: 0.1 + Math.random() * 0.15
            });
        }
    }

    getRandomPlanetColor() {
        const colors = [
            'rgba(180, 140, 100, 0.6)', // Brown
            'rgba(100, 150, 200, 0.6)', // Blue
            'rgba(200, 150, 100, 0.6)', // Orange
            'rgba(150, 100, 150, 0.6)', // Purple
            'rgba(100, 180, 150, 0.6)'  // Teal
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    getRandomNebulaColor() {
        const colors = [
            'rgba(138, 43, 226, 0.15)',  // Purple
            'rgba(75, 0, 130, 0.12)',    // Indigo
            'rgba(230, 76, 155, 0.1)',   // Pink
            'rgba(76, 155, 230, 0.12)'   // Blue
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        // Update stars
        this.stars.forEach(star => {
            star.x -= star.speed;
            if (star.x < -10) {
                star.x = canvas.width + 10;
                star.y = Math.random() * canvas.height;
            }
            star.twinklePhase += star.twinkleSpeed;
        });

        // Update planets
        this.planets.forEach(planet => {
            planet.x -= planet.speed;
            if (planet.x < -planet.size - 50) {
                planet.x = canvas.width + planet.size + 50;
                planet.y = Math.random() * canvas.height;
            }
            planet.rotation += 0.001;
        });

        // Update nebula clouds
        this.nebulaClouds.forEach(cloud => {
            cloud.x -= cloud.speed;
            if (cloud.x < -cloud.size) {
                cloud.x = canvas.width + cloud.size;
                cloud.y = Math.random() * canvas.height;
            }
        });
    }

    draw() {
        ctx.save();

        // Draw nebula clouds (background layer)
        this.nebulaClouds.forEach(cloud => {
            const gradient = ctx.createRadialGradient(
                cloud.x, cloud.y, 0,
                cloud.x, cloud.y, cloud.size
            );
            gradient.addColorStop(0, cloud.color);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.globalAlpha = cloud.opacity;
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.globalAlpha = 1;

        // Draw planets (middle layer)
        this.planets.forEach(planet => {
            // Planet body with gradient
            const gradient = ctx.createRadialGradient(
                planet.x - planet.size * 0.3, planet.y - planet.size * 0.3, planet.size * 0.1,
                planet.x, planet.y, planet.size
            );
            gradient.addColorStop(0, planet.color.replace('0.6', '0.8'));
            gradient.addColorStop(1, planet.color.replace('0.6', '0.3'));

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(planet.x, planet.y, planet.size, 0, Math.PI * 2);
            ctx.fill();

            // Atmospheric glow
            const glowGradient = ctx.createRadialGradient(
                planet.x, planet.y, planet.size,
                planet.x, planet.y, planet.size * 1.3
            );
            glowGradient.addColorStop(0, planet.color.replace('0.6', '0.2'));
            glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(planet.x, planet.y, planet.size * 1.3, 0, Math.PI * 2);
            ctx.fill();

            // Rings (if applicable)
            if (planet.hasRings) {
                ctx.strokeStyle = planet.color.replace('0.6', '0.4');
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(planet.x, planet.y, planet.size * 1.5, planet.size * 0.3, planet.rotation, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // Draw stars (foreground layer)
        this.stars.forEach(star => {
            const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7;
            const alpha = star.brightness * twinkle;

            // Star glow
            if (star.type === 'bright') {
                ctx.shadowBlur = 8;
                ctx.shadowColor = `rgba(255, 255, 255, ${alpha})`;
            } else {
                ctx.shadowBlur = 0;
            }

            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();

            // Add cross sparkle for bright stars
            if (star.type === 'bright' && twinkle > 0.85) {
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(star.x - star.size * 2, star.y);
                ctx.lineTo(star.x + star.size * 2, star.y);
                ctx.moveTo(star.x, star.y - star.size * 2);
                ctx.lineTo(star.x, star.y + star.size * 2);
                ctx.stroke();
            }
        });

        ctx.shadowBlur = 0;
        ctx.restore();
    }
}

const spaceBackground = new SpaceBackground();
