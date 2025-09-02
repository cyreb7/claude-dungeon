class Battle {
    constructor(party, enemyManager) {
        this.party = party;
        this.enemyManager = enemyManager;
    }
    
    run(gameState) {
        const partyStats = this.party.getStats();
        const enemyStats = this.enemyManager.getStats();
        
        if (!this.canBattle(partyStats, enemyStats)) {
            return;
        }
        
        gameState.incrementTurns();
        
        this.performPartyAttack(enemyStats.nextEnemy, partyStats);
        
        if (this.isEnemyDefeated(enemyStats.nextEnemy)) {
            this.handleEnemyDefeat(partyStats);
        } else {
            this.performEnemyCounterAttack(enemyStats.nextEnemy, partyStats);
        }
    }
    
    canBattle(partyStats, enemyStats) {
        return enemyStats.aliveCount > 0 && partyStats.aliveCount > 0;
    }
    
    performPartyAttack(enemy, partyStats) {
        partyStats.alive.forEach(hero => {
            if (enemy.isAlive() && hero.isAlive()) {
                const damage = this.calculateDamage(hero, enemy);
                enemy.takeDamage(damage);
            }
        });
    }
    
    calculateDamage(attacker, defender) {
        let effectiveDefense = defender.defense;
        
        if (attacker.damageType === defender.weakness) {
            effectiveDefense = Math.floor(defender.defense / 2);
        }
        
        const damage = Math.max(1, attacker.attack - effectiveDefense);
        return damage;
    }
    
    isEnemyDefeated(enemy) {
        return !enemy.isAlive();
    }
    
    handleEnemyDefeat(partyStats) {
        const xpPerHero = Math.floor(50 / partyStats.aliveCount);
        
        partyStats.alive.forEach(hero => {
            hero.addExp(xpPerHero);
        });
    }
    
    performEnemyCounterAttack(enemy, partyStats) {
        if (partyStats.aliveCount === 0 || !enemy.isAlive()) return;
        
        const target = this.selectRandomTarget(partyStats.alive);
        const damage = this.calculateDamage(enemy, target);
        target.takeDamage(damage);
    }
    
    selectRandomTarget(aliveMembers) {
        return aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
    }
}

export default Battle;