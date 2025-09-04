class Battle {
    constructor(party, enemyManager, animationState) {
        this.party = party;
        this.enemyManager = enemyManager;
        this.animationState = animationState;
    }
    
    run(gameState) {
        const partyStats = this.party.getStats();
        const enemyStats = this.enemyManager.getStats();
        
        if (!this.canBattle(partyStats, enemyStats)) {
            return;
        }
        
        if (this.animationState && this.animationState.hasActiveAnimations()) {
            return;
        }
        
        gameState.incrementTurns();
        
        const attackResults = this.performPartyAttack(enemyStats.nextEnemy, partyStats);
        
        if (this.animationState && attackResults.length > 0) {
            attackResults.forEach(result => {
                this.animationState.queueAnimation('attack', {
                    source: result.attacker.id,
                    target: result.target.id,
                    damage: result.damage,
                    damageType: result.attacker.damageType,
                    isHero: true
                });
            });
        }
        
        if (this.isEnemyDefeated(enemyStats.nextEnemy)) {
            if (this.animationState) {
                this.animationState.queueAnimation('death', {
                    actor: enemyStats.nextEnemy,
                    isHero: false
                });
            }
            this.handleEnemyDefeat(partyStats);
        } else {
            const counterResult = this.performEnemyCounterAttack(enemyStats.nextEnemy, partyStats);
            if (this.animationState && counterResult) {
                this.animationState.queueAnimation('attack', {
                    source: counterResult.attacker.id,
                    target: counterResult.target.id,
                    damage: counterResult.damage,
                    damageType: counterResult.attacker.damageType,
                    isHero: false
                });
                
                if (counterResult.targetDied) {
                    this.animationState.queueAnimation('death', {
                        actor: counterResult.target,
                        isHero: true
                    });
                }
            }
        }
    }
    
    canBattle(partyStats, enemyStats) {
        return enemyStats.aliveCount > 0 && partyStats.aliveCount > 0;
    }
    
    performPartyAttack(enemy, partyStats) {
        const results = [];
        partyStats.alive.forEach(hero => {
            if (enemy.isAlive() && hero.isAlive()) {
                const damage = this.calculateDamage(hero, enemy);
                enemy.takeDamage(damage);
                results.push({
                    attacker: hero,
                    target: enemy,
                    damage: damage
                });
            }
        });
        return results;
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
        if (partyStats.aliveCount === 0 || !enemy.isAlive()) return null;
        
        const target = this.selectRandomTarget(partyStats.alive);
        const damage = this.calculateDamage(enemy, target);
        const prevHp = target.hp;
        target.takeDamage(damage);
        
        return {
            attacker: enemy,
            target: target,
            damage: damage,
            targetDied: prevHp > 0 && target.hp <= 0
        };
    }
    
    selectRandomTarget(aliveMembers) {
        return aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
    }
}

export default Battle;