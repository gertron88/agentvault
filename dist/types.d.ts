/**
 * AgentVault Type Definitions
 */
export type ChainId = 'eth' | 'polygon' | 'base' | 'solana';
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
export interface WalletBalance {
    chain: ChainId;
    address: string;
    nativeBalance: number;
    nativeSymbol: string;
    tokens: TokenBalance[];
    usdValue?: number;
}
export interface PortfolioSummary {
    wallets: WalletBalance[];
    totalUsdValue: number;
    lastUpdated: string;
}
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
export interface AlertConfig {
    type: 'low_balance' | 'high_spending' | 'large_transaction';
    threshold: number;
    chain?: ChainId;
    address?: string;
    enabled: boolean;
}
export interface Alert {
    id: string;
    type: AlertConfig['type'];
    message: string;
    severity: 'info' | 'warning' | 'critical';
    timestamp: string;
    data?: Record<string, unknown>;
}
export interface WalletConfig {
    address: string;
    chain: ChainId;
    label?: string;
    isOwned: boolean;
}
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
export interface GeneratedWallet {
    chain: ChainId;
    address: string;
    privateKey: string;
    mnemonic?: string;
    createdAt: string;
}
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
//# sourceMappingURL=types.d.ts.map