// ==================== GAME CONFIGURATION ====================
const CONFIG = {
    canvas: {
        width: window.innerWidth,
        height: window.innerHeight
    },
    player: {
        radius: 25,
        speed: 5,
        maxHealth: 100,
        startX: 150,
        startY: null, // Will be set to center on init
        fireRate: 300 // ms between shots
    },
    enemies: {
        small: {
            width: 30,
            height: 30,
            speed: 4,
            color: '#4c9be6',
            glowColor: 'rgba(76, 155, 230, 0.6)',
            canShoot: false,
            dodgeable: true,
            spawnChance: 0.4
        },
        medium: {
            width: 50,
            height: 50,
            speed: 3,
            color: '#e6a84c',
            glowColor: 'rgba(230, 168, 76, 0.6)',
            canShoot: true,
            shootInterval: 2000,
            dodgeable: true,
            spawnChance: 0.35
        },
        large: {
            width: 80,
            height: 80,
            speed: 2,
            color: '#e64c4c',
            glowColor: 'rgba(230, 76, 76, 0.7)',
            canShoot: true,
            shootInterval: 1500,
            dodgeable: false,
            spawnChance: 0.25
        }
    },
    bullet: {
        width: 30,
        height: 30,
        speed: 10,
        color: '#00ffff',
        damage: 50
    },
    enemyBullet: {
        width: 30,
        height: 30,
        speed: 6,
        color: '#ff3366',
        damage: 50
    },
    star: {
        width: 25,
        height: 25,
        speed: 2,
        healAmount: 20,
        spawnInterval: 8000
    },
    blackHole: {
        radius: 20,
        speed: 1.5,
        spawnOnce: false // Multiple spawns after 1 minute
    },
    boss: {
        width: 200,
        height: 200,
        speed: 1,
        maxHealth: 1000,
        shootInterval: 300, // Shoots every 300ms (very fast)
        bulletSpeed: 8,
        bulletDamage: 50
    },
    spawnInterval: 1500,
    difficultyIncrease: 0.98,
    minSpawnInterval: 200, // Minimum spawn interval for maximum chaos
    difficultyAcceleration: 0.9995 // Gradual difficulty increase over time
};
