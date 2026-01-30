// ==================== GAME STATE ====================
const gameState = {
    isRunning: false,
    score: 0,
    enemiesKilled: 0,
    lastSpawnTime: 0,
    lastStarSpawnTime: 0,
    blackHoleSpawned: false,
    blackHoleSpawnTime: 0,
    currentSpawnInterval: CONFIG.spawnInterval,
    gameStartTime: 0,
    survivalTime: 0,
    gamePhase: 0,
    explosionActive: false,
    explosionStartTime: 0,
    explosionDuration: 3000,
    explosionIntensity: 0,
    weaponType: 'normal', // 'normal', 'triple', 'radial'
    weaponPowerUpTime: 0, // When power-up was collected
    hasInfiniteLife: false, // Added for compatibility if needed, though replaced by healing
    lastCometSpawnTime: 0,
    nextCometInterval: 0,
    lastPowerUpSpawnTime: 0,
    nextPowerUpInterval: 0,
    lastBlackHoleSpawnTime: 0,
    nextBlackHoleInterval: 0,
    bossSpawned: false,
    bossActive: false
};
