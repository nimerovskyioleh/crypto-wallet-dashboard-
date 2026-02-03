# Crypto Wallet Dashboard

A Next.js-based crypto wallet dashboard with animated UI, real-time chart data, and blockchain integration.

## Features

- **Wallet Management**: View balance, portfolio value, and transaction history
- **Interactive Charts**: Real-time profit/loss tracking with multiple time filters (1H, 6H, 1D, 1W, 1M, All)
- **Animated UI**: Smooth animations using Motion and NumberFlow
- **Server Actions**: All blockchain operations run through Next.js server actions
- **Smart Caching**: 1-minute server-side caching per wallet address
- **Etherscan Integration**: Real-time blockchain data from Etherscan API

## Tech Stack

- **Next.js 16** with App Router
- **TypeScript** (strict mode)
- **Motion** for animations
- **NumberFlow** for animated number transitions
- **Recharts** for interactive charts
- **ethers.js** for blockchain interactions
- **Etherscan API** for blockchain data

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Edit `.env` and add your credentials:

```env
# Etherscan API Key (get from https://etherscan.io/myapikey)
ETHERSCAN_API_KEY=your_actual_api_key

# Wallet Configuration
WALLET_PRIVATE_KEY=your_wallet_private_key
NEXT_PUBLIC_WALLET_ADDRESS=your_wallet_address

# RPC Provider URL (get from https://infura.io or https://alchemy.com)
RPC_URL=https://mainnet.infura.io/v3/your_project_id
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Development Mode (Without API Keys)

The app works with **mock data** if API keys are not configured. This allows you to:

- Preview the UI and animations
- Test component interactions
- Develop without blockchain connections

To use real blockchain data, configure the environment variables properly.

## Security Notes

**Never commit `.env` or expose private keys!**

- Use environment variables for all sensitive data
- Never share your `WALLET_PRIVATE_KEY`
- Use a test wallet for development
