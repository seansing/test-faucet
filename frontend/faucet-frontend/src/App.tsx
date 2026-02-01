import { useState } from "react";

function App() {
  const [address, setAddress] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [txHash, setTxHash] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [cooldown, setCooldown] = useState<number>(0); // seconds

  const faucetAmount = 0.001;

  const requestEth = async () => {
    if (!address) {
      setStatus("Please enter a valid Ethereum address");
      return;
    }

    setLoading(true);
    setStatus(`Sending ${faucetAmount} ETH to ${address}...`);
    setTxHash(null);

    try {
      const res = await fetch("http://localhost:3001/faucet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ address }),
      });

      const data: { success?: boolean; txHash?: string; error?: string } =
        await res.json();

      if (data.success) {
        setStatus(`Success! Tx hash:`);
        setTxHash(data.txHash || null);
      } else if (data.error?.includes("Too many requests")) {
        setStatus(data.error);

        // Extract seconds for cooldown from the returned error message
        // Eg. returns ["8 seconds", "8"]
        // Index 0: the full match = "8 seconds"
        // Index 1: the first capture group = "8"
        const match = data.error.match(/(\d+)\sseconds/);
        if (match) {
          // Extract the number of seconds from the first capture group, convert to integer base 10 (decimal)
          const seconds = parseInt(match[1], 10);
          setCooldown(seconds);

          // Start a countdown interval
          const interval = setInterval(() => {
            setCooldown((prev) => {
              if (prev <= 1) {
                clearInterval(interval);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        }
      } else {
        setStatus(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      setStatus("Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Sepolia Faucet</h2>

      <input
        type="text"
        placeholder="0x..."
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        style={{ width: 400 }}
      />

      <br />
      <br />

      <button onClick={requestEth} disabled={loading || cooldown > 0}>
        {loading
          ? "Sending..."
          : cooldown > 0
          ? `Wait ${cooldown}s`
          : "Request ETH"}
      </button>

      {/* Display status and clickable transaction hash */}
      <p>
        {status}{" "}
        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {txHash}
          </a>
        )}
      </p>
    </div>
  );
}

export default App;
