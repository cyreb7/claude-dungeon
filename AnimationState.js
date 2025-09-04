class AnimationState {
    constructor(existingState = null) {
        if (existingState) {
            this.sections = existingState.sections;
            this.animationQueue = existingState.animationQueue || [];
        } else {
            this.sections = {
                general: {
                    slots: [],
                    pending: []
                },
                heroes: {
                    slots: [],
                    pending: []
                },
                action: {
                    slots: [],
                    pending: []
                },
                enemies: {
                    slots: [],
                    pending: []
                }
            };
            this.animationQueue = [];
        }
    }

    addHeroSlot(hero, animation = null) {
        const slot = {
            id: `hero_${hero.id || Date.now()}`,
            actor: hero,
            animation: animation
        };
        
        if (animation) {
            this.sections.heroes.pending.push(slot);
        } else {
            this.sections.heroes.slots.push(slot);
        }
    }

    addEnemySlot(enemy, animation = null) {
        const slot = {
            id: `enemy_${enemy.id || Date.now()}`,
            actor: enemy,
            animation: animation
        };
        
        if (animation) {
            this.sections.enemies.pending.push(slot);
        } else {
            this.sections.enemies.slots.push(slot);
        }
    }

    queueAnimation(type, data) {
        const animation = {
            type: type,
            frame: 0,
            maxFrames: this.getMaxFrames(type),
            data: data,
            id: `anim_${Date.now()}_${Math.random()}`
        };
        
        if (type === 'attack' || type === 'defend' || type === 'critical') {
            this.sections.action.slots.push({
                id: animation.id,
                animation: animation
            });
        } else if (type === 'death') {
            const section = data.isHero ? 'heroes' : 'enemies';
            const slot = this.findSlotByActor(section, data.actor);
            if (slot) {
                slot.animation = animation;
                slot.actor = null;
                animation.data.prevActor = data.actor;
            }
        } else if (type === 'spawn') {
            const section = data.isHero ? 'heroes' : 'enemies';
            this.sections[section].pending.push({
                id: `${section}_${Date.now()}`,
                actor: data.actor,
                animation: animation
            });
        }
        
        this.animationQueue.push(animation);
    }

    findSlotByActor(section, actor) {
        return this.sections[section].slots.find(slot => 
            slot.actor && slot.actor.id === actor.id
        );
    }

    advanceAnimations() {
        Object.values(this.sections).forEach(section => {
            section.slots = section.slots.map(slot => {
                if (slot.animation) {
                    slot.animation.frame++;
                    
                    if (slot.animation.frame >= slot.animation.maxFrames) {
                        if (slot.animation.type === 'death') {
                            return null;
                        }
                        slot.animation = null;
                    }
                }
                return slot;
            }).filter(Boolean);
            
            while (section.pending.length > 0 && this.hasAvailableSlot(section)) {
                const pendingSlot = section.pending.shift();
                section.slots.push(pendingSlot);
            }
        });
        
        this.sections.action.slots = this.sections.action.slots.filter(slot => {
            if (slot.animation) {
                slot.animation.frame++;
                return slot.animation.frame < slot.animation.maxFrames;
            }
            return false;
        });
        
        this.animationQueue = this.animationQueue.filter(anim => 
            anim.frame < anim.maxFrames
        );
    }

    hasAvailableSlot(section) {
        const MAX_SLOTS = {
            general: 2,
            heroes: 5,
            action: 2,
            enemies: 5
        };
        
        const sectionName = Object.keys(this.sections).find(key => 
            this.sections[key] === section
        );
        
        return section.slots.length < (MAX_SLOTS[sectionName] || 3);
    }

    getMaxFrames(type) {
        const frames = {
            'attack': 3,
            'defend': 2,
            'critical': 4,
            'death': 4,
            'spawn': 3,
            'levelup': 2,
            'hurt': 2
        };
        return frames[type] || 2;
    }

    hasActiveAnimations() {
        return this.animationQueue.length > 0 || 
            Object.values(this.sections).some(section => 
                section.slots.some(slot => slot.animation) ||
                section.pending.length > 0
            );
    }

    syncWithActors(heroes, enemies) {
        const heroIds = new Set(heroes.map(h => h.id));
        this.sections.heroes.slots = this.sections.heroes.slots.filter(slot => {
            if (slot.actor && !heroIds.has(slot.actor.id) && !slot.animation) {
                this.queueAnimation('death', { actor: slot.actor, isHero: true });
                return true;
            }
            return slot.actor || slot.animation;
        });
        
        heroes.forEach(hero => {
            if (!this.findSlotByActor('heroes', hero)) {
                const hasSpawnAnim = this.sections.heroes.pending.some(p => 
                    p.actor && p.actor.id === hero.id
                );
                if (!hasSpawnAnim) {
                    this.addHeroSlot(hero);
                }
            }
        });
        
        const enemyIds = new Set(enemies.map(e => e.id));
        this.sections.enemies.slots = this.sections.enemies.slots.filter(slot => {
            if (slot.actor && !enemyIds.has(slot.actor.id) && !slot.animation) {
                this.queueAnimation('death', { actor: slot.actor, isHero: false });
                return true;
            }
            return slot.actor || slot.animation;
        });
        
        enemies.forEach(enemy => {
            if (!this.findSlotByActor('enemies', enemy)) {
                const hasSpawnAnim = this.sections.enemies.pending.some(p => 
                    p.actor && p.actor.id === enemy.id
                );
                if (!hasSpawnAnim) {
                    this.addEnemySlot(enemy);
                }
            }
        });
    }

    toJSON() {
        return {
            sections: this.sections,
            animationQueue: this.animationQueue
        };
    }
}

export default AnimationState;