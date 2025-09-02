import path from 'path';
import Actor from './Actor.js';

class EnemyManager {
    static ENEMY_TYPES = [
        '🦇 Bat',
        '🕷️ Spider',
        '👹 Goblin',
        '🐉 Dragon',
        '👻 Ghost',
        '🧟 Zombie'
    ];
    
    static ENEMY_STATS = {
        '🦇 Bat': {
            attack: 6,
            defense: 3,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.FIRE
        },
        '🕷️ Spider': {
            attack: 7,
            defense: 4,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.FIRE
        },
        '👹 Goblin': {
            attack: 8,
            defense: 5,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.WATER
        },
        '🐉 Dragon': {
            attack: 12,
            defense: 8,
            damageType: Actor.DAMAGE_TYPES.FIRE,
            weakness: Actor.DAMAGE_TYPES.WATER
        },
        '👻 Ghost': {
            attack: 9,
            defense: 2,
            damageType: Actor.DAMAGE_TYPES.LIGHTNING,
            weakness: Actor.DAMAGE_TYPES.PHYSICAL
        },
        '🧟 Zombie': {
            attack: 6,
            defense: 7,
            damageType: Actor.DAMAGE_TYPES.WATER,
            weakness: Actor.DAMAGE_TYPES.FIRE
        }
    };
    
    constructor(enemies = [], filesRead = []) {
        this.enemies = enemies.map(enemy => {
            if (enemy instanceof Actor) return enemy;
            
            const enemyType = enemy.name.split(' ')[0];
            const stats = EnemyManager.ENEMY_STATS[enemyType] || {};
            
            return new Actor(
                enemy.name,
                enemy.hp,
                enemy.maxHp,
                enemy.exp || 0,
                enemy.level || 1,
                {
                    attack: enemy.baseAttack || stats.attack || 5,
                    defense: enemy.baseDefense || stats.defense || 5,
                    hp: enemy.baseHp || 100,
                    damageType: enemy.damageType || stats.damageType || Actor.DAMAGE_TYPES.PHYSICAL,
                    weakness: enemy.weakness || stats.weakness || null
                }
            );
        });
        this.filesRead = new Set(filesRead);
    }
    
    spawnFromFiles(newFiles, writtenFiles = new Set()) {
        for (const file of newFiles) {
            if (!this.filesRead.has(file)) {
                this.filesRead.add(file);
                const fileName = path.basename(file);
                const isWritten = writtenFiles.has(file);
                
                const enemyType = isWritten
                    ? this.getStrongerEnemyType()
                    : this.getNormalEnemyType();
                
                const truncatedName = fileName.length > 15 
                    ? fileName.substring(0, 15) + '...' 
                    : fileName;
                
                const hp = isWritten
                    ? Math.floor(Math.random() * 60) + 50  // 50-109 HP for written files
                    : Math.floor(Math.random() * 50) + 30; // 30-79 HP for read files
                
                const stats = EnemyManager.ENEMY_STATS[enemyType] || {};
                this.enemies.push(new Actor(
                    `${enemyType} (${truncatedName})`,
                    hp,
                    hp,
                    0,
                    1,
                    stats
                ));
            }
        }
        
        return {
            enemies: this.enemies,
            filesRead: Array.from(this.filesRead)
        };
    }
    
    getNormalEnemyType() {
        return EnemyManager.ENEMY_TYPES[
            Math.floor(Math.random() * EnemyManager.ENEMY_TYPES.length)
        ];
    }
    
    getStrongerEnemyType() {
        const STRONGER_ENEMIES = ['🐉 Dragon', '👻 Ghost', '🧟 Zombie'];
        return STRONGER_ENEMIES[
            Math.floor(Math.random() * STRONGER_ENEMIES.length)
        ];
    }
    
    getStats() {
        const alive = this.enemies.filter(e => e.isAlive());
        
        return {
            aliveCount: alive.length,
            totalCount: this.enemies.length,
            nextEnemy: alive[0] || null,
            alive
        };
    }
}

export default EnemyManager;