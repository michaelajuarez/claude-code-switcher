/**
 * Local proxy server for routing Claude Code requests to either Claude API or Ollama.
 *
 * This can be started separately or integrated into the extension.
 * It would need to:
 * 1. Listen for API requests from Claude Code
 * 2. Check the current model configuration
 * 3. Transform and forward requests to the appropriate backend
 * 4. Transform responses back to Claude Code's expected format
 */

import * as http from 'http';

interface ProxyConfig {
  activeModel: 'claude' | 'ollama';
  claudeApiKey: string;
  ollamaEndpoint: string;
  ollamaModel: string;
  proxyPort: number;
}

export class ModelProxy {
  private config: ProxyConfig;
  private server: http.Server | null = null;

  constructor(config: ProxyConfig) {
    this.config = config;
  }

  start(): void {
    this.server = http.createServer(async (req, res) => {
      // CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

      if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
      }

      try {
        if (this.config.activeModel === 'claude') {
          await this.forwardToClaude(req, res);
        } else {
          await this.forwardToOllama(req, res);
        }
      } catch (error) {
        console.error('Proxy error:', error);
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Proxy error' }));
      }
    });

    this.server.listen(this.config.proxyPort, () => {
      console.log(`[ModelProxy] Listening on port ${this.config.proxyPort}`);
      console.log(
        `[ModelProxy] Currently routing to: ${this.config.activeModel}`
      );
    });
  }

  stop(): void {
    if (this.server) {
      this.server.close();
      console.log('[ModelProxy] Stopped');
    }
  }

  updateConfig(config: Partial<ProxyConfig>): void {
    this.config = { ...this.config, ...config };
    console.log(
      `[ModelProxy] Config updated. Now routing to: ${this.config.activeModel}`
    );
  }

  private async forwardToClaude(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    // TODO: Forward request to Claude API
    // This would need to:
    // 1. Read the request body
    // 2. Transform it to Claude API format if needed
    // 3. Send to api.anthropic.com with auth header
    // 4. Transform response back
    console.log('[ModelProxy] Forwarding to Claude API');
    res.writeHead(200);
    res.end(JSON.stringify({ message: 'Claude API forwarding not yet implemented' }));
  }

  private async forwardToOllama(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    // TODO: Forward request to Ollama
    // This would need to:
    // 1. Read the request body
    // 2. Transform it to Ollama API format
    // 3. Send to local Ollama server
    // 4. Transform response to Claude format
    console.log(`[ModelProxy] Forwarding to Ollama at ${this.config.ollamaEndpoint}`);
    res.writeHead(200);
    res.end(JSON.stringify({ message: 'Ollama forwarding not yet implemented' }));
  }
}

// Example usage:
// const proxy = new ModelProxy({
//   activeModel: 'ollama',
//   claudeApiKey: process.env.ANTHROPIC_API_KEY || '',
//   ollamaEndpoint: 'http://localhost:11434',
//   ollamaModel: 'neural-chat',
//   proxyPort: 3000,
// });
// proxy.start();
