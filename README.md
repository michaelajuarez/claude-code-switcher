# Claude Code Switcher

A VSCode extension that provides a simple way to switch Claude Code's AI backend between Claude's cloud API and a local Ollama instance.

## Features

- **Status bar button** — Quick visual indicator of current model
- **Toggle command** — Click the button to switch between models
- **Quick pick menu** — Use "Switch Claude Code Model" command for a menu
- **Persistent settings** — Remembers your preference across sessions
- **Configurable endpoints** — Set your Ollama server URL and model name

## Installation

1. Clone this repo
2. Run `npm install`
3. Press `F5` to open in debug mode (VSCode Extension Host window)

## Usage

### Quick Toggle
Click the status bar button in the bottom right (shows `☁️ Claude` or `🖥️ Ollama`)

### Command Menu
1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. Search for "Toggle Between Ollama and Claude"
3. Select and press Enter

## Configuration

Open VSCode settings and search for "claude-code-switcher":

- **activeModel** — `claude` or `ollama` (default: `claude`)
- **ollamaEndpoint** — URL of your Ollama server (default: `http://localhost:11434`)
- **ollamaModel** — Which Ollama model to use (default: `neural-chat`)

## How It Works (Currently)

The extension provides the UI and settings management. However, **actually switching Claude Code's backend** requires one of the following approaches:

### Option 1: Proxy Server (Recommended for now)
Create a local HTTP proxy that:
- Listens on a custom port
- Routes requests to either Claude API or Ollama based on configuration
- Claude Code would need to be configured to use this proxy

### Option 2: Claude Code Extension Integration
- Investigate if Claude Code's extension exposes any settings or environment variables
- May require changes to Claude Code itself

### Option 3: VSCode Settings Override
- If Claude Code respects certain VSCode settings or environment variables
- We could modify them when the toggle is activated

## Next Steps

1. **Research Claude Code's architecture** — How does it determine which API to call?
2. **Implement backend switching** — Choose an approach above and implement it
3. **Test with Ollama** — Verify both local and cloud models work
4. **Add model selection** — Let users pick which Ollama model to use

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
