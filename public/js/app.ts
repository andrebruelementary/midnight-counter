// public/js/app.ts
// Fixed to match new connector interface

import { contractWalletConnector } from './contract-wallet-connector';

declare const __CONTRACT_ADDRESS__: string;

// DOM Elements
let connectBtn: HTMLButtonElement;
let disconnectBtn: HTMLButtonElement;
let walletInfo: HTMLElement;
let walletAddress: HTMLElement;
let statusMessage: HTMLElement;
let counterValueDisplay: HTMLElement;
let incrementBtn: HTMLButtonElement;
let refreshBtn: HTMLButtonElement;

document.addEventListener('DOMContentLoaded', () => {
  console.log("🚀 Initializing Counter dApp...");
  
  initializeElements();
  setupEventListeners();
  loadContractAddress();
});

function initializeElements() {
  connectBtn = document.getElementById('connectBtn') as HTMLButtonElement;
  disconnectBtn = document.getElementById('disconnectBtn') as HTMLButtonElement;
  walletInfo = document.getElementById('walletInfo') as HTMLElement;
  walletAddress = document.getElementById('walletAddress') as HTMLElement;
  statusMessage = document.getElementById('statusMessage') as HTMLElement;
  counterValueDisplay = document.getElementById('counterValue') as HTMLElement;
  incrementBtn = document.getElementById('incrementBtn') as HTMLButtonElement;
  refreshBtn = document.getElementById('refreshBtn') as HTMLButtonElement;
}

function setupEventListeners() {
  if (connectBtn) connectBtn.addEventListener('click', handleConnect);
  if (disconnectBtn) disconnectBtn.addEventListener('click', handleDisconnect);
  if (incrementBtn) incrementBtn.addEventListener('click', handleIncrement);
  if (refreshBtn) refreshBtn.addEventListener('click', handleRefresh);
  
  contractWalletConnector.on('connected', handleWalletConnected);
  contractWalletConnector.on('disconnected', handleWalletDisconnected);
}

function loadContractAddress() {
  // Use build-time injected address first, then localStorage
  const contractAddress = __CONTRACT_ADDRESS__ || localStorage.getItem('contractAddress');
  
  if (contractAddress && contractAddress.length > 0) {
    contractWalletConnector.setContractAddress(contractAddress);
    console.log('✅ Contract address loaded:', contractAddress);
    
    // Show counter section
    const counterSection = document.getElementById('counterSection');
    if (counterSection) counterSection.style.display = 'block';
    
    // Update contract status
    const contractStatus = document.getElementById('contractStatus');
    const contractAddressElement = document.getElementById('contractAddress');
    if (contractStatus) contractStatus.textContent = '✅ Deployed';
    if (contractAddressElement) contractAddressElement.textContent = contractAddress;
    
    updateCounterDisplay();
  } else {
    console.log('❌ Contract not deployed');
  }
}

async function handleConnect() {
  console.log("🔗 Connect button clicked");
  
  connectBtn.disabled = true;
  connectBtn.textContent = 'Connecting...';
  
  showStatus('Connecting to Lace wallet...', 'info');
  
  try {
    const result = await contractWalletConnector.connectWallet();
    showStatus('Wallet connected successfully!', 'success');
  } catch (error: any) {
    console.error('Connection error:', error);
    showStatus('Failed to connect: ' + error.message, 'error');
    connectBtn.disabled = false;
    connectBtn.textContent = 'Connect Wallet';
  }
}

function handleDisconnect() {
  console.log("🔌 Disconnect clicked");
  
  if (walletInfo) walletInfo.style.display = 'none';
  if (connectBtn) {
    connectBtn.style.display = 'block';
    connectBtn.disabled = false;
  }
  if (disconnectBtn) disconnectBtn.style.display = 'none';
  
  showStatus('Wallet disconnected', 'info');
}

async function handleIncrement() {
  console.log("🔢 Increment button clicked");
  
  if (!contractWalletConnector.isConnected()) {
    showStatus('Please connect your wallet first', 'error');
    return;
  }

  if (incrementBtn) incrementBtn.disabled = true;
  
  showStatus('⏳ Incrementing counter - executing circuit and generating proof (30-60 seconds)...', 'info');
  
  try {
    const result = await contractWalletConnector.increment();
    
    showStatus('✅ Counter incremented successfully!', 'success');
    
    // Wait 2 seconds for blockchain, then refresh
    setTimeout(async () => {
      await updateCounterDisplay();
      
      if (counterValueDisplay) {
        const currentValue = parseInt(counterValueDisplay.textContent || '0');
        addToHistory({
          value: currentValue,
          timestamp: new Date().toISOString(),
          txHash: result.txHash || 'unknown'
        });
      }
    }, 2000);
    
  } catch (error: any) {
    console.error('Increment error:', error);
    showStatus('❌ ' + (error.message || 'Increment failed'), 'error');
  } finally {
    if (incrementBtn) incrementBtn.disabled = false;
  }
}

async function handleRefresh() {
  console.log("🔄 Refresh button clicked");
  await updateCounterDisplay();
}

async function updateCounterDisplay() {
  try {
    const value = await contractWalletConnector.getCounterValue();
    
    if (counterValueDisplay) {
      counterValueDisplay.textContent = value.toString();
      
      const lastUpdated = document.getElementById('lastUpdated');
      if (lastUpdated) {
        lastUpdated.textContent = new Date().toLocaleString();
      }
    }
  } catch (error: any) {
    console.error('Failed to get counter value:', error.message);
  }
}

function handleWalletConnected(data: { address: string }) {
  console.log("✅ Wallet connected event received", data);
  
  if (walletAddress) walletAddress.textContent = data.address;
  if (walletInfo) walletInfo.style.display = 'block';
  if (connectBtn) connectBtn.style.display = 'none';
  if (disconnectBtn) disconnectBtn.style.display = 'block';
  
  // Show counter section
  const counterSection = document.getElementById('counterSection');
  if (counterSection) counterSection.style.display = 'block';

  updateCounterDisplay();
}

function handleWalletDisconnected() {
  console.log("🔌 Wallet disconnected event received");
  handleDisconnect();
}

function showStatus(message: string, type: 'info' | 'success' | 'error') {
  if (!statusMessage) return;
  
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  statusMessage.style.display = 'block';
  
  if (type === 'success') {
    setTimeout(() => {
      statusMessage.style.display = 'none';
    }, 5000);
  }
}

function addToHistory(entry: { value: number; timestamp: string; txHash: string }) {
  const historyList = document.getElementById('historyList');
  if (!historyList) return;
  
  const item = document.createElement('div');
  item.className = 'history-item';
  item.innerHTML = `
    <span class="history-value">Value: ${entry.value}</span>
    <span class="history-time">${new Date(entry.timestamp).toLocaleTimeString()}</span>
    <span class="history-tx">${entry.txHash.substring(0, 8)}...</span>
  `;
  
  historyList.insertBefore(item, historyList.firstChild);
  
  // Keep only last 10
  while (historyList.children.length > 10) {
    historyList.removeChild(historyList.lastChild!);
  }
}