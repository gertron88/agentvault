/**
 * Moralis API Service
 * Handles all blockchain data fetching across supported chains
 */
import type { WalletBalance, TokenBalance, ChainId, PortfolioSummary } from '../types.js';
export declare class MoralisService {
    private apiKey;
    constructor(apiKey: string);
    private fetchEvm;
    private fetchSolana;
    /**
     * Get native balance for an EVM address
     */
    getEvmNativeBalance(address: string, chain: string): Promise<WalletBalance>;
    /**
     * Get ERC20 token balances for an EVM address
     */
    getEvmTokenBalances(address: string, chain: string): Promise<TokenBalance[]>;
    /**
     * Get full wallet data for an EVM address (native + tokens)
     */
    getEvmWallet(address: string, chain: string): Promise<WalletBalance>;
    /**
     * Get Solana native balance
     */
    getSolanaBalance(address: string): Promise<WalletBalance>;
    /**
     * Get Solana SPL token balances
     */
    getSolanaTokens(address: string): Promise<TokenBalance[]>;
    /**
     * Get full Solana wallet data
     */
    getSolanaWallet(address: string): Promise<WalletBalance>;
    /**
     * Get wallet data for any supported chain
     */
    getWallet(address: string, chain: ChainId): Promise<WalletBalance>;
    /**
     * Get portfolio across all wallets
     */
    getPortfolio(wallets: Array<{
        address: string;
        chain: ChainId;
    }>): Promise<PortfolioSummary>;
}
export default MoralisService;
//# sourceMappingURL=moralis.d.ts.map