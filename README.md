# Midnight Token Minter

A decentralized application (dApp) for minting custom tokens on the Midnight Network using the Lace wallet. This project demonstrates privacy-preserving token minting with a clean, user-friendly interface.

## 🎯 Features

- 🪙 **Custom Token Minting** - Create your own tokens on Midnight Network
- 🔐 **Privacy-Preserving** - Built on Midnight's zero-knowledge technology
- 👛 **Lace Wallet Integration** - Connect seamlessly with Lace wallet
- 📊 **Token Tracking** - View all minted tokens with details
- 🎨 **Modern UI** - Clean, responsive design
- 🔄 **Real-time Updates** - Live status updates during minting

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- [**Lace Wallet**](https://www.lace.io) extension installed
- **Midnight Network Compiler** (for contract deployment)
- Basic knowledge of TypeScript and blockchain concepts

## 🚀 Quick Start

### 1. Installation

```bash
# Clone or create the project directory
cd midnight-token-minter

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env
```

### 2. Build the Application

```bash
# Build both server and client TypeScript files
npm run build
```

### 3. Start the Development Server

```bash
# Start the application
npm start

# Or for development with auto-reload
npm run dev
```

The application will be available at **`http://localhost:3088`**

## 📜 Contract Deployment

### Step 1: Compile the Contract

The token minter contract is located in `contracts/token-minter.compact`.

```bash
# Install Midnight Compact compiler if not already installed
npm install -g @midnight-ntwrk/compact-cli

# Compile the contract
npm run build:contract

# This generates:
# - compiled/contract/index.cjs (Compiled contract)
# - compiled/contract/index.d.cts (TypeScript definitions)
# - compiled/contract/managed/.... (ZK proof files)
```

### Step 2: Deploy to Midnight Network

You have several options for deployment:

#### Option A: Using Midnight CLI (Recommended)

```bash
# Install Midnight CLI
npm install -g @midnight-ntwrk/cli

# Configure network (first time only)
midnight config set network devnet

# Deploy the contract
midnight deploy compiled/contract/index.cjs

# Save the returned contract address!
```

#### Option B: Using Deployment Script

Create a deployment script `scripts/deploy-contract.js`:

```javascript
const { MidnightProvider } = require('@midnight-ntwrk/midnight-js-provider');
const fs = require('fs');

async function deploy() {
  // Connect to Midnight network
  const provider = new MidnightProvider({
    network: 'devnet',
    rpcUrl: process.env.MIDNIGHT_RPC_URL
  });

  // Load compiled contract
  const contract = require('./compiled/contract/index.cjs');

  // Deploy contract
  const deployment = await provider.deployContract({
    wasm: wasmCode,
    abi: abi,
    zkp: zkp
  });

  console.log('✅ Contract deployed!');
  console.log('📜 Contract Address:', deployment.contractAddress);
  console.log('🔗 Transaction Hash:', deployment.transactionHash);

  // Save contract address
  fs.writeFileSync('.contract-address', deployment.contractAddress);
}

deploy().catch(console.error);
```

Run the deployment:

```bash
npm run deploy:contract
```

#### Option C: Manual Deployment via Midnight Dashboard

1. Visit the [Midnight Developer Dashboard](https://devnet.midnight.network)
2. Connect your Lace wallet
3. Navigate to "Deploy Contract"
4. Upload the compiled contract file: `compiled/contract/index.cjs`
5. Confirm the deployment transaction
6. Copy the contract address

### Step 3: Configure the Application

After deployment, update the contract address in the application:

**Option 1: Update .env file**

```bash
# Add to .env
CONTRACT_ADDRESS=your_deployed_contract_address_here
```

**Option 2: Update via UI**

The application stores the contract address in browser localStorage. You can manually set it:

1. Open browser console (F12)
2. Run: `localStorage.setItem('contractAddress', 'your_contract_address_here')`
3. Refresh the page

**Option 3: Update code directly**

Edit `public/js/app.ts`:

```typescript
function loadContractAddress() {
  const contractAddress = 'your_deployed_contract_address_here';
  contractWalletConnector.setContractAddress(contractAddress);
  contractAddressDisplay.textContent = contractAddress;
}
```

Then rebuild:

```bash
npm run build
```

## 💻 Usage

### Connecting Your Wallet

1. **Install Lace Wallet**
   - Visit [https://www.lace.io](https://www.lace.io)
   - Install the browser extension
   - Create or import a wallet
   - Enable Midnight Network in settings

2. **Connect to the dApp**
   - Visit `http://localhost:3088`
   - Click "Connect Wallet"
   - Enter your Lace wallet password
   - Approve the connection

### Minting Tokens

1. **Enter Token Information**
   - **Token Name**: A unique identifier (e.g., "MyToken", "GameCoin")
   - **Amount**: Number of tokens to mint
   - **Recipient**: Choose "Mint to myself" or enter a custom address

2. **Mint the Tokens**
   - Click "Mint Tokens"
   - Confirm the transaction in Lace wallet
   - Wait for confirmation

3. **View Minted Tokens**
   - Minted tokens appear in the "Minted Tokens" section
   - View token details including:
     - Token name and amount
     - Recipient address
     - Token color (type identifier)
     - Nonce (unique identifier)
     - Transaction hash

## 📁 Project Structure

```
midnight-token-minter/
├── contracts/
│   └── token-minter.compact       # Token minting contract
├── public/
│   ├── css/
│   │   └── styles.css             # Application styles
│   └── js/
│       ├── app.ts                 # Main application logic
│       └── contract-wallet-connector.ts  # Wallet & contract interaction
├── views/
│   └── index.pug                  # Landing page template
├── scripts/
│   └── deploy-contract.js         # Deployment script (optional)
├── server.ts                      # Express server
├── tsconfig.json                  # Server TypeScript config
├── tsconfig.client.json           # Client TypeScript config
├── package.json                   # Dependencies
└── README.md                      # This file
```

## 🔧 Development

### Available Scripts

```bash
# Build application
npm run build

# Build only the contract
npm run build:contract

# Start production server
npm start

# Start development server with auto-reload
npm run dev

# Deploy contract (if script configured)
npm run deploy:contract

# Clean build artifacts
npm run clean
```

### Hot Reload Development

```bash
# Terminal 1: Run development server
npm run dev

# Terminal 2: Watch and rebuild client TypeScript
npx tsc -p tsconfig.client.json --watch
```

## 🔐 Understanding the Contract

The token minter contract (`contracts/token-minter.compact`) provides:

### Key Functions

1. **`mintToSelf(tokenDomainSep, amount)`**
   - Mints tokens to the transaction creator
   - Parameters:
     - `tokenDomainSep`: 32-byte identifier for the token type
     - `amount`: Number of tokens to mint (Uint128)
   - Returns: `CoinInfo` with token details

2. **`mintTokens(tokenDomainSep, amount, recipientPubKey)`**
   - Mints tokens to a specified recipient
   - Parameters:
     - `tokenDomainSep`: Token type identifier
     - `amount`: Number of tokens
     - `recipientPubKey`: Recipient's public key
   - Returns: `CoinInfo` with token details

3. **`getTotalMinted()`**
   - Returns the total amount of tokens minted by this contract
   - Returns: `Uint128`

4. **`getTokenType(tokenDomainSep)`**
   - Calculates the global token type identifier
   - Parameters:
     - `tokenDomainSep`: Domain separator
   - Returns: `Bytes<32>` token color

### State Management

- **`totalMinted`**: Tracks total tokens minted
- **`nonceCounter`**: Generates unique nonces for each minted coin

### Security Features

- ✅ Amount validation (must be positive)
- ✅ Unique nonce generation
- ✅ Proper coin creation and output
- ✅ State tracking for audit trail

## 🎨 Customization

### Modify Token Minting Logic

Edit `contracts/token-minter.compact` to add features like:

- Maximum supply limits
- Burning mechanisms
- Access control
- Multi-token support
- Token metadata

Example - Add maximum supply:

```compact
contract TokenMinter {
  state totalMinted: Uint<128>;
  state nonceCounter: Uint<64>;
  const MAX_SUPPLY: Uint<128> = 1000000u128;  // Add max supply

  export circuit mintToSelf(
    tokenDomainSep: Bytes<32>,
    amount: Uint<128>
  ): CoinInfo {
    assert(amount > 0u128);
    
    // Check max supply
    assert(totalMinted + amount <= MAX_SUPPLY);
    
    // ... rest of minting logic
  }
}
```

### Customize UI

Edit `public/css/styles.css` to change colors, layouts, etc:

```css
:root {
  --primary: #your-color;
  --primary-light: #your-light-color;
  /* ... other customizations */
}
```

### Add Features

Extend `public/js/app.ts` to add:

- Token balance checking
- Transfer functionality
- Batch minting
- Token history with filtering
- Export functionality

## 🐛 Troubleshooting

### Contract Not Deployed

**Symptoms**: "Contract not deployed" error when minting

**Solution**:
1. Verify contract is compiled: Check `compiled/contract/` directory
2. Deploy the contract following the deployment steps
3. Update the contract address in the application
4. Refresh the page

### Wallet Connection Issues

**Symptoms**: Wallet not detected or connection fails

**Solutions**:
- ✓ Ensure Lace wallet extension is installed
- ✓ Check that Midnight Network is enabled in Lace
- ✓ Try restarting your browser
- ✓ Clear browser cache and try again
- ✓ Check browser console for detailed error messages

### Transaction Failures

**Symptoms**: Minting transaction fails or times out

**Solutions**:
- ✓ Ensure you have sufficient funds for gas fees
- ✓ Check network status (devnet might be under maintenance)
- ✓ Try reducing the mint amount
- ✓ Wait a moment and try again
- ✓ Check contract address is correct

### Build Errors

**Symptoms**: TypeScript compilation fails

**Solutions**:
```bash
# Clean and rebuild
npm run clean
npm install
npm run build
```

## 📚 Additional Resources

- [Midnight Network Documentation](https://docs.midnight.network)
- [Compact Language Guide](https://docs.midnight.network/develop/compact)
- [Lace Wallet Guide](https://www.lace.io/faq)
- [Midnight Developer Discord](https://discord.gg/midnight)
- [Midnight GitHub](https://github.com/midnight-ntwrk)

## 🔒 Security Considerations

- **Private Keys**: Never share your private keys or seed phrases
- **Test Network**: Start with devnet before mainnet deployment
- **Code Review**: Audit contract code before deploying to production
- **Access Control**: Implement proper access controls for production contracts
- **Rate Limiting**: Consider rate limiting for public-facing contracts

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Built with [Midnight Network](https://midnight.network)
- Powered by [Lace Wallet](https://www.lace.io)
- Uses Compact smart contract language

---

**Need Help?**

- 📖 Check the [Midnight Documentation](https://docs.midnight.network)
- 💬 Join the [Midnight Discord](https://discord.gg/midnight)
- 🐛 Report issues on GitHub
- 📧 Contact support at support@midnight.network

**Happy Token Minting! 🪙✨**