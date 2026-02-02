/**
 * Basic functionality test for AgentVault
 */

import { AgentVault } from './dist/index.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load Moralis API key
const secretsPath = path.join(process.env.USERPROFILE, '.clawdbot', 'secrets', 'moralis-api-key.txt');
const moralisApiKey = fs.readFileSync(secretsPath, 'utf-8').trim();

async function runTests() {
  console.log('🔧 Initializing AgentVault...\n');
  
  const vault = new AgentVault({
    moralisApiKey,
    wallets: [],
    alerts: [],
  });

  // Test 1: Generate an EVM wallet
  console.log('📝 Test 1: Generate EVM wallet');
  try {
    const evmWallet = await vault.createWallet('eth', 'Test Wallet');
    console.log('✅ Generated EVM wallet:');
    console.log(`   Address: ${evmWallet.address}`);
    console.log(`   Has private key: ${!!evmWallet.privateKey}`);
    console.log(`   Has mnemonic: ${!!evmWallet.mnemonic}`);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.message);
  }

  // Test 2: Generate a Solana wallet
  console.log('📝 Test 2: Generate Solana wallet');
  try {
    const solWallet = await vault.createWallet('solana', 'Test SOL Wallet');
    console.log('✅ Generated Solana wallet:');
    console.log(`   Address: ${solWallet.address}`);
    console.log(`   Has private key: ${!!solWallet.privateKey}`);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.message);
  }

  // Test 3: Check a known wallet balance (Vitalik's)
  console.log('📝 Test 3: Check wallet balance via Moralis API');
  try {
    // Add Vitalik's address temporarily
    vault.addWallet({
      address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
      chain: 'eth',
      label: 'Vitalik',
      isOwned: false,
    });
    
    const portfolio = await vault.getPortfolio();
    const vitalikWallet = portfolio.wallets[0];
    
    console.log('✅ Fetched portfolio:');
    console.log(`   Wallets tracked: ${portfolio.wallets.length}`);
    console.log(`   Vitalik ETH balance: ${vitalikWallet.nativeBalance.toFixed(4)} ETH`);
    console.log(`   Token count: ${vitalikWallet.tokens.length}`);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.message);
  }

  // Test 4: Export config
  console.log('📝 Test 4: Export config');
  try {
    const config = vault.exportConfig();
    console.log('✅ Config exported:');
    console.log(`   Wallets: ${config.wallets.length}`);
    console.log(`   Alerts: ${config.alerts.length}`);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.message);
  }

  console.log('🎉 All tests completed!');
}

runTests().catch(console.error);
