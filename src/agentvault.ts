/**
 * AgentVault - Main Class
 * Treasury and portfolio management for AI agents
 */

import { MoralisService } from './services/moralis.js';
import { WalletGenerator } from './services/wallet-generator.js';
import { ApiUsageService, AnthropicUsageTracker } from './services/api-usage.js';
import type {
  VaultConfig,
  PortfolioReport,
  Alert,
  ChainId,
  GeneratedWallet,
  WalletConfig,
  PortfolioSummary,
  ApiUsage,
} from './types.js';

export class AgentVault {
  private config: VaultConfig;
  private moralis: MoralisService;
  private walletGenerator: WalletGenerator;
  private apiUsage: ApiUsageService;
  private anthropicTracker: AnthropicUsageTracker;
  private alerts: Alert[] = [];

  constructor(config: Partial<VaultConfig> & { moralisApiKey: string }) {
    this.config = {
      wallets: config.wallets || [],
      alerts: config.alerts || [],
      preferences: config.preferences || {
        currency: 'USD',
        alertChannels: ['console'],
        reportFrequency: 'daily',
      },
    };

    this.moralis = new MoralisService(config.moralisApiKey);
    this.walletGenerator = new WalletGenerator();
    this.apiUsage = new ApiUsageService({ openaiKey: config.apiKeys?.openai });
    this.anthropicTracker = new AnthropicUsageTracker();
  }

  // ==================== PORTFOLIO ====================

  /**
   * Get current portfolio summary
   */
  async getPortfolio(): Promise<PortfolioSummary> {
    return this.moralis.getPortfolio(this.config.wallets);
  }

  /**
   * Add a wallet to track
   */
  addWallet(wallet: WalletConfig): void {
    // Check for duplicates
    const exists = this.config.wallets.some(
      w => w.address === wallet.address && w.chain === wallet.chain
    );
    if (!exists) {
      this.config.wallets.push(wallet);
    }
  }

  /**
   * Remove a wallet from tracking
   */
  removeWallet(address: string, chain: ChainId): void {
    this.config.wallets = this.config.wallets.filter(
      w => !(w.address === address && w.chain === chain)
    );
  }

  // ==================== WALLET GENERATION ====================

  /**
   * Create a new wallet for the agent
   * Returns the wallet WITH private key - caller must secure it!
   */
  async createWallet(chain: ChainId, label?: string): Promise<GeneratedWallet> {
    const wallet = await this.walletGenerator.generateWallet(chain);
    
    // Auto-add to tracking
    this.addWallet({
      address: wallet.address,
      chain,
      label,
      isOwned: true,
    });

    return wallet;
  }

  /**
   * Bootstrap wallets for all supported chains
   * Useful for new agents setting up their treasury
   */
  async bootstrapWallets(): Promise<GeneratedWallet[]> {
    const wallets = await this.walletGenerator.generateAllWallets();
    
    // Add all to tracking
    for (const wallet of wallets) {
      this.addWallet({
        address: wallet.address,
        chain: wallet.chain,
        label: `Primary ${wallet.chain.toUpperCase()}`,
        isOwned: true,
      });
    }

    return wallets;
  }

  // ==================== API USAGE ====================

  /**
   * Log Anthropic usage (call after each API request)
   */
  logAnthropicUsage(model: string, inputTokens: number, outputTokens: number): void {
    this.anthropicTracker.logUsage(model, inputTokens, outputTokens);
  }

  /**
   * Get API usage for a period
   */
  async getApiUsage(days: number = 30) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [openaiUsage, anthropicUsage] = await Promise.all([
      this.apiUsage.getOpenAiUsage(startDate, endDate),
      Promise.resolve(this.anthropicTracker.getUsage(startDate, endDate)),
    ]);

    return {
      openai: openaiUsage,
      anthropic: anthropicUsage,
      combined: {
        totalCost: (openaiUsage?.totalCost || 0) + anthropicUsage.totalCost,
        period: { start: startDate.toISOString(), end: endDate.toISOString() },
      },
    };
  }

  // ==================== ALERTS ====================

  /**
   * Check all alert conditions
   */
  async checkAlerts(): Promise<Alert[]> {
    const newAlerts: Alert[] = [];
    const portfolio = await this.getPortfolio();

    for (const alertConfig of this.config.alerts) {
      if (!alertConfig.enabled) continue;

      if (alertConfig.type === 'low_balance') {
        for (const wallet of portfolio.wallets) {
          if (alertConfig.chain && wallet.chain !== alertConfig.chain) continue;
          if (alertConfig.address && wallet.address !== alertConfig.address) continue;

          if (wallet.nativeBalance < alertConfig.threshold) {
            newAlerts.push({
              id: `${Date.now()}-${wallet.chain}-${wallet.address}`,
              type: 'low_balance',
              message: `Low ${wallet.nativeSymbol} balance on ${wallet.chain}: ${wallet.nativeBalance.toFixed(4)} (threshold: ${alertConfig.threshold})`,
              severity: wallet.nativeBalance < alertConfig.threshold / 2 ? 'critical' : 'warning',
              timestamp: new Date().toISOString(),
              data: { wallet, threshold: alertConfig.threshold },
            });
          }
        }
      }
    }

    this.alerts.push(...newAlerts);
    return newAlerts;
  }

  // ==================== REPORTS ====================

  /**
   * Generate a full portfolio report
   */
  async generateReport(): Promise<PortfolioReport> {
    const [portfolio, apiUsage, alerts] = await Promise.all([
      this.getPortfolio(),
      this.getApiUsage(30),
      this.checkAlerts(),
    ]);

    // Calculate burn rate (simplified - based on API costs)
    const dailyCost = apiUsage.combined.totalCost / 30;
    const monthlyCost = dailyCost * 30;
    const runwayDays = portfolio.totalUsdValue > 0 
      ? Math.floor(portfolio.totalUsdValue / dailyCost)
      : Infinity;

    return {
      generatedAt: new Date().toISOString(),
      portfolio,
      apiUsage: [apiUsage.openai, apiUsage.anthropic].filter((x): x is ApiUsage => x !== null),
      alerts,
      burnRate: {
        daily: dailyCost,
        monthly: monthlyCost,
        runwayDays: runwayDays === Infinity ? -1 : runwayDays,
      },
    };
  }

  /**
   * Format report as markdown
   */
  async generateMarkdownReport(): Promise<string> {
    const report = await this.generateReport();
    
    let md = `# AgentVault Portfolio Report\n`;
    md += `*Generated: ${new Date(report.generatedAt).toLocaleString()}*\n\n`;

    // Portfolio Summary
    md += `## Portfolio Summary\n`;
    md += `**Total Value:** $${report.portfolio.totalUsdValue.toFixed(2)}\n\n`;

    for (const wallet of report.portfolio.wallets) {
      md += `### ${wallet.chain.toUpperCase()} - ${wallet.address.slice(0, 8)}...${wallet.address.slice(-6)}\n`;
      md += `- **Native:** ${wallet.nativeBalance.toFixed(4)} ${wallet.nativeSymbol}\n`;
      if (wallet.tokens.length > 0) {
        md += `- **Tokens:** ${wallet.tokens.length}\n`;
        const topTokens = wallet.tokens
          .filter(t => t.usdValue && t.usdValue > 1)
          .sort((a, b) => (b.usdValue || 0) - (a.usdValue || 0))
          .slice(0, 5);
        for (const token of topTokens) {
          md += `  - ${token.symbol}: ${token.balance.toFixed(2)} ($${token.usdValue?.toFixed(2)})\n`;
        }
      }
      md += `\n`;
    }

    // API Usage
    md += `## API Usage (Last 30 Days)\n`;
    const apiUsage = await this.getApiUsage(30);
    md += `**Combined Cost:** $${apiUsage.combined.totalCost.toFixed(2)}\n`;
    if (apiUsage.openai) {
      md += `- OpenAI: $${apiUsage.openai.totalCost.toFixed(2)}\n`;
    }
    if (apiUsage.anthropic) {
      md += `- Anthropic: $${apiUsage.anthropic.totalCost.toFixed(2)} (estimated)\n`;
    }
    md += `\n`;

    // Burn Rate
    md += `## Sustainability\n`;
    md += `- **Daily Burn:** $${report.burnRate?.daily.toFixed(2)}\n`;
    md += `- **Monthly Burn:** $${report.burnRate?.monthly.toFixed(2)}\n`;
    if (report.burnRate && report.burnRate.runwayDays > 0) {
      md += `- **Runway:** ${report.burnRate.runwayDays} days\n`;
    }
    md += `\n`;

    // Alerts
    if (report.alerts.length > 0) {
      md += `## ⚠️ Alerts\n`;
      for (const alert of report.alerts) {
        const icon = alert.severity === 'critical' ? '🚨' : '⚠️';
        md += `${icon} ${alert.message}\n`;
      }
    }

    return md;
  }

  // ==================== CONFIG ====================

  /**
   * Export config for persistence
   */
  exportConfig(): VaultConfig & { anthropicUsageLog: ReturnType<AnthropicUsageTracker['exportForStorage']> } {
    return {
      ...this.config,
      anthropicUsageLog: this.anthropicTracker.exportForStorage(),
    };
  }

  /**
   * Load config from storage
   */
  loadConfig(saved: ReturnType<typeof this.exportConfig>): void {
    this.config = {
      wallets: saved.wallets,
      alerts: saved.alerts,
      preferences: saved.preferences,
    };
    if (saved.anthropicUsageLog) {
      this.anthropicTracker.loadFromStorage(saved.anthropicUsageLog);
    }
  }
}

export default AgentVault;
