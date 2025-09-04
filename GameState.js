import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

class GameState {
    constructor(sessionId = 'default') {
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);
        const stateDir = path.join(__dirname, 'state');
        
        if (!fs.existsSync(stateDir)) {
            fs.mkdirSync(stateDir, { recursive: true });
        }
        
        this.stateFile = path.join(stateDir, `dungeon-state-${sessionId}.json`);
        this.state = this.load();
    }
    
    load() {
        if (fs.existsSync(this.stateFile)) {
            const saved = JSON.parse(fs.readFileSync(this.stateFile, 'utf-8'));
            return {
                ...saved,
                filesRead: saved.filesRead || [],
                animationState: saved.animationState || null
            };
        }
        
        return {
            enemies: [],
            party: [],
            filesRead: [],
            messagesCount: 0,
            battleLog: [],
            turns: 0,
            animationState: null
        };
    }
    
    save() {
        fs.writeFileSync(this.stateFile, JSON.stringify(this.state, null, 2));
    }
    
    getEnemies() {
        return this.state.enemies;
    }
    
    setEnemies(enemies) {
        this.state.enemies = enemies;
    }
    
    getParty() {
        return this.state.party;
    }
    
    setParty(party) {
        this.state.party = party;
    }
    
    getFilesRead() {
        return this.state.filesRead;
    }
    
    setFilesRead(filesRead) {
        this.state.filesRead = filesRead;
    }
    
    getMessagesCount() {
        return this.state.messagesCount;
    }
    
    setMessagesCount(count) {
        this.state.messagesCount = count;
    }
    
    getTurns() {
        return this.state.turns || 0;
    }
    
    incrementTurns() {
        if (!this.state.turns) {
            this.state.turns = 0;
        }
        this.state.turns++;
    }
    
    getBattleLog() {
        return this.state.battleLog;
    }
    
    setBattleLog(log) {
        this.state.battleLog = log;
    }
    
    getAnimationState() {
        return this.state.animationState;
    }
    
    setAnimationState(animationState) {
        this.state.animationState = animationState;
    }
}

export default GameState;