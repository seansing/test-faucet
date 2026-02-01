# Test Faucet

A simple **Sepolia testnet faucet** that sends 0.001 ETH to an Ethereum address. It consists of an Express backend and a React frontend.

## What it does

- **Backend** (Node/Express): Accepts a wallet address and sends 0.001 Sepolia ETH from a funded faucet wallet. It validates addresses, blocks the zero address, and enforces a **20-second rate limit** per address.
- **Frontend** (React + Vite): A minimal UI where you enter an address, click "Request ETH", and see the transaction status and a link to the tx on Sepolia Etherscan.

## Prerequisites

- **Node.js** (v20.19.0+ recommended)
- A **Sepolia RPC URL** (e.g. from [Alchemy](https://www.alchemy.com/))
- A **Sepolia wallet** with some test ETH to fund the faucet (the private key is used only by the backend to send ETH)

## Setup locally

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder with:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
FAUCET_PRIVATE_KEY=your_wallet_private_key_here
```

Replace with your real Sepolia RPC URL and the private key of a wallet that holds Sepolia test ETH.

### 2. Frontend

```bash
cd frontend/faucet-frontend
npm install
```

No env vars are required, the app calls the backend at `http://localhost:3001`.

## How to run

**Terminal 1 – backend**

```bash
cd backend
npm run dev
```

Server runs at **http://localhost:3001**.

**Terminal 2 – frontend**

```bash
cd frontend/faucet-frontend
npm run dev
```

Open the URL that Vite prints (typically **http://localhost:5173**).

Enter a valid Sepolia address, click **Request ETH**, and use the Etherscan link to view the transaction.

## Notes

- Each address can request ETH at most once every 20 seconds.
- The faucet sends **0.001 ETH** per request, adjustable via the backend's environment variable `DRIP_ETH_AMOUNT`. 
- Do not commit `.env` or share your `FAUCET_PRIVATE_KEY`.
