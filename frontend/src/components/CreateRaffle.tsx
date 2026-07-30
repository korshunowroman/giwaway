import { useState } from "react";
import { Sparkles } from "lucide-react";
import { giwaSepolia, CONTRACT_ADDRESS, getExplorerTxUrl } from "../config/giwa";
import { RAFFLE_ABI } from "../hooks/useContracts";
import { createWalletClient, custom, parseEther } from "viem";

interface Props { isConnected: boolean; address: `0x${string}` | null; onSuccess?: () => void; }

export function CreateRaffle({ isConnected, address, onSuccess }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("7");
  const [prizeAmount, setPrizeAmount] = useState("");
  const [entryFee, setEntryFee] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [txHash, setTxHash] = useState("");

  const handleCreate = async () => {
    if (!window.ethereum || !address) return;
    setDeploying(true);
    try {
      const prizeWei = parseEther(prizeAmount || "0");
      const feeWei = isFree ? 0n : parseEther(entryFee || "0");
      const dur = BigInt(parseInt(duration) * 86400);
      const client = createWalletClient({ chain: giwaSepolia, transport: custom(window.ethereum) });
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "createRaffle", account: address,
        args: [title, description, dur, prizeWei, "0x0000000000000000000000000000000000000000", feeWei], value: prizeWei,
      });
      setTxHash(hash);
      alert(`Raffle created! Tx: ${getExplorerTxUrl(hash)}`);
      setTitle(""); setDescription(""); setPrizeAmount(""); setEntryFee("");
      onSuccess?.();
    } catch (err: any) { alert(`Failed: ${err?.shortMessage || err?.message || err}`); }
    setDeploying(false);
  };

  if (!isConnected) return (
    <section id="create" className="max-w-2xl mx-auto px-6 py-16">
      <div className="text-center p-8 rounded-2xl bg-white/5 border border-white/10">
        <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-white mb-2">Create a Raffle</h2>
        <p className="text-gray-400">Connect your wallet to create a new raffle.</p>
      </div>
    </section>
  );

  return (
    <section id="create" className="max-w-2xl mx-auto px-6 py-16">
      <div className="p-8 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3 mb-6"><Sparkles className="w-6 h-6 text-purple-400" /><h2 className="text-2xl font-bold text-white">Create a Raffle</h2></div>
        <div className="space-y-5">
          <div><label className="block text-sm text-gray-400 mb-1.5">Title</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. GIWA Community Giveaway" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" /></div>
          <div><label className="block text-sm text-gray-400 mb-1.5">Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your raffle..." rows={3} className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm text-gray-400 mb-1.5">Duration (days)</label><input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} min="1" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-500/50" /></div>
            <div><label className="block text-sm text-gray-400 mb-1.5">Prize Amount (ETH)</label><input type="text" value={prizeAmount} onChange={(e) => setPrizeAmount(e.target.value)} placeholder="0.1" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" /></div>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => setIsFree(true)} className={`px-4 py-2 rounded-lg text-sm transition ${isFree ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400"}`}>Free Entry</button>
              <button onClick={() => setIsFree(false)} className={`px-4 py-2 rounded-lg text-sm transition ${!isFree ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400"}`}>Paid Entry</button>
            </div>
            {!isFree && <input type="text" value={entryFee} onChange={(e) => setEntryFee(e.target.value)} placeholder="Entry fee in ETH (e.g. 0.001)" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" />}
          </div>
          {txHash && <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20"><a href={getExplorerTxUrl(txHash)} target="_blank" rel="noopener noreferrer" className="text-green-400 text-sm hover:underline">View transaction on GIWA Explorer</a></div>}
          <button onClick={handleCreate} disabled={deploying || !title || !prizeAmount} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:from-purple-500 hover:to-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed">{deploying ? "Creating..." : "Create Raffle & Deposit Prize"}</button>
          <p className="text-xs text-gray-600 text-center">Platform fee: 2.5% deducted from prize upon claim. Prize is locked in the smart contract.</p>
        </div>
      </div>
    </section>
  );
}
