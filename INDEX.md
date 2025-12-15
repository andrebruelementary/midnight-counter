# 🪙 Midnight Token Minter - Complete Project

Welcome! This is your complete, production-ready token minting dApp for Midnight Network.

## 📋 What's Inside

This project contains everything you need to deploy and run a token minting application on Midnight Network with Lace wallet integration.

## 🚀 Start Here

### For Quick Setup (5 minutes)
👉 **[QUICKSTART.md](./QUICKSTART.md)** - Get up and running fast

### For Comprehensive Guide
👉 **[README.md](./README.md)** - Complete documentation with deployment instructions

### For Project Overview
👉 **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Technical overview and architecture

## 📁 Project Files

### Smart Contract
- **`contracts/token-minter.compact`** - Token minting smart contract
  - Mint to self or custom address
  - Track total minted tokens
  - Unique nonce generation
  - Zero-knowledge proof integration

### Frontend Application
- **`public/js/contract-wallet-connector.ts`** - Wallet & contract integration
  - Lace wallet connection
  - Transaction submission
  - State management
  - Demo mode support

- **`public/js/app.ts`** - Main application logic
  - UI interactions
  - Form validation
  - Transaction handling
  - Token history tracking

- **`public/css/styles.css`** - Modern UI styling
  - Dark theme
  - Responsive design
  - Smooth animations
  - Professional forms

- **`views/index.pug`** - HTML template
  - Clean layout
  - Token minting form
  - Status messages
  - Token history display

### Backend Server
- **`server.ts`** - Express server
  - Static file serving
  - Template rendering
  - API endpoints
  - Security middleware

### Configuration
- **`package.json`** - Dependencies and scripts
- **`tsconfig.json`** - Server TypeScript config
- **`tsconfig.client.json`** - Client TypeScript config
- **`.env.example`** - Environment variables template
- **`.gitignore`** - Version control exclusions

### Deployment
- **`scripts/deploy-contract.js`** - Deployment helper script

## 🎯 Quick Commands

```bash
# Install dependencies
npm install

# Build everything
npm run build

# Start the server
npm start

# Development mode
npm run dev

# Compile contract
npm run build:contract
```

## 🔧 Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
```bash
npm run build
```

### 3. Start the Application
```bash
npm start
```
Visit: http://localhost:3088

### 4. Deploy the Contract
See [README.md](./README.md) for detailed deployment instructions.

Three options:
- **Midnight CLI** (recommended)
- **Web Dashboard** (easiest)
- **Deployment Script** (automated)

### 5. Configure Contract Address
After deployment, set the contract address:
- Via browser console
- In `.env` file
- In the code directly

## 🌟 Features

✅ **Complete Wallet Integration**
- Lace wallet connection
- Transaction signing
- State synchronization
- Demo mode fallback

✅ **Token Minting**
- Custom token names
- Flexible amounts
- Mint to self or others
- Real-time status updates

✅ **Transaction History**
- View all minted tokens
- Token details (color, nonce, value)
- Transaction hashes
- Timestamps

✅ **Modern UI**
- Responsive design
- Dark theme
- Smooth animations
- Professional styling

✅ **Production Ready**
- TypeScript
- Error handling
- Security headers
- Comprehensive docs

## 📖 Documentation Structure

```
📄 INDEX.md (this file)
   ├── 🚀 QUICKSTART.md ......... 5-minute setup guide
   ├── 📚 README.md ............. Complete documentation
   └── 📊 PROJECT_SUMMARY.md .... Technical overview

📁 contracts/
   └── token-minter.compact ..... Smart contract

📁 public/
   ├── css/styles.css ........... UI styles
   └── js/
       ├── app.ts ............... Main logic
       └── contract-wallet-connector.ts ... Wallet integration

📁 views/
   └── index.pug ................ HTML template

📁 scripts/
   └── deploy-contract.js ....... Deployment helper

⚙️  Configuration files
   ├── package.json ............. Dependencies
   ├── tsconfig.json ............ Server TS config
   ├── tsconfig.client.json ..... Client TS config
   ├── .env.example ............. Env template
   └── .gitignore ............... Git exclusions

🖥️  server.ts .................. Express server
```

## 🎨 UI Preview

The application includes:

1. **Header**
   - Logo and title
   - Subtitle with description

2. **Connection Section**
   - Wallet connection button
   - Status messages
   - Wallet address display

3. **Minting Form**
   - Token name input
   - Amount input
   - Recipient selector
   - Custom address field
   - Mint button

4. **Token History**
   - List of minted tokens
   - Token details cards
   - Transaction information

5. **Footer**
   - Resource links
   - Documentation links

## 🔐 Smart Contract Details

The token minter contract provides:

### Functions
- `mintToSelf(tokenDomainSep, amount)` → CoinInfo
- `mintTokens(tokenDomainSep, amount, recipient)` → CoinInfo
- `getTotalMinted()` → Uint128
- `getTokenType(tokenDomainSep)` → Bytes<32>

### State
- `totalMinted: Uint<128>` - Total tokens minted
- `nonceCounter: Uint<64>` - Unique nonce counter

### Security
- Amount validation (must be positive)
- Unique nonce per coin
- Proper state management
- Zero-knowledge proofs

## 🛠️ Customization

The project is designed for easy customization:

### Add Features
- Maximum supply limits
- Token burning
- Transfer functionality
- Token metadata
- Access control

### Modify UI
- Change colors in `styles.css`
- Update layout in `index.pug`
- Extend functionality in `app.ts`

### Enhance Contract
- Add new circuits
- Implement advanced logic
- Create token standards
- Build governance

## 📚 Learning Path

### Beginner
1. Read QUICKSTART.md
2. Install and run the app
3. Test in demo mode
4. Explore the UI

### Intermediate
1. Read README.md
2. Deploy to testnet
3. Mint real tokens
4. Customize the UI

### Advanced
1. Read PROJECT_SUMMARY.md
2. Modify the contract
3. Add new features
4. Deploy to mainnet

## 🤝 Support

Need help? Check these resources:

- **Documentation**: Start with README.md
- **Quick Help**: See QUICKSTART.md
- **Technical Details**: Read PROJECT_SUMMARY.md
- **Midnight Docs**: https://docs.midnight.network
- **Discord**: https://discord.gg/midnight
- **GitHub**: https://github.com/midnight-ntwrk

## ✅ Checklist

Before you start:
- [ ] Node.js ≥ 18.0.0 installed
- [ ] npm ≥ 9.0.0 installed
- [ ] Lace wallet installed
- [ ] Midnight Network enabled in Lace
- [ ] Basic TypeScript knowledge

To get running:
- [ ] Run `npm install`
- [ ] Run `npm run build`
- [ ] Run `npm start`
- [ ] Visit http://localhost:3088
- [ ] Connect Lace wallet

To deploy:
- [ ] Compile contract
- [ ] Deploy to devnet
- [ ] Configure contract address
- [ ] Test minting
- [ ] Verify transactions

## 🎉 You're Ready!

Everything you need is here:
- ✅ Complete source code
- ✅ Smart contract
- ✅ Documentation
- ✅ Deployment guides
- ✅ Configuration files
- ✅ Build scripts

**Start with [QUICKSTART.md](./QUICKSTART.md) for a 5-minute setup!**

---

**Happy minting! 🪙✨**

Built with ❤️ for Midnight Network
