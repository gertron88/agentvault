/**
 * Wallet Generator Service
 * Allows agents to create their own wallets programmatically
 *
 * SECURITY WARNING: Generated private keys must be stored securely.
 * This service generates keys but does NOT handle storage.
 * The calling code is responsible for encrypting and securing keys.
 */
import type { ChainId, GeneratedWallet } from '../types.js';
export declare class WalletGenerator {
    /**
     * Generate a new EVM wallet (works for Ethereum, Polygon, Base)
     * Uses ethers.js for generation
     */
    generateEvmWallet(chain: ChainId): Promise<GeneratedWallet>;
    /**
     * Generate a new Solana wallet
     * Uses @solana/web3.js for generation
     */
    generateSolanaWallet(): Promise<GeneratedWallet>;
    /**
     * Generate a wallet for any supported chain
     */
    generateWallet(chain: ChainId): Promise<GeneratedWallet>;
    /**
     * Generate wallets for all supported chains
     * Useful for bootstrapping a new agent's treasury
     */
    generateAllWallets(): Promise<GeneratedWallet[]>;
    /**
     * Derive wallet from existing mnemonic
     * Useful for recovering or using same seed across chains
     */
    deriveFromMnemonic(mnemonic: string, chain: ChainId): Promise<GeneratedWallet>;
}
export default WalletGenerator;
//# sourceMappingURL=wallet-generator.d.ts.map