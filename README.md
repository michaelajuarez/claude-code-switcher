# Claude Code Switcher

A VSCode extension that provides a simple way to switch Claude Code's AI backend between Claude's cloud API and a local Ollama instance.

## Features

- **Status bar button** — Quick visual indicator of current model
- **Toggle command** — Click the button to switch between models
- **Quick pick menu** — Use "Switch Claude Code Model" command for a menu
- **Persistent settings** — Remembers your preference across sessions
- **Configurable endpoints** — Set your Ollama server URL and model name

## Installation

### From Source (Development)
```bash
git clone <this-repo>
cd claude-code-switcher
npm install
npm run compile
```

Then in VSCode:
1. Open Extensions sidebar
2. Click "Install from VSIX..."
3. Select `./claude-code-switcher.vsix`

Or press `F5` to run in debug mode.

### Prerequisites
- VSCode with Claude Code extension installed
- Ollama running locally (for local model support)

## Usage

### Quick Toggle
Click the status bar button in the bottom right (shows `☁️ Claude` or `🖥️ Ollama`)

### Command Menu
1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. Search for "Toggle Between Ollama and Claude"
3. Select and press Enter

## Configuration

Open VSCode settings (`Cmd+,` / `Ctrl+,`) and search for "claude-code-switcher":

- **ollamaEndpoint** — URL of your Ollama server (default: `http://localhost:11434`)
- **ollamaModel** — Which Ollama model to use (default: `neural-chat`)

## How It Works

Claude Code reads environment variables from `claudeCode.environmentVariables` in VSCode settings. The switcher modifies these settings directly:

**When switching to Ollama:**
```json
"claudeCode.environmentVariables": [
  { "name": "ANTHROPIC_AUTH_TOKEN", "value": "ollama" },
  { "name": "ANTHROPIC_API_KEY", "value": "ollama" },
  { "name": "ANTHROPIC_BASE_URL", "value": "http://localhost:11434" },
  { "name": "ANTHROPIC_MODEL", "value": "neural-chat" }
]
```

**When switching to Claude API:**
- Removes the `ANTHROPIC_*` environment variables
- Claude Code automatically uses its default Claude API configuration

## Development

```bash
npm install       # Install dependencies
npm run compile   # Build TypeScript
npm run watch     # Watch for changes
```

Then press `F5` in VSCode to launch the extension in debug mode.

## Notes

- This extension only works with VSCode's Claude Code extension installed
- Ollama must be running and accessible at the configured endpoint
- You may need to reload VSCode when switching models for changes to take effect
