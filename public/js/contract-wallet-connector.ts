declare const __PRIVATE_STATE_STORE_NAME__: string;
declare const __PRIVATE_STATE_ID__: string;

export class ContractWalletConnector {
  private laceWallet: any = null;
  private walletState: any = null;
  private contractAddress: string = '';
  private listeners: Map<string, Function[]> = new Map();

  setContractAddress(address: string) {
    this.contractAddress = address;
    console.log('📜 Contract address updated:', address);
  }

  async connectWallet() {
    console.log('🔄 Connecting to Lace wallet...');

    // @ts-ignore
    const midnight = window.midnight;
    
    if (!midnight || !midnight.mnLace) {
      throw new Error('Lace wallet not detected');
    }

    const lace = midnight.mnLace;
    console.log('✅ Lace wallet detected');

    console.log('🙏 Requesting wallet authorization...');
    const walletAPI = await lace.enable();
    
    if (!walletAPI) {
      throw new Error('Failed to enable wallet');
    }
    
    console.log('✅ Wallet API enabled!');
    
    console.log('📊 Getting wallet state...');
    const stateResult = walletAPI.state();
    
    let laceState: any;
    if (stateResult && typeof stateResult.subscribe === 'function') {
      const { firstValueFrom } = await import('rxjs');
      const { filter } = await import('rxjs/operators');
      
      laceState = await firstValueFrom(
        stateResult.pipe(filter((s: any) => s?.syncProgress?.synced === true))
      );
    } else if (stateResult && typeof stateResult.then === 'function') {
      laceState = await stateResult;
    } else {
      laceState = stateResult;
    }
    
    console.log('✅ Lace state retrieved');
    
    this.laceWallet = walletAPI;
    this.walletState = laceState;
    
    const address = laceState.address;
    console.log('✅ Connected! Address:', address);
    
    this.emit('connected', { address });
    
    return { address };
  }

  async getCounterValue(): Promise<number> {
    console.log('📊 Getting counter value...');
    
    try {
      const response = await fetch('/api/counter/value');
      
      if (!response.ok) {
        throw new Error('Failed to get counter value');
      }
      
      const data = await response.json();
      console.log('✅ Counter value:', data.value);
      
      return data.value;
    } catch (error: any) {
      console.error('❌ Failed to get counter value:', error);
      throw error;
    }
  }

  async increment() {
    if (!this.laceWallet || !this.walletState) {
      throw new Error('Wallet not connected');
    }

    console.log('🔢 Incrementing counter...');

    try {
      // Import required modules
      const { findDeployedContract } = await import('@midnight-ntwrk/midnight-js-contracts');
      const { levelPrivateStateProvider } = await import('@midnight-ntwrk/midnight-js-level-private-state-provider');
      const { indexerPublicDataProvider } = await import('@midnight-ntwrk/midnight-js-indexer-public-data-provider');
      const { httpClientProofProvider } = await import('@midnight-ntwrk/midnight-js-http-client-proof-provider');
      const { FetchZkConfigProvider } = await import('@midnight-ntwrk/midnight-js-fetch-zk-config-provider');
      const { Contract } = await import('../../compiled/contract/index.cjs');
      const { createBalancedTx } = await import('@midnight-ntwrk/midnight-js-types');
      const { Transaction } = await import('@midnight-ntwrk/ledger');
      const { Transaction: ZswapTransaction } = await import('@midnight-ntwrk/zswap');
      const { getLedgerNetworkId, getZswapNetworkId } = await import('@midnight-ntwrk/midnight-js-network-id');
      
      console.log('📦 Setting up providers...');
      const laceWallet = this.laceWallet; // Capture reference
      
      // EXACT provider structure from server.ts - using Lace wallet instead of backend wallet
      const walletProvider = {
        coinPublicKey: this.walletState.coinPublicKey,
        encryptionPublicKey: this.walletState.encryptionPublicKey,
        balanceTx(tx: any, newCoins: any) {
          return laceWallet
            .balanceTransaction(
              ZswapTransaction.deserialize(
                tx.serialize(getLedgerNetworkId()),
                getZswapNetworkId()
              ),
              newCoins
            )
            .then((tx: any) => laceWallet.proveTransaction(tx))
            .then((zswapTx: any) =>
              Transaction.deserialize(
                zswapTx.serialize(getZswapNetworkId()),
                getLedgerNetworkId()
              )
            )
            .then(createBalancedTx);
        },
        submitTx(tx: any) {
          return laceWallet.submitTransaction(tx);
        }
      };
      
      const providers = {
        privateStateProvider: levelPrivateStateProvider({
          privateStateStoreName: __PRIVATE_STATE_STORE_NAME__
        }),
        publicDataProvider: indexerPublicDataProvider(
          'https://indexer.testnet-02.midnight.network/api/v1/graphql',
          'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws'
        ),
        zkConfigProvider: new FetchZkConfigProvider(
          window.location.origin,
          fetch.bind(window)
        ),
        proofProvider: httpClientProofProvider('http://127.0.0.1:6300'),
        walletProvider,
        midnightProvider: walletProvider
      };
      
      console.log('🔗 Connecting to deployed contract...');
      
      // @ts-ignore - TypeScript strict typing, runtime works fine
      const deployedContract = await findDeployedContract(providers, {
        contractAddress: this.contractAddress,
        contract: new Contract({}),
        privateStateId: __PRIVATE_STATE_ID__,
        initialPrivateState: {}
      });
      
      console.log('✅ Connected to contract');
      console.log('⚙️  Calling increment (this will take 30-60 seconds)...');
      
      // This internally calls walletProvider.balanceTx and walletProvider.submitTx
      const result = await deployedContract.callTx.increment();
      
      console.log('✅ Transaction submitted!');
      console.log('📄 TX Hash:', result.public.txHash);
      
      return {
        success: true,
        txHash: result.public.txHash
      };

    } catch (error: any) {
      console.error('❌ Failed to increment:', error);
      throw error;
    }
  }

  isConnected(): boolean {
    return this.laceWallet !== null;
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }
}

export const contractWalletConnector = new ContractWalletConnector();