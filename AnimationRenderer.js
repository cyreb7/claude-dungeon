class AnimationRenderer {
    static DAMAGE_TYPE_ICONS = {
        physical: "⚔️",
        fire: "🔥",
        water: "💧",
        lightning: "⚡",
    };

    static ANIMATION_FRAMES = {
        attack: [
            (data) => `${this.DAMAGE_TYPE_ICONS[data.damageType] || "⚔️"}→`,
            (data) => `💥${data.damage}`,
            (data) => `✨`
        ],
        critical: [
            (data) => `${this.DAMAGE_TYPE_ICONS[data.damageType] || "⚔️"}⚡`,
            (data) => `💥${data.damage}!`,
            (data) => `✨💫`,
            (data) => ``
        ],
        defend: [
            (data) => `🛡️`,
            (data) => `✓`
        ],
        death: [
            (data) => `💀`,
            (data) => `☠️`,
            (data) => `💨`,
            (data) => ``
        ],
        spawn: [
            (data) => `✨`,
            (data) => `★`,
            (data) => ``
        ],
        levelup: [
            (data) => `📈${data.level}`,
            (data) => `LV${data.level}!`
        ],
        hurt: [
            (data) => `💔`,
            (data) => `-${data.damage}`
        ]
    };

    static renderAnimation(animation) {
        if (!animation) return '';
        
        const frames = this.ANIMATION_FRAMES[animation.type];
        if (!frames || !frames[animation.frame]) return '';
        
        return frames[animation.frame](animation.data || {});
    }

    static renderActorWithAnimation(slot) {
        if (!slot) return '';
        
        if (slot.animation) {
            if (slot.animation.type === 'death' && slot.animation.data.prevActor) {
                const deathFrame = this.renderAnimation(slot.animation);
                if (deathFrame) {
                    const actor = slot.animation.data.prevActor;
                    const emoji = actor.name.split(" ")[0];
                    return `${emoji}${deathFrame}`;
                }
                return '';
            } else if (slot.animation.type === 'spawn' && slot.actor) {
                const spawnFrame = this.renderAnimation(slot.animation);
                return `${spawnFrame}${this.renderActor(slot.actor)}`;
            } else if (slot.animation.type === 'hurt' && slot.actor) {
                const hurtFrame = this.renderAnimation(slot.animation);
                return `${this.renderActor(slot.actor)}${hurtFrame}`;
            }
        }
        
        if (slot.actor) {
            return this.renderActor(slot.actor);
        }
        
        return '';
    }

    static renderActor(actor) {
        if (!actor) return '';
        
        const emoji = actor.name.split(" ")[0];
        const hpPercent = Math.min(99, Math.round((actor.hp / actor.maxHp) * 100));
        const formattedHp = String(hpPercent).padStart(2, "0");
        const damageIcon = this.DAMAGE_TYPE_ICONS[actor.damageType] || "";
        
        return `${emoji}${damageIcon}${formattedHp}`;
    }

    static renderSection(section, maxDisplay = 5) {
        const rendered = [];
        
        for (let i = 0; i < Math.min(section.slots.length, maxDisplay); i++) {
            const slot = section.slots[i];
            
            if (slot.animation && !slot.actor) {
                const animRender = this.renderAnimation(slot.animation);
                if (animRender) {
                    rendered.push(animRender);
                }
            } else {
                const actorRender = this.renderActorWithAnimation(slot);
                if (actorRender) {
                    rendered.push(actorRender);
                }
            }
        }
        
        const remaining = section.slots.length - maxDisplay;
        if (remaining > 0) {
            rendered.push(`+${remaining}`);
        }
        
        return rendered.join(' ');
    }

    static renderGeneralSection(gameState, section) {
        const turns = `🏰T${gameState.getTurns()}`;
        
        const generalAnimations = section.slots
            .map(slot => this.renderAnimation(slot.animation))
            .filter(Boolean)
            .join(' ');
        
        return generalAnimations ? `${turns} ${generalAnimations}` : turns;
    }

    static renderHeroSection(section) {
        return this.renderSection(section, 4);
    }

    static renderActionSection(section) {
        const actions = section.slots
            .map(slot => this.renderAnimation(slot.animation))
            .filter(Boolean)
            .join(' ');
        
        return actions || '';
    }

    static renderEnemySection(section) {
        return this.renderSection(section, 3);
    }

    static createStatusLine(gameState, animationState) {
        const general = this.renderGeneralSection(gameState, animationState.sections.general);
        const heroes = this.renderHeroSection(animationState.sections.heroes);
        const action = this.renderActionSection(animationState.sections.action);
        const enemies = this.renderEnemySection(animationState.sections.enemies);
        
        const sections = [general];
        
        if (heroes) sections.push(heroes);
        if (action) sections.push(action);
        if (enemies) sections.push(enemies);
        
        if (sections.length === 1) {
            return `${general} | No active party | Ready for adventure`;
        }
        
        return sections.join(' | ');
    }
}

export default AnimationRenderer;