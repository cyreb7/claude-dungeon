# Dungeon Game - Claude Code Statusline

An auto-battler dungeon crawler that runs in the Claude Code statusline.

## Architecture

### Entry Flow

```
Claude Code → JSON via stdin → index.js → Status line output
```

The game receives session data from Claude Code through stdin, processes it, and outputs a single line of text that appears at the bottom of the Claude Code interface.

### Core Components

#### `index.js`

Entry point that orchestrates the game:

1. Reads JSON input from stdin
2. Creates Transcript object to parse conversation data
3. Initializes game entities
4. Runs battle simulation
5. Saves state and outputs statusline

#### `Transcript.js`

Parses Claude's JSONL transcript format to extract:

- Message counts
- Tool usage
- Events
- Session timestamps and duration

Key insight: The transcript is JSONL (one JSON object per line), and assistant messages contain arrays of content blocks (text, tool_use, thinking, etc).

#### `GameState.js`

Manages persistent state saved to `state/dungeon-state-{sessionId}.json`:

- Party members array
- Enemies array
- Files already processed
- Messages count
- Battle log and turn counter

#### `Actor.js`

Base class for all game entities (heroes and enemies):

- Damage types and weaknesses system
- Stats that scale with level
- Experience and leveling mechanics

#### `Party.js`

Manages hero party members:

- Predefined hero classes with unique stats
- Heroes spawn based on user messages
- Provides party statistics for battle

#### `EnemyManager.js`

Manages enemy spawning:

- Enemies spawn from files accessed
- Written files spawn stronger enemies
- Enemy names include truncated filename
- Tracks which files have already spawned enemies

#### `Battle.js`

Turn-based combat simulation:

- Party attacks first
- Damage calculation considers type weaknesses
- If enemy survives, it counter-attacks random party member
- Defeated enemies grant XP

#### `Display.js`

Formats the final statusline output.

## Technical Details

### ES6 Modules

The project uses ES6 modules.

### Transcript Format

Claude's transcript is JSONL where each line contains:

- `type`: "user", "assistant", or "system"
- `message.content`: Array of content blocks for assistant messages
- `timestamp`: ISO timestamp for the entry

Content blocks can be:

- `type: "text"` - Regular text content
- `type: "tool_use"` - Tool invocation with name and input
- `type: "thinking"` - Claude's thinking process

## Development Tips

- Most game logic is in small, focused methods
- The statusline updates frequently, so avoid expensive operations
- Keep the output concise - it's displayed in a single line at the bottom of the terminal
