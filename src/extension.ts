import * as vscode from 'vscode';

let statusBarButton: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
  // Create status bar button
  statusBarButton = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarButton.command = 'claude-code-switcher.toggleModel';
  context.subscriptions.push(statusBarButton);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand(
      'claude-code-switcher.toggleModel',
      toggleModel
    ),
    vscode.commands.registerCommand(
      'claude-code-switcher.switchModel',
      switchModel
    )
  );

  // Update status bar on startup and when config changes
  updateStatusBar();
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (
        e.affectsConfiguration('claude-code-switcher.activeModel') ||
        e.affectsConfiguration('claude-code-switcher')
      ) {
        updateStatusBar();
      }
    })
  );
}

function updateStatusBar() {
  const config = vscode.workspace.getConfiguration('claude-code-switcher');
  const activeModel = config.get<string>('activeModel', 'claude');

  if (activeModel === 'claude') {
    statusBarButton.text = '$(cloud) Claude';
    statusBarButton.tooltip = 'Click to switch to Ollama';
  } else {
    statusBarButton.text = '$(server) Ollama';
    statusBarButton.tooltip = 'Click to switch to Claude';
  }

  statusBarButton.show();
}

async function toggleModel() {
  const config = vscode.workspace.getConfiguration('claude-code-switcher');
  const currentModel = config.get<string>('activeModel', 'claude');
  const newModel = currentModel === 'claude' ? 'ollama' : 'claude';

  await switchToModel(newModel);
}

async function switchModel() {
  const config = vscode.workspace.getConfiguration('claude-code-switcher');
  const currentModel = config.get<string>('activeModel', 'claude');

  const selection = await vscode.window.showQuickPick(['Claude', 'Ollama'], {
    placeHolder: `Current: ${currentModel === 'claude' ? 'Claude' : 'Ollama'}`,
  });

  if (!selection) return;

  const newModel = selection.toLowerCase();
  await switchToModel(newModel);
}

async function switchToModel(model: 'claude' | 'ollama') {
  const config = vscode.workspace.getConfiguration('claude-code-switcher');

  // Update the setting
  await config.update(
    'activeModel',
    model,
    vscode.ConfigurationTarget.Global
  );

  // Show confirmation
  const modelName = model === 'claude' ? 'Claude API' : 'Ollama';
  vscode.window.showInformationMessage(
    `Switched to ${modelName}. You may need to reload Claude Code extension.`
  );

  // Attempt to apply the change to Claude Code
  await applyModelSwitch(model);
}

async function applyModelSwitch(model: 'claude' | 'ollama') {
  // This is where we implement the actual backend switching
  // For now, we'll set environment variables and suggest reloading

  if (model === 'ollama') {
    const config = vscode.workspace.getConfiguration('claude-code-switcher');
    const endpoint = config.get<string>('ollamaEndpoint', 'http://localhost:11434');
    const modelName = config.get<string>('ollamaModel', 'neural-chat');

    // Log for debugging
    console.log(
      `[Claude Code Switcher] Switching to Ollama at ${endpoint} using model ${modelName}`
    );

    // Store in workspace state for potential use by proxy or other mechanisms
    const workspaceConfig = vscode.workspace.getConfiguration();
    await workspaceConfig.update(
      'claude-code-switcher.currentEndpoint',
      endpoint,
      vscode.ConfigurationTarget.Workspace
    );
  } else {
    console.log(`[Claude Code Switcher] Switching to Claude API`);
  }
}

export function deactivate() {}
