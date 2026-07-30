import { useState, useEffect, useCallback } from "react";
import { createWalletClient, custom } from "viem";
import { publicClient, CONTRACT_ADDRESS, RAFFLE_ABI, RAFFLE_STATE_LABELS } from "../hooks/useContracts";
import { useWallet } from "../hooks/useWallet";
import { giwaSepolia } from "../config/giwa";
import { RaffleCard } from "./RaffleCard";
import { Search } from "lucide-react";

export function RaffleList({ onCreateClick }: { onCreateClick?: () => void }) {
  const { address, isConnected } = useWallet();
  const [raffles, setRaffles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all"|"open"|"completed">("all");
  const [search, setSearch] = useState("");
  const [enteredSet, setEnteredSet] = useState<Set<number>>(new Set());

  const fetchRaffles = useCallback(async () => {
    try {
      const count = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "raffleCount" });
      const total = Number(count);
      const items: any[] = [];
      for (let i = total; i >= 1; i--) {
        try {
          const raffle = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "getRaffle", args: [BigInt(i)] });
          const pc = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "getParticipantCount", args: [BigInt(i)] });
          const r = raffle as any;
          items.push({ id: Number(r.id), title: r.title, description: r.description, imageUrl: r.imageUrl, endTime: Number(r.endTime), prizeAmount: Number(r.prizeAmount)/1e18, entryFee: Number(r.entryFee)/1e18, participantCount: Number(pc), state: RAFFLE_STATE_LABELS[Number(r.state)] || "Unknown", winner: r.winner as string });
        } catch {}
      }
      setRaffles(items);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  const checkEntered = useCallback(async () => {
    if (!address || !raffles.length) return;
    const set = new Set<number>();
    for (const r of raffles) {
      if (r.state !== "Open") continue;
      try { const e = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "hasUserEntered", args: [BigInt(r.id), address] }); if (e) set.add(r.id); } catch {}
    }
    setEnteredSet(set);
  }, [address, raffles]);

  useEffect(() => { fetchRaffles(); }, [fetchRaffles]);
  useEffect(() => { checkEntered(); }, [checkEntered]);

  const handleEnter = async (id: number) => {
    if (!isConnected || !window.ethereum || !address) return;
    try {
      const raffle = raffles.find((r) => r.id === id);
      if (!raffle) return;
      const client = createWalletClient({ chain: giwaSepolia, transport: custom(window.ethereum) });
      const fee = BigInt(Math.floor(raffle.entryFee * 1e18));
      const hash = await client.writeContract({ address: CONTRACT_ADDRESS, abi: RAFFLE_ABI, functionName: "enterRaffle", args: [BigInt(id)], account: address, ...(fee > 0n ? { value: fee } : {}) });
      alert(`Entered raffle! Tx: ${hash}`);
      setTimeout(() => { fetchRaffles(); checkEntered(); }, 3000);
    } catch (err: any) { alert(`Failed: ${err?.shortMessage || err?.message || err}`); }
  };

  const filtered = raffles.filter((r) => {
    if (filter === "open" && r.state !== "Open") return false;
    if (filter === "completed" && r.state !== "Completed") return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <section id="raffles" className="max-w-6xl mx-auto px-6 py-16">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <h2 className="text-3xl font-bold text-white">Raffles</h2>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50" />
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            {(["all","open","completed"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-sm capitalize transition ${filter === f ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}>{f}</button>
            ))}
          </div>
        </div>
      </div>
      {loading ? <div className="text-center py-20 text-gray-400">Loading raffles...</div>
        : !filtered.length ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎰</div>
            <p className="text-gray-400 text-lg mb-6">No raffles found</p>
            {onCreateClick && <button onClick={onCreateClick} className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:from-purple-500 hover:to-blue-500 transition">Create the First Raffle</button>}
          </div>
        ) : <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <RaffleCard key={r.id} id={r.id} title={r.title} description={r.description} imageUrl={r.imageUrl} endTime={r.endTime} prizeAmount={`${r.prizeAmount} ETH`} entryFee={r.entryFee === 0 ? "Free" : `${r.entryFee} ETH`} participantCount={r.participantCount} state={r.state} winner={r.winner} hasEntered={enteredSet.has(r.id)} isConnected={isConnected} isWinner={r.winner?.toLowerCase() === address?.toLowerCase()} onEnter={handleEnter} />
          ))}
        </div>
      }
    </section>
  );
}
