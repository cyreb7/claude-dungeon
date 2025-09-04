class Actor {
    static DAMAGE_TYPES = {
        PHYSICAL: 'physical',
        FIRE: 'fire',
        WATER: 'water',
        LIGHTNING: 'lightning'
    };
    
    constructor(name, hp, maxHp, exp = 0, level = 1, baseStats = {}) {
        this.id = baseStats.id || `${name.replace(/\s/g, '_')}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.name = name;
        this.hp = hp;
        this.maxHp = maxHp || hp;
        this.exp = exp;
        this.level = level;
        
        this.baseAttack = baseStats.attack || 5;
        this.baseDefense = baseStats.defense || 5;
        this.baseHp = baseStats.hp || 100;
        this.damageType = baseStats.damageType || Actor.DAMAGE_TYPES.PHYSICAL;
        this.weakness = baseStats.weakness || null;
    }
    
    get attack() {
        return this.baseAttack + (this.level - 1) * 2;
    }
    
    get defense() {
        return this.baseDefense + (this.level - 1);
    }
    
    isAlive() {
        return this.hp > 0;
    }
    
    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
    }
    
    heal() {
        this.hp = this.maxHp;
    }
    
    addExp(amount) {
        if (!this.isAlive()) return false;
        
        this.exp += amount;
        if (this.exp >= 100) {
            this.levelUp();
            return true;
        }
        return false;
    }
    
    levelUp() {
        this.level++;
        this.exp = this.exp % 100;
        this.heal();
    }
    
    get defeated() {
        return this.hp <= 0;
    }
    
    set defeated(value) {
        if (value) {
            this.hp = 0;
        }
    }
}

export default Actor;