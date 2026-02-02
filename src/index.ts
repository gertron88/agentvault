/**
 * AgentVault - Treasury and portfolio management for AI agents
 * 
 * @packageDocumentation
 */

// Main class
export { AgentVault, default } from './agentvault.js';

// Services
export { MoralisService } from './services/moralis.js';
export { WalletGenerator } from './services/wallet-generator.js';
export { ApiUsageService, AnthropicUsageTracker } from './services/api-usage.js';

// Types
export type {
  ChainId,
  TokenBalance,
  WalletBalance,
  PortfolioSummary,
  ApiUsage,
  ApiUsageBreakdown,
  AlertConfig,
  Alert,
  WalletConfig,
  VaultConfig,
  GeneratedWallet,
  PortfolioReport,
} from './types.js';

// Version
export const VERSION = '0.1.0';
