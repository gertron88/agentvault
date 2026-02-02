/**
 * AgentVault - Main Class
 * Treasury and portfolio management for AI agents
 */
import { AnthropicUsageTracker } from './services/api-usage.js';
import type { VaultConfig, PortfolioReport, Alert, ChainId, GeneratedWallet, WalletConfig, PortfolioSummary, ApiUsage } from './types.js';
export declare class AgentVault {
    private config;
    private moralis;
    private walletGenerator;
    private apiUsage;
    private anthropicTracker;
    private alerts;
    constructor(config: Partial<VaultConfig> & {
        moralisApiKey: string;
    });
    /**
     * Get current portfolio summary
     */
    getPortfolio(): Promise<PortfolioSummary>;
    /**
     * Add a wallet to track
     */
    addWallet(wallet: WalletConfig): void;
    /**
     * Remove a wallet from tracking
     */
    removeWallet(address: string, chain: ChainId): void;
    /**
     * Create a new wallet for the agent
     * Returns the wallet WITH private key - caller must secure it!
     */
    createWallet(chain: ChainId, label?: string): Promise<GeneratedWallet>;
    /**
     * Bootstrap wallets for all supported chains
     * Useful for new agents setting up their treasury
     */
    bootstrapWallets(): Promise<GeneratedWallet[]>;
    /**
     * Log Anthropic usage (call after each API request)
     */
    logAnthropicUsage(model: string, inputTokens: number, outputTokens: number): void;
    /**
     * Get API usage for a period
     */
    getApiUsage(days?: number): Promise<{
        openai: ApiUsage | null;
        anthropic: ApiUsage;
        combined: {
            totalCost: number;
            period: {
                start: string;
                end: string;
            };
        };
    }>;
    /**
     * Check all alert conditions
     */
    checkAlerts(): Promise<Alert[]>;
    /**
     * Generate a full portfolio report
     */
    generateReport(): Promise<PortfolioReport>;
    /**
     * Format report as markdown
     */
    generateMarkdownReport(): Promise<string>;
    /**
     * Export config for persistence
     */
    exportConfig(): VaultConfig & {
        anthropicUsageLog: ReturnType<AnthropicUsageTracker['exportForStorage']>;
    };
    /**
     * Load config from storage
     */
    loadConfig(saved: ReturnType<typeof this.exportConfig>): void;
}
export default AgentVault;
//# sourceMappingURL=agentvault.d.ts.map