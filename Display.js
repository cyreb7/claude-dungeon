import AnimationRenderer from './AnimationRenderer.js';

class Display {
  static createStatusLine(gameState, animationState, partyStats, enemyStats) {
    if (animationState) {
      return AnimationRenderer.createStatusLine(gameState, animationState);
    }
    
    return this.createLegacyStatusLine(gameState, partyStats, enemyStats);
  }

  static createLegacyStatusLine(gameState, partyStats, enemyStats) {
    const hpBar = "█".repeat(partyStats.hpPercent) + "░".repeat(10 - partyStats.hpPercent);
    const avgLevel = this.calculateAverageLevel(partyStats);
    const heroEmojis = this.getHeroEmojis(partyStats);
    const enemyEmojis = this.getEnemyEmojis(enemyStats);

    return `🏰 T${gameState.getTurns()}  [${hpBar}] ${heroEmojis} LV${avgLevel}  vs  ${enemyEmojis}`;
  }

  static calculateAverageLevel(partyStats) {
    if (partyStats.totalCount === 0) return 1;

    const totalLevel = partyStats.alive.reduce((sum, hero) => sum + hero.level, 0);
    return Math.floor(totalLevel / partyStats.aliveCount) || 1;
  }

  static getHeroEmojis(partyStats) {
    return partyStats.alive.map((actor) => this.actorToString(actor)).join(" ");
  }

  static getEnemyEmojis(enemyStats) {
    const MAX_DISPLAY = 3;
    const enemiesWithHp = enemyStats.alive
      .slice(0, MAX_DISPLAY)
      .map((actor) => this.actorToString(actor))
      .join(" ");

    const remaining = enemyStats.aliveCount - MAX_DISPLAY;
    return remaining > 0 ? `${enemiesWithHp} +${remaining}` : enemiesWithHp;
  }

  static actorToString(actor) {
    const emoji = actor.name.split(" ")[0];
    const hpPercent = Math.min(99, Math.round((actor.hp / actor.maxHp) * 100));
    const formattedHp = String(hpPercent).padStart(2, "0");
    const damageIcon = AnimationRenderer.DAMAGE_TYPE_ICONS[actor.damageType] || "";
    return `${emoji}${damageIcon} ${formattedHp} ${actor.attack}⚔${actor.defense}`;
  }
}

export default Display;
