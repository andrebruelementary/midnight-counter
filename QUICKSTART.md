# 🚀 Quick Start Guide - Midnight Token Minter

## What You'll Build

A fully functional token minting dApp on Midnight Network with:
- ✅ Lace wallet integration
- ✅ Custom token creation
- ✅ Privacy-preserving transactions
- ✅ Modern, responsive UI

## 5-Minute Setup

### 1. Install Dependencies (2 min)

```bash
npm install
```

### 2. Build the Project (1 min)

```bash
npm run build
```

### 3. Start the Server (30 sec)

```bash
npm start
```

Visit: **http://localhost:3088**

---

## Contract Deployment (First Time Only)

### Prerequisites

- Lace wallet installed and configured
- Some testnet tokens for gas fees
- Midnight Compact compiler installed

### Deploy Steps

#### Option A: Using Midnight CLI (Easiest)

```bash
# Install CLI
npm install -g @midnight-ntwrk/compact-cli

# Compile contract
npm run build:contract

# Deploy
midnight deploy compiled/contract/index.cjs
```

#### Option B: Using Web Dashboard

1. Visit: https://devnet.midnight.network
2. Connect Lace wallet
3. Upload the compiled contract file from `compiled/contract/index.cjs`
4. Confirm deployment
5. Copy contract address

### Configure Contract Address

After deployment, set the contract address:

**Method 1: Browser Console**
```javascript
localStorage.setItem('contractAddress', 'YOUR_CONTRACT_ADDRESS_HERE')
```

**Method 2: Edit .env**
```bash
CONTRACT_ADDRESS=YOUR_CONTRACT_ADDRESS_HERE
```

---

## Usage Flow

### 1. Connect Wallet
- Click "Connect Wallet"
- Enter Lace password
- Approve connection

### 2. Mint Tokens
- Enter token name (e.g., "MyToken")
- Enter amount (e.g., 1000)
- Choose recipient (self or custom)
- Click "Mint Tokens"
- Confirm in Lace

### 3. View Tokens
- See minted tokens in the list below
- Check token details (color, nonce, tx hash)

---

## File Structure

```
midnight-token-minter/
├── contracts/
│   └── token-minter.compact          # Smart contract
├── public/
│   ├── css/styles.css                # Styles
│   └── js/
│       ├── app.ts                    # Main logic
│       └── contract-wallet-connector.ts  # Wallet connection
├── views/index.pug                   # UI template
├── server.ts                         # Express server
└── package.json                      # Dependencies
```

---

## Customization Ideas

### Add Maximum Supply
Edit `contracts/token-minter.compact`:
```compact
const MAX_SUPPLY: Uint<128> = 1000000u128;

export circuit mintToSelf(...) {
  assert(totalMinted + amount <= MAX_SUPPLY);
  // ... rest of code
}
```

### Change UI Colors
Edit `public/css/styles.css`:
```css
:root {
  --primary: #yourcolor;
  --primary-light: #yourlightcolor;
}
```

### Add Token Metadata
Extend the contract to store token names and symbols

---

## Troubleshooting

### "Contract not deployed" error
→ Deploy the contract first (see deployment steps above)
→ Set contract address in localStorage or .env

### Wallet not detected
→ Install Lace from https://www.lace.io
→ Enable Midnight Network in Lace settings
→ Refresh the page

### Transaction fails
→ Check you have testnet tokens
→ Try with a smaller amount
→ Verify contract address is correct

---

## Next Steps

1. ✅ Deploy to testnet
2. ✅ Mint your first token
3. ✅ Test with friends
4. ✅ Customize the UI
5. ✅ Add new features
6. ✅ Deploy to mainnet (when ready)

---

## Resources

- **Midnight Docs**: https://docs.midnight.network
- **Lace Wallet**: https://www.lace.io
- **Discord**: https://discord.gg/midnight
- **GitHub**: https://github.com/midnight-ntwrk

---

**Need help?** Check README.md for detailed documentation!

**Happy minting! 🪙✨**