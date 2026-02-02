/**
 * Moralis API Service
 * Handles all blockchain data fetching across supported chains
 */

import type { WalletBalance, TokenBalance, ChainId, PortfolioSummary } from '../types.js';

const MORALIS_EVM_BASE = 'https://deep-index.moralis.io/api/v2.2';
const MORALIS_SOLANA_BASE = 'https://solana-gateway.moralis.io';

// Chain configurations
const EVM_CHAINS: Record<string, { name: string; nativeSymbol: string; decimals: number }> = {
  eth: { name: 'Ethereum', nativeSymbol: 'ETH', decimals: 18 },
  polygon: { name: 'Polygon', nativeSymbol: 'MATIC', decimals: 18 },
  base: { name: 'Base', nativeSymbol: 'ETH', decimals: 18 },
};

export class MoralisService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetchEvm<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${MORALIS_EVM_BASE}${endpoint}`, {
      headers: { 'X-API-Key': this.apiKey },
    });
    if (!response.ok) {
      throw new Error(`Moralis API error: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<T>;
  }

  private async fetchSolana<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${MORALIS_SOLANA_BASE}${endpoint}`, {
      headers: { 'X-API-Key': this.apiKey },
    });
    if (!response.ok) {
      throw new Error(`Moralis Solana API error: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<T>;
  }

  /**
   * Get native balance for an EVM address
   */
  async getEvmNativeBalance(address: string, chain: string): Promise<WalletBalance> {
    const chainConfig = EVM_CHAINS[chain];
    if (!chainConfig) {
      throw new Error(`Unsupported EVM chain: ${chain}`);
    }

    const data = await this.fetchEvm<{ balance: string }>(
      `/${address}/balance?chain=${chain}`
    );

    const balanceWei = BigInt(data.balance);
    const balanceDecimal = Number(balanceWei) / Math.pow(10, chainConfig.decimals);

    return {
      chain: chain as ChainId,
      address,
      nativeBalance: balanceDecimal,
      nativeSymbol: chainConfig.nativeSymbol,
      tokens: [],
    };
  }

  /**
   * Get ERC20 token balances for an EVM address
   */
  async getEvmTokenBalances(address: string, chain: string): Promise<TokenBalance[]> {
    const data = await this.fetchEvm<Array<{
      token_address: string;
      symbol: string;
      name: string;
      balance: string;
      decimals: number;
      logo?: string;
      usd_price?: number;
    }>>(`/${address}/erc20?chain=${chain}`);

    return data.map(token => ({
      address: token.token_address,
      symbol: token.symbol,
      name: token.name,
      balance: Number(BigInt(token.balance)) / Math.pow(10, token.decimals),
      decimals: token.decimals,
      logo: token.logo,
      usdPrice: token.usd_price,
      usdValue: token.usd_price 
        ? (Number(BigInt(token.balance)) / Math.pow(10, token.decimals)) * token.usd_price 
        : undefined,
    }));
  }

  /**
   * Get full wallet data for an EVM address (native + tokens)
   */
  async getEvmWallet(address: string, chain: string): Promise<WalletBalance> {
    const [nativeBalance, tokens] = await Promise.all([
      this.getEvmNativeBalance(address, chain),
      this.getEvmTokenBalances(address, chain),
    ]);

    return {
      ...nativeBalance,
      tokens,
    };
  }

  /**
   * Get Solana native balance
   */
  async getSolanaBalance(address: string): Promise<WalletBalance> {
    const data = await this.fetchSolana<{ lamports: string; solana: string }>(
      `/account/mainnet/${address}/balance`
    );

    return {
      chain: 'solana' as ChainId,
      address,
      nativeBalance: parseFloat(data.solana),
      nativeSymbol: 'SOL',
      tokens: [],
    };
  }

  /**
   * Get Solana SPL token balances
   */
  async getSolanaTokens(address: string): Promise<TokenBalance[]> {
    const data = await this.fetchSolana<Array<{
      mint: string;
      symbol?: string;
      name?: string;
      amount: string;
      decimals: number;
    }>>(`/account/mainnet/${address}/tokens`);

    return data.map(token => ({
      address: token.mint,
      symbol: token.symbol || 'Unknown',
      name: token.name || 'Unknown Token',
      balance: Number(token.amount) / Math.pow(10, token.decimals),
      decimals: token.decimals,
    }));
  }

  /**
   * Get full Solana wallet data
   */
  async getSolanaWallet(address: string): Promise<WalletBalance> {
    const [balance, tokens] = await Promise.all([
      this.getSolanaBalance(address),
      this.getSolanaTokens(address),
    ]);

    return {
      ...balance,
      tokens,
    };
  }

  /**
   * Get wallet data for any supported chain
   */
  async getWallet(address: string, chain: ChainId): Promise<WalletBalance> {
    if (chain === 'solana') {
      return this.getSolanaWallet(address);
    }
    return this.getEvmWallet(address, chain);
  }

  /**
   * Get portfolio across all wallets
   */
  async getPortfolio(wallets: Array<{ address: string; chain: ChainId }>): Promise<PortfolioSummary> {
    const balances = await Promise.all(
      wallets.map(w => this.getWallet(w.address, w.chain))
    );

    // Calculate totals (simplified - would need price feeds for accurate USD)
    const totalUsdValue = balances.reduce((sum, wallet) => {
      const tokenValue = wallet.tokens.reduce((t, token) => t + (token.usdValue || 0), 0);
      return sum + tokenValue;
    }, 0);

    return {
      wallets: balances,
      totalUsdValue,
      lastUpdated: new Date().toISOString(),
    };
  }
}

export default MoralisService;
