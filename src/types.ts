/**
 * AgentVault Type Definitions
 */

// Supported blockchain networks
export type ChainId = 'eth' | 'polygon' | 'base' | 'solana';

// Token balance information
export interface TokenBalance {
  address: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  logo?: string;
  usdPrice?: number;
  usdValue?: number;
}

// Wallet balance for a single chain
export interface WalletBalance {
  chain: ChainId;
  address: string;
  nativeBalance: number;
  nativeSymbol: string;
  tokens: TokenBalance[];
  usdValue?: number;
}

// Aggregated portfolio across all wallets
export interface PortfolioSummary {
  wallets: WalletBalance[];
  totalUsdValue: number;
  lastUpdated: string;
}

// API usage tracking
export interface ApiUsage {
  provider: 'openai' | 'anthropic' | 'other';
  periodStart: string;
  periodEnd: string;
  totalCost: number;
  totalTokens?: number;
  breakdown?: ApiUsageBreakdown[];
}

export interface ApiUsageBreakdown {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  requestCount: number;
}

// Alert configuration
export interface AlertConfig {
  type: 'low_balance' | 'high_spending' | 'large_transaction';
  threshold: number;
  chain?: ChainId;
  address?: string;
  enabled: boolean;
}

// Alert event
export interface Alert {
  id: string;
  type: AlertConfig['type'];
  message: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: string;
  data?: Record<string, unknown>;
}

// Wallet configuration (what the agent tracks)
export interface WalletConfig {
  address: string;
  chain: ChainId;
  label?: string;
  isOwned: boolean; // true if agent controls this wallet
}

// Agent's complete vault configuration
export interface VaultConfig {
  wallets: WalletConfig[];
  alerts: AlertConfig[];
  apiKeys?: {
    moralis?: string;
    openai?: string;
  };
  preferences: {
    currency: 'USD' | 'EUR' | 'BTC' | 'ETH';
    alertChannels: ('console' | 'discord' | 'telegram')[];
    reportFrequency: 'daily' | 'weekly' | 'manual';
  };
}

// Generated wallet (when agent creates its own)
export interface GeneratedWallet {
  chain: ChainId;
  address: string;
  privateKey: string; // SENSITIVE - must be encrypted
  mnemonic?: string;  // SENSITIVE - must be encrypted
  createdAt: string;
}

// Report output
export interface PortfolioReport {
  generatedAt: string;
  portfolio: PortfolioSummary;
  apiUsage?: ApiUsage[];
  alerts: Alert[];
  burnRate?: {
    daily: number;
    monthly: number;
    runwayDays: number;
  };
}
