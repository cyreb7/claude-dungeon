import fs from "fs";

class Transcript {
  constructor(transcriptPath) {
    this._data = this.parseTranscript(transcriptPath);
  }

  parseTranscript(transcriptPath) {
    const entries = fs
      .readFileSync(transcriptPath, "utf-8")
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line));

    return {
      messages: this.countMessages(entries),
      tools: this.extractTools(entries),
      events: this.extractEvents(entries),
      stats: {
        ...this.extractTimestamps(entries),
        sessionDuration: this.calculateDuration(this.extractTimestamps(entries)),
      },
    };
  }

  countMessages(entries) {
    const counts = entries.reduce(
      (acc, entry) => {
        if (entry.type === "user" && entry.message?.role === "user") acc.user++;
        else if (entry.type === "assistant") acc.assistant++;
        else if (entry.type === "system") acc.system++;
        return acc;
      },
      { user: 0, assistant: 0, system: 0 },
    );

    return {
      ...counts,
      total: counts.user + counts.assistant + counts.system,
    };
  }

  extractTimestamps(entries) {
    const times = entries.filter((e) => e.timestamp).map((e) => new Date(e.timestamp));

    return {
      firstMessageTime: times[0] ?? null,
      lastMessageTime: times[times.length - 1] ?? null,
    };
  }

  extractTools(entries) {
    const assistantEntries = entries.filter((e) => e.type === "assistant" && e.message?.content);
    const allTools = [];
    const files = { read: new Set(), write: new Set(), edit: new Set() };
    const commands = { bash: [], grep: [], glob: [] };
    const other = { webSearch: [], webFetch: [], task: [], todoWrite: [] };

    for (const entry of assistantEntries) {
      const tools = this.parseToolsFromContent(entry.message.content);

      for (const tool of tools) {
        allTools.push({ tool: tool.name, timestamp: entry.timestamp });

        if (tool.filePath) {
          if (tool.name === "Read") files.read.add(tool.filePath);
          else if (tool.name === "Write") files.write.add(tool.filePath);
          else if (tool.name === "Edit") files.edit.add(tool.filePath);
        } else if (tool.command && tool.name === "Bash") {
          commands.bash.push(tool.command);
        } else if (tool.pattern) {
          if (tool.name === "Grep") commands.grep.push(tool.pattern);
          else if (tool.name === "Glob") commands.glob.push(tool.pattern);
        } else {
          const lowerName = tool.name.charAt(0).toLowerCase() + tool.name.slice(1);
          if (other[lowerName]) {
            other[lowerName].push(entry.timestamp);
          }
        }
      }
    }

    return {
      Read: Array.from(files.read),
      Write: Array.from(files.write),
      Edit: Array.from(files.edit),
      Bash: commands.bash,
      Grep: commands.grep,
      Glob: commands.glob,
      WebSearch: other.webSearch,
      WebFetch: other.webFetch,
      Task: other.task,
      TodoWrite: other.todoWrite,
      all: allTools,
    };
  }

  parseToolsFromContent(content) {
    const tools = [];
    
    for (const block of content) {
      if (block.type === 'tool_use') {
        const tool = { name: block.name };
        
        if (block.input) {
          if (block.input.file_path) {
            tool.filePath = block.input.file_path;
          } else if (block.input.command) {
            tool.command = block.input.command;
          } else if (block.input.pattern) {
            tool.pattern = block.input.pattern;
          }
        }
        
        tools.push(tool);
      }
    }
    
    return tools;
  }

  extractEvents(entries) {
    const assistantEntries = entries.filter((e) => e.type === "assistant" && e.message?.content);

    let thinking = 0;
    let codeBlocks = 0;
    const errors = [];

    for (const entry of assistantEntries) {
      for (const block of entry.message.content) {
        if (block.type === 'thinking') {
          thinking++;
        } else if (block.type === 'text' && block.text) {
          const codeMatches = (block.text.match(/```/g) || []).length;
          codeBlocks += Math.floor(codeMatches / 2);
          
          if (block.text.includes("<error>") || block.text.includes("error>")) {
            errors.push({
              timestamp: entry.timestamp,
              preview: block.text.substring(0, 100),
            });
          }
        }
      }
    }

    return { errors, thinking, codeBlocks };
  }

  calculateDuration(timestamps) {
    if (!timestamps.firstMessageTime || !timestamps.lastMessageTime) {
      return 0;
    }
    return (timestamps.lastMessageTime - timestamps.firstMessageTime) / 1000 / 60;
  }

  get userMessageCount() {
    return this._data.messages.user;
  }

  get assistantMessageCount() {
    return this._data.messages.assistant;
  }

  get totalMessages() {
    return this._data.messages.total;
  }

  get filesRead() {
    return new Set(this._data.tools.Read);
  }

  get filesWritten() {
    return new Set(this._data.tools.Write);
  }

  get filesEdited() {
    return new Set(this._data.tools.Edit);
  }

  get bashCommands() {
    return this._data.tools.Bash;
  }

  get errors() {
    return this._data.events.errors;
  }

  get hasErrors() {
    return this._data.events.errors.length > 0;
  }

  get codeBlockCount() {
    return this._data.events.codeBlocks;
  }

  get thinkingCount() {
    return this._data.events.thinking;
  }

  get sessionDurationMinutes() {
    return this._data.stats.sessionDuration;
  }

  get allTools() {
    return this._data.tools.all;
  }

  get messages() {
    return this._data.messages;
  }

  get tools() {
    return this._data.tools;
  }

  get events() {
    return this._data.events;
  }

  get stats() {
    return this._data.stats;
  }

  get humanMessageCount() {
    return this.userMessageCount;
  }
}

export default Transcript;
