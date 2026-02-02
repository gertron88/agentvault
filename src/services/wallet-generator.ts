/**
 * Wallet Generator Service
 * Allows agents to create their own wallets programmatically
 * 
 * SECURITY WARNING: Generated private keys must be stored securely.
 * This service generates keys but does NOT handle storage.
 * The calling code is responsible for encrypting and securing keys.
 */

import type { ChainId, GeneratedWallet } from '../types.js';

export class WalletGenerator {
  /**
   * Generate a new EVM wallet (works for Ethereum, Polygon, Base)
   * Uses ethers.js for generation
   */
  async generateEvmWallet(chain: ChainId): Promise<GeneratedWallet> {
    // Dynamic import to avoid loading heavy crypto libs until needed
    const { ethers } = await import('ethers');
    
    // Generate random wallet with mnemonic
    const wallet = ethers.Wallet.createRandom();
    
    return {
      chain,
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate a new Solana wallet
   * Uses @solana/web3.js for generation
   */
  async generateSolanaWallet(): Promise<GeneratedWallet> {
    const { Keypair } = await import('@solana/web3.js');
    const bs58 = await import('bs58');
    
    const keypair = Keypair.generate();
    
    return {
      chain: 'solana',
      address: keypair.publicKey.toBase58(),
      privateKey: bs58.default.encode(keypair.secretKey),
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate a wallet for any supported chain
   */
  async generateWallet(chain: ChainId): Promise<GeneratedWallet> {
    if (chain === 'solana') {
      return this.generateSolanaWallet();
    }
    return this.generateEvmWallet(chain);
  }

  /**
   * Generate wallets for all supported chains
   * Useful for bootstrapping a new agent's treasury
   */
  async generateAllWallets(): Promise<GeneratedWallet[]> {
    // For EVM chains, we can use the same wallet (same private key)
    // but generate separate for Solana
    const evmWallet = await this.generateEvmWallet('eth');
    const solanaWallet = await this.generateSolanaWallet();
    
    return [
      evmWallet,
      { ...evmWallet, chain: 'polygon' as ChainId }, // Same address works on Polygon
      { ...evmWallet, chain: 'base' as ChainId },    // Same address works on Base
      solanaWallet,
    ];
  }

  /**
   * Derive wallet from existing mnemonic
   * Useful for recovering or using same seed across chains
   */
  async deriveFromMnemonic(mnemonic: string, chain: ChainId): Promise<GeneratedWallet> {
    if (chain === 'solana') {
      // Solana derivation is more complex, would need bip39 + ed25519
      throw new Error('Solana mnemonic derivation not yet implemented');
    }

    const { ethers } = await import('ethers');
    const wallet = ethers.Wallet.fromPhrase(mnemonic);
    
    return {
      chain,
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic,
      createdAt: new Date().toISOString(),
    };
  }
}

export default WalletGenerator;
