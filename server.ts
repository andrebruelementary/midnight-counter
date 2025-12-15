// server.ts
// Express server for Midnight Token Minter
// Backend loads contract (Node.js - correct usage of index.cjs)
// Frontend handles wallet operations and transaction submission
// Load .env FIRST, before any other imports
import { config } from "dotenv";
config();

// Set SSL verification OFF for testnet (BEFORE other imports)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import { WebSocket } from "ws";

import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import {
  NetworkId,
  setNetworkId,
  getZswapNetworkId,
  getLedgerNetworkId
} from '@midnight-ntwrk/midnight-js-network-id';
import { createBalancedTx } from '@midnight-ntwrk/midnight-js-types';
import { Transaction } from '@midnight-ntwrk/ledger';
import { Transaction as ZswapTransaction } from '@midnight-ntwrk/zswap';

// Set network to testnet
setNetworkId(NetworkId.TestNet);

// Testnet configuration
const TESTNET_CONFIG = {
  indexer: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
  indexerWS: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws',
  proofServer: 'http://127.0.0.1:6300'
};

// @ts-ignore - Set WebSocket for Midnight SDK
globalThis.WebSocket = WebSocket;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3088;

// Contract module cache
let Contract: any = null;
let ledger: any = null;
let contractLoaded = false;

// ============================================
// Load Contract Module (Node.js environment)
// ============================================

async function loadContractModule() {
  if (contractLoaded) return;
  
  console.log('📦 Loading contract module in Node.js...');
  
  try {
    const contractPath = path.join(__dirname, '../compiled/contract/index.cjs');
    
    if (!fs.existsSync(contractPath)) {
      console.error('❌ Contract not found at:', contractPath);
      console.error('   Run: npm run build:contract');
      return;
    }
    
    // Import the compiled contract module (index.cjs is meant for Node.js)
    const contractModule = await import(`file://${contractPath}`);
    
    Contract = contractModule.Contract;
    ledger = contractModule.ledger;
    
    if (!Contract || !ledger) {
      throw new Error('Contract or ledger not found in module exports');
    }
    
    contractLoaded = true;
    console.log('✅ Contract module loaded successfully');
    
  } catch (error) {
    console.error('❌ Failed to load contract:', error);
    throw error;
  }
}

// ============================================
// Middleware
// ============================================

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// ============================================
// Static Files
// ============================================

app.use('/node_modules', express.static(path.join(__dirname, '../node_modules')));
app.use('/compiled', express.static(path.join(__dirname, '../compiled')));
app.use('/js', express.static(path.join(__dirname, './public/js')));
app.use('/css', express.static(path.join(__dirname, '../public/css')));
app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use(express.static(path.join(__dirname, './public')));
app.use(express.static(path.join(__dirname, '../public')));

app.set("views", path.join(__dirname, "../views"));
app.set("view engine", "pug");

// ============================================
// Helper Functions
// ============================================

function getDeploymentInfo() {
  try {
    const deploymentPath = path.join(__dirname, "../deployment.json");
    if (fs.existsSync(deploymentPath)) {
      const data = fs.readFileSync(deploymentPath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading deployment.json:", error);
  }
  return null;
}

function generateDomainSeparator(tokenName: string): string {
  let hash = '';
  for (let i = 0; i < tokenName.length; i++) {
    hash += tokenName.charCodeAt(i).toString(16).padStart(2, '0');
  }
  while (hash.length < 64) {
    hash += '0';
  }
  return hash.substring(0, 64);
}

// ============================================
// Routes
// ============================================

// Home page
app.get("/", (req: Request, res: Response) => {
  const deployment = getDeploymentInfo();
  res.render("index", {
    title: "Midnight Token Minter",
    contractAddress: deployment?.contractAddress || '',
    deployedAt: deployment?.deployedAt || null
  });
});

// GET counter value
app.get('/api/counter/value', async (req: Request, res: Response) => {
  try {
    console.log('📊 Received get counter value request');
    console.log('📖 Querying contract state from blockchain...');
    
    const deploymentPath = path.join(__dirname, '../deployment.json');
    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
    const contractModulePath = path.join(__dirname, '../compiled/contract/index.cjs');
    const contractModule = await import(`file://${contractModulePath}`);
    
    const { indexerPublicDataProvider } = await import('@midnight-ntwrk/midnight-js-indexer-public-data-provider');
    
    const publicDataProvider = indexerPublicDataProvider(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS
    );
    
    const state = await publicDataProvider.queryContractState(deploymentInfo.contractAddress);
    
    if (!state || !state.data) {
      return res.json({ value: 0 });
    }
    
    const ledger = contractModule.ledger(state.data);
    const counterValue = Number(ledger.round);
    
    console.log('✅ Counter value:', counterValue);
    
    res.json({ value: counterValue });
    
  } catch (error: any) {
    console.error('❌ Failed to get counter value:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to query counter value'
    });
  }
});

// GET contract address (for frontend)
app.get('/api/contract/address', async (req: Request, res: Response) => {
  try {
    const deploymentPath = path.join(__dirname, '../deployment.json');
    if (!fs.existsSync(deploymentPath)) {
      return res.status(404).json({ error: 'Contract not deployed' });
    }
    
    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
    res.json({ contractAddress: deploymentInfo.contractAddress });
    
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET contract state (for frontend circuit execution)
app.get('/api/counter/state', async (req: Request, res: Response) => {
  try {
    console.log('📊 Received get contract state request');
    
    const deploymentPath = path.join(__dirname, '../deployment.json');
    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
    
    const { indexerPublicDataProvider } = await import('@midnight-ntwrk/midnight-js-indexer-public-data-provider');
    
    const publicDataProvider = indexerPublicDataProvider(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS
    );
    
    const state = await publicDataProvider.queryContractState(deploymentInfo.contractAddress);
    
    console.log('✅ Contract state fetched');
    
    res.json({
      success: true,
      state: state || {}
    });
    
  } catch (error: any) {
    console.error('❌ Failed to get contract state:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to query contract state'
    });
  }
});

// API: Get deployment info
app.get("/api/deployment", (req: Request, res: Response) => {
  const deployment = getDeploymentInfo();
  
  if (deployment) {
    res.json({
      deployed: true,
      contractAddress: deployment.contractAddress,
      deployedAt: deployment.deployedAt
    });
  } else {
    res.json({
      deployed: false,
      message: "Contract not yet deployed"
    });
  }
});

// API: Execute circuit and return transaction (Node.js - correct usage of index.cjs)
app.post("/api/mint/execute", async (req: Request, res: Response) => {
  try {
    console.log('🪙 Executing mint circuit...');
    
    if (!contractLoaded || !Contract) {
      return res.status(500).json({
        success: false,
        error: "Contract not loaded on server. Please restart the server."
      });
    }
    
    const { tokenName, amount, coinPublicKey, encryptionPublicKey } = req.body;
    
    if (!tokenName || !amount || !coinPublicKey || !encryptionPublicKey) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: tokenName, amount, coinPublicKey, encryptionPublicKey"
      });
    }
    
    console.log('📝 Mint parameters:', { tokenName, amount });
    
    // Get deployment info
    const deploymentInfo = getDeploymentInfo();
    if (!deploymentInfo) {
      return res.status(500).json({
        success: false,
        error: "Contract not deployed"
      });
    }
    
    // Prepare circuit parameters
    const domainSeparatorHex = generateDomainSeparator(tokenName);
    const domainSeparator = new Uint8Array(
      domainSeparatorHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    );
    const mintAmount = BigInt(Math.floor(parseFloat(amount) * 1_000_000));
    
    console.log('⚙️  Setting up providers...');
    
    // Import required modules
    const { levelPrivateStateProvider } = await import('@midnight-ntwrk/midnight-js-level-private-state-provider');
    const { indexerPublicDataProvider } = await import('@midnight-ntwrk/midnight-js-indexer-public-data-provider');
    const { NodeZkConfigProvider } = await import('@midnight-ntwrk/midnight-js-node-zk-config-provider');
    const { httpClientProofProvider } = await import('@midnight-ntwrk/midnight-js-http-client-proof-provider');
    const { findDeployedContract } = await import('@midnight-ntwrk/midnight-js-contracts');
    
    const TESTNET_CONFIG = {
      indexer: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
      indexerWS: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws',
      proofServer: 'http://127.0.0.1:6300'
    };
    
    // Create wallet provider with user's keys
    const walletProvider = {
      coinPublicKey: coinPublicKey,
      encryptionPublicKey: encryptionPublicKey,
      balanceTx: (tx: any, newCoins: any) => {
        // Return tx as-is - frontend will balance it
        return Promise.resolve(tx);
      },
      submitTx: (tx: any) => {
        // Frontend will submit - we just return the tx
        throw new Error('submitTx should not be called on backend');
      }
    };
    
    // Configure providers (Node.js environment - correct usage)
    const providers = {
      privateStateProvider: levelPrivateStateProvider({
        privateStateStoreName: 'token-minter-backend-state'
      }),
      publicDataProvider: indexerPublicDataProvider(
        TESTNET_CONFIG.indexer,
        TESTNET_CONFIG.indexerWS
      ),
      zkConfigProvider: new NodeZkConfigProvider(path.join(process.cwd(), 'compiled')),
      proofProvider: httpClientProofProvider(TESTNET_CONFIG.proofServer),
      walletProvider,
      midnightProvider: walletProvider
    };
    
    console.log('🔗 Connecting to deployed contract...');
    
    // Set timeout for findDeployedContract
    const timeout = 240000; // 4 minutes
    const deployedContractPromise = findDeployedContract(providers, {
      contractAddress: deploymentInfo.contractAddress,
      contract: new Contract({}),
      privateStateId: 'tokenMinterState',  // MUST match deployment
      initialPrivateState: {}
    });
    
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout - could not connect to deployed contract')), timeout)
    );
    
    const deployedContract: any = await Promise.race([
      deployedContractPromise,
      timeoutPromise
    ]);
    
    console.log('✅ Connected to deployed contract');
    console.log('⚙️  Executing mintToSelf circuit...');
    
    // Execute circuit to get transaction
    const txData = await deployedContract.callTx.mintToSelf(
      domainSeparator,
      mintAmount
    );
    
    console.log('✅ Circuit executed successfully');
    
    // Extract transaction and serialize for frontend
    const transaction = txData.public?.tx || txData.tx;
    const newCoins = txData.public?.newCoins || txData.newCoins || [];
    
    if (!transaction) {
      throw new Error('No transaction returned from circuit');
    }
    
    console.log('📤 Serializing transaction for frontend...');
    
    // Import network ID utilities
    const { getLedgerNetworkId } = await import('@midnight-ntwrk/midnight-js-network-id');
    
    // Serialize transaction
    const serializedTx = Array.from(transaction.serialize(getLedgerNetworkId()));
    
    // Serialize new coins
    const serializedNewCoins = newCoins.map((coin: any) => ({
      owner: Array.from(coin.owner),
      value: coin.value.toString()
    }));
    
    console.log('✅ Transaction prepared');
    console.log('🪙 New coins:', newCoins.length);
    
    res.json({
      success: true,
      transaction: serializedTx,
      newCoins: serializedNewCoins,
      tokenColor: domainSeparatorHex
    });
    
  } catch (error: any) {
    console.error('❌ Circuit execution failed:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to execute circuit"
    });
  }
});

// Health check
app.get("/health", (req: Request, res: Response) => {
  const deployment = getDeploymentInfo();
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    contractDeployed: deployment !== null,
    contractLoaded: contractLoaded,
    contractAddress: deployment?.contractAddress || null
  });
});

// ============================================
// Error Handlers
// ============================================

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: any, req: Request, res: Response, next: any) => {
  console.error("Server error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ============================================
// Start Server
// ============================================

async function startServer() {
  console.log('🚀 Starting Server...');
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log();
  
  // Load contract at startup (Node.js - correct usage of index.cjs)
  try {
    await loadContractModule();
  } catch (error) {
    console.error('⚠️  Warning: Failed to load contract at startup');
    console.error('   Error:', error);
  }
  
  app.listen(PORT, () => {
    console.log();
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    
    const deployment = getDeploymentInfo();
    if (deployment && contractLoaded) {
      console.log(`✅ Contract loaded: ${deployment.contractAddress}`);
      console.log(`📄 Deployed at: ${deployment.deployedAt}`);
    } else if (deployment) {
      console.log(`⚠️  Contract deployed but not loaded: ${deployment.contractAddress}`);
    } else {
      console.log(`⚠️  No contract deployed yet`);
      console.log(`📖 Deploy: npm run deploy:contract`);
    }
    
    console.log();
    console.log(`💡 Architecture (Based on Midnight docs):`);
    console.log(`   ✓ Backend (Node.js): Loads index.cjs, executes circuits`);
    console.log(`   ✓ Frontend (Browser): Uses Lace wallet for signing/submission`);
    console.log();
    console.log(`⚠️  Requirements:`);
    console.log(`   • Proof server running: npm run proof-server`);
    console.log(`   • Lace wallet connected in browser`);
    console.log();
  });
}

startServer().catch(console.error);

export default app;