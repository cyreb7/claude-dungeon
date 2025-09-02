#!/usr/bin/env node
import fs from 'fs';
import GameState from './GameState.js';
import Party from './Party.js';
import EnemyManager from './EnemyManager.js';
import Battle from './Battle.js';
import Display from './Display.js';
import Transcript from './Transcript.js';

// Read JSON input from stdin (Claude Code pipes session data as JSON)
// Using file descriptor 0 for stdin
const input = JSON.parse(fs.readFileSync(0, 'utf-8'));

// Initialize game components
const sessionId = input.session_id || 'default';
const gameState = new GameState(sessionId);

// Create transcript object
const transcript = new Transcript(input.transcript_path);

// Initialize game entities
const party = new Party(gameState.getParty());
party.addMembers(transcript.userMessageCount);

const enemyManager = new EnemyManager(gameState.getEnemies(), gameState.getFilesRead());
const allFiles = [...transcript.filesRead, ...transcript.filesWritten];
const spawned = enemyManager.spawnFromFiles(allFiles, transcript.filesWritten);

// Update game state with new entities
gameState.setParty(party.members);
gameState.setEnemies(spawned.enemies);
gameState.setFilesRead(spawned.filesRead);
gameState.setMessagesCount(transcript.userMessageCount);

// Run battle
const battle = new Battle(party, enemyManager);
battle.run(gameState);

// Save game state
gameState.save();

// Get stats and display
const partyStats = party.getStats();
const enemyStats = enemyManager.getStats();

// Output status line
console.log(Display.createStatusLine(gameState, partyStats, enemyStats));