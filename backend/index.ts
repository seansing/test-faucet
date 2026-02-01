import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { ethers } from "ethers";

const app = express();
app.use(cors());
app.use(express.json());

// Log requests for debugging
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`, req.body);
  next();
});

// Store requests by address and timestamp
const requests = new Map<string, number>();
const RATE_LIMIT_MS = 20_000; // 20 seconds

// Interval to cleanup old request timestamps 
const CLEANUP_INTERVAL_MS = 30_000; // 30 seconds

// Cleanup old request timestamps based on interval
setInterval(() => {
  console.log(`Cleaning up old request timestamps. Requests: ${requests.size} \n`);
  const now = Date.now();
  for (const [addr, timestamp] of requests.entries()) {
    if (now - timestamp > RATE_LIMIT_MS) {
      requests.delete(addr);
    }
  }
}, CLEANUP_INTERVAL_MS);

// Connect to Sepolia
const provider = new ethers.JsonRpcProvider(
  process.env.SEPOLIA_RPC_URL!
);

// Get faucet wallet that will be used to send transactions
const wallet = new ethers.Wallet(
  process.env.FAUCET_PRIVATE_KEY!,
  provider
);

// Faucet POST endpoint to send ETH to a given address
app.post("/faucet", async (req: Request, res: Response) => {
  try {
    const { address }: { address: string } = req.body;

    // Validate Ethereum address
    if (!ethers.isAddress(address)) {
      console.log(`Invalid address: ${address} \n`);
      return res.status(400).json({ error: "Invalid address" });
    }

    // Don't allow burning of test tokens!
    if (address === ethers.ZeroAddress) {
      return res.status(400).json({ error: "Zero address not allowed" });
    }

    // Check if the address has already requested ETH within rate limit period
    if (requests.has(address) && Date.now() - requests.get(address)! < RATE_LIMIT_MS) {
      const waitSeconds = Math.ceil(
        (RATE_LIMIT_MS - (Date.now() - requests.get(address)!)) / 1000
      );
      console.log(`Address ${address} is rate limited. Need to wait ${waitSeconds} seconds before requesting again \n`);
      return res.status(429).json({
        error: `Too many requests, please wait ${waitSeconds} seconds before requesting again`,
      });
    }
    console.log(`Address validated and not rate limited. Sending 0.001 ETH to ${address} \n`);

    // Send Sepolia ETH
    const tx = await wallet.sendTransaction({
      to: address,
      value: ethers.parseEther(process.env.DRIP_ETH_AMOUNT!),
    });

    console.log(`Transaction sent. Waiting for confirmation... \n`);
    // Wait for confirmation
    await tx.wait();

    console.log(`Transaction confirmed. Returning transaction hash: ${tx.hash} \n`);

    // Update request timestamp after sending transaction so rate limit interval is not violated
    requests.set(address, Date.now());

    // Return the transaction hash and success status
    res.json({
      success: true,
      txHash: tx.hash,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Transaction failed" });
  }
});

// 4. Start server
app.listen(3001, () => {
  console.log("Backend running at http://localhost:3001");
});
