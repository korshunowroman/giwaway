import { useWallet } from "../hooks/useWallet";

export function WalletConnect() {
  const { address, balance, isConnecting, isConnected, connect, disconnect } = useWallet();
  const short = address ? `${address.slice(0,6)}...${address.slice(-4)}` : "";
  const eth = isConnected ? (Number(balance)/1e18).toFixed(4) : "";

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-sm text-gray-300">{short}</span>
          <span className="text-sm text-white font-medium">{eth} ETH</span>
        </div>
        <button onClick={disconnect} className="px-3 py-2 text-sm text-gray-400 hover:text-white transition">Disconnect</button>
      </div>
    );
  }

  return (
    <button onClick={connect} disabled={isConnecting}
      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium hover:from-purple-500 hover:to-blue-500 transition disabled:opacity-50">
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
