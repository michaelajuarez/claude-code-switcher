import * as vscode from 'vscode';

let statusBarButton: vscode.StatusBarItem;

interface EnvironmentVariable {
  name: string;
  value: string;
}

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
      if (e.affectsConfiguration('claudeCode.environmentVariables')) {
        updateStatusBar();
      }
    })
  );
}

function updateStatusBar() {
  const currentModel = detectCurrentModel();

  if (currentModel === 'claude') {
    statusBarButton.text = '$(cloud) Claude';
    statusBarButton.tooltip = 'Click to switch to Ollama';
  } else {
    statusBarButton.text = '$(server) Ollama';
    statusBarButton.tooltip = 'Click to switch to Claude';
  }

  statusBarButton.show();
}

function detectCurrentModel(): 'claude' | 'ollama' {
  const claudeCodeConfig = vscode.workspace.getConfiguration('claudeCode');
  const envVars = claudeCodeConfig.get<EnvironmentVariable[]>(
    'environmentVariables',
    []
  );

  const baseUrlVar = envVars.find((v) => v.name === 'ANTHROPIC_BASE_URL');
  return baseUrlVar && baseUrlVar.value.includes('localhost') ? 'ollama' : 'claude';
}

async function toggleModel() {
  const currentModel = detectCurrentModel();
  const newModel = currentModel === 'claude' ? 'ollama' : 'claude';

  await switchToModel(newModel);
}

async function switchModel() {
  const currentModel = detectCurrentModel();

  const selection = await vscode.window.showQuickPick(['Claude', 'Ollama'], {
    placeHolder: `Current: ${currentModel === 'claude' ? 'Claude' : 'Ollama'}`,
  });

  if (!selection) return;

  const newModel = selection.toLowerCase() as 'claude' | 'ollama';
  await switchToModel(newModel);
}

async function switchToModel(model: 'claude' | 'ollama') {
  const claudeCodeConfig = vscode.workspace.getConfiguration('claudeCode');
  const currentEnvVars = claudeCodeConfig.get<EnvironmentVariable[]>(
    'environmentVariables',
    []
  );

  let newEnvVars = currentEnvVars.filter((v) => v.name !== 'ANTHROPIC_BASE_URL');

  if (model === 'ollama') {
    const switcherConfig = vscode.workspace.getConfiguration('claude-code-switcher');
    const endpoint = switcherConfig.get<string>(
      'ollamaEndpoint',
      'http://localhost:11434'
    );
    const ollamaModel = switcherConfig.get<string>('ollamaModel', 'mistral');
    const maxTokens = switcherConfig.get<number>('maxOutputTokens', 32000);

    // Set Ollama environment variables
    newEnvVars = newEnvVars.filter(
      (v) =>
        v.name !== 'ANTHROPIC_AUTH_TOKEN' &&
        v.name !== 'ANTHROPIC_API_KEY' &&
        v.name !== 'CLAUDE_CODE_MAX_OUTPUT_TOKENS'
    );

    newEnvVars.push(
      { name: 'ANTHROPIC_AUTH_TOKEN', value: 'ollama' },
      { name: 'ANTHROPIC_API_KEY', value: 'ollama' },
      { name: 'ANTHROPIC_BASE_URL', value: endpoint },
      { name: 'ANTHROPIC_MODEL', value: ollamaModel },
      { name: 'CLAUDE_CODE_MAX_OUTPUT_TOKENS', value: maxTokens.toString() }
    );
  } else {
    // Remove Ollama environment variables for Claude API
    newEnvVars = newEnvVars.filter(
      (v) =>
        v.name !== 'ANTHROPIC_AUTH_TOKEN' &&
        v.name !== 'ANTHROPIC_API_KEY' &&
        v.name !== 'ANTHROPIC_MODEL'
    );
  }

  // Update VSCode settings
  await claudeCodeConfig.update(
    'environmentVariables',
    newEnvVars,
    vscode.ConfigurationTarget.Global
  );

  // Show confirmation with reload option
  const modelName = model === 'claude' ? 'Claude API' : 'Ollama';
  const action = await vscode.window.showInformationMessage(
    `Switched to ${modelName}. Reload Claude Code to apply changes?`,
    'Reload Now',
    'Later'
  );

  if (action === 'Reload Now') {
    await vscode.commands.executeCommand('workbench.action.reloadWindow');
  }

  console.log(
    `[Claude Code Switcher] Switched to ${modelName}`,
    newEnvVars.filter((v) => v.name.startsWith('ANTHROPIC'))
  );
}

export function deactivate() {}
