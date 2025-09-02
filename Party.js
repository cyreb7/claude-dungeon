import Actor from './Actor.js';

class Party {
    static HEROES = {
        '⚔️ Knight': {
            attack: 8,
            defense: 10,
            hp: 100,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.LIGHTNING
        },
        '🏹 Archer': {
            attack: 10,
            defense: 6,
            hp: 80,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.FIRE
        },
        '🧙 Wizard': {
            attack: 12,
            defense: 4,
            hp: 70,
            damageType: Actor.DAMAGE_TYPES.FIRE,
            weakness: Actor.DAMAGE_TYPES.WATER
        },
        '🗡️ Rogue': {
            attack: 11,
            defense: 5,
            hp: 75,
            damageType: Actor.DAMAGE_TYPES.LIGHTNING,
            weakness: Actor.DAMAGE_TYPES.PHYSICAL
        },
        '🛡️ Paladin': {
            attack: 7,
            defense: 12,
            hp: 110,
            damageType: Actor.DAMAGE_TYPES.PHYSICAL,
            weakness: Actor.DAMAGE_TYPES.FIRE
        },
        '🔮 Sorcerer': {
            attack: 10,
            defense: 6,
            hp: 80,
            damageType: Actor.DAMAGE_TYPES.WATER,
            weakness: Actor.DAMAGE_TYPES.LIGHTNING
        }
    };
    
    static MAX_SIZE = 6;
    
    constructor(partyMembers = []) {
        this.members = partyMembers.map(member => {
            if (member instanceof Actor) {
                return member;
            }
            const heroName = member.name;
            const stats = Party.HEROES[heroName] || {};
            return new Actor(
                member.name, 
                member.hp, 
                member.maxHp, 
                member.exp || 0, 
                member.level || 1,
                {
                    attack: member.baseAttack || stats.attack || 5,
                    defense: member.baseDefense || stats.defense || 5,
                    hp: member.baseHp || stats.hp || 100,
                    damageType: member.damageType || stats.damageType || Actor.DAMAGE_TYPES.PHYSICAL,
                    weakness: member.weakness || stats.weakness || null
                }
            );
        });
    }
    
    addMembers(targetCount) {
        targetCount = Math.min(targetCount, Party.MAX_SIZE);
        const heroNames = Object.keys(Party.HEROES);
        
        while (this.members.length < targetCount && this.members.length < heroNames.length) {
            const heroName = heroNames[this.members.length];
            const stats = Party.HEROES[heroName];
            const maxHp = stats.hp;
            this.members.push(new Actor(heroName, maxHp, maxHp, 0, 1, stats));
        }
        
        return this.members;
    }
    
    getStats() {
        const alive = this.members.filter(p => p.isAlive());
        const totalHP = this.members.reduce((sum, p) => sum + p.hp, 0);
        const maxHP = this.members.reduce((sum, p) => sum + p.maxHp, 0);
        
        return {
            aliveCount: alive.length,
            totalCount: this.members.length,
            totalHP,
            maxHP,
            hpPercent: maxHP > 0 ? Math.round((totalHP / maxHP) * 10) : 0,
            alive
        };
    }
    
    healAll() {
        this.members.forEach(member => member.heal());
    }
}

export default Party;