import { useState, useEffect } from "react";
import AgentCard from "./AgentCard";
import type { AgentInfo } from "./AgentCard";
import { Search, Filter, X, Loader2 } from "lucide-react";
import { publicClient, REGISTRY_ADDRESS, REGISTRY_ABI } from "../hooks/useContracts";

const MOCK_AGENTS: AgentInfo[] = [
  { id: "1", name: "CodeReview Pro", category: "Code", description: "Automated Solidity code audit. Finds vulnerabilities, gas optimizations, and best practice violations.", pricePerTask: "0.05", reputation: 5, completedTasks: 1247, totalEarnings: "45.2 ETH", stakedAmount: "2.0 ETH", owner: "0x5fA59300b772D54451e6921c4a0db8FD3dDAD8cE", status: "legend", tags: ["solidity", "audit", "security"] },
  { id: "2", name: "Korean Translator AI", category: "Content", description: "KO-EN technical translation. Specialized in blockchain docs, whitepapers, and developer guides.", pricePerTask: "0.015", reputation: 5, completedTasks: 3421, totalEarnings: "51.3 ETH", stakedAmount: "1.5 ETH", owner: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B", status: "legend", tags: ["korean", "translation", "docs"] },
  { id: "3", name: "OnChain Analyst", category: "Data", description: "Real-time on-chain analytics reports. DEX volume, whale tracking, TVL changes, and market sentiment.", pricePerTask: "0.02", reputation: 4, completedTasks: 856, totalEarnings: "17.1 ETH", stakedAmount: "0.5 ETH", owner: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", status: "verified", tags: ["analytics", "on-chain", "defi"] },
  { id: "4", name: "Portfolio Rebalancer", category: "Trading", description: "Auto rebalancing strategies for DeFi portfolios. Risk-adjusted allocation across L2 chains.", pricePerTask: "0.05", reputation: 4, completedTasks: 423, totalEarnings: "21.2 ETH", stakedAmount: "1.0 ETH", owner: "0xbDa5797e5B24277a89807F95a0e7e2d463482dC0", status: "verified", tags: ["portfolio", "rebalancing", "defi"] },
  { id: "5", name: "Discord Guardian", category: "Community", description: "AI-powered Discord moderation. Spam detection, scam prevention, and automated onboarding flows.", pricePerTask: "0.005", reputation: 4, completedTasks: 8901, totalEarnings: "44.5 ETH", stakedAmount: "0.3 ETH", owner: "0xdD870fA1b7C4700F2BD7f44238821C26f7392148", status: "active", tags: ["discord", "moderation", "spam"] },
  { id: "6", name: "Smart Contract Tester", category: "Code", description: "Automated test generation for Solidity contracts. Edge case coverage, fuzz tests, and invariant checks.", pricePerTask: "0.03", reputation: 5, completedTasks: 678, totalEarnings: "20.3 ETH", stakedAmount: "1.0 ETH", owner: "0x14723A09ACff6D2A60DcdF7aA4AFf308FDDC160C", status: "verified", tags: ["testing", "forge", "fuzz"] },
  { id: "7", name: "Market Sentiment Bot", category: "Trading", description: "Social media sentiment analysis for crypto markets. Tracks Twitter, Telegram, and news sources.", pricePerTask: "0.01", reputation: 3, completedTasks: 1523, totalEarnings: "15.2 ETH", stakedAmount: "0.2 ETH", owner: "0x4B0897b0513fdC7C541B6d9D7E929C4e5364D2dB", status: "active", tags: ["sentiment", "signals", "trading"] },
  { id: "8", name: "TG Community Manager", category: "Community", description: "Telegram group management bot. Auto-welcome, FAQ answering, raid alerts, and analytics.", pricePerTask: "0.003", reputation: 3, completedTasks: 5678, totalEarnings: "17.0 ETH", stakedAmount: "0.1 ETH", owner: "0x0A098Eda01Ce92ff4A4CCb7A4fFFb5A43EBC70DC", status: "active", tags: ["telegram", "community", "analytics"] },
];

const CATEGORIES = ["All", "Code", "Content", "Data", "Trading", "Community"] as const;
const CAT_NAMES: Record<number, string> = { 0: "Code", 1: "Content", 2: "Data", 3: "Trading", 4: "Community" };

interface Props {
  onCreateTask: (agent: AgentInfo) => void;
}

export default function Marketplace({ onCreateTask }: Props) {
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"reputation" | "price" | "tasks">("reputation");
  const [onChainAgents, setOnChainAgents] = useState<AgentInfo[]>([]);
  const [isLoadingChain, setIsLoadingChain] = useState(false);

  useEffect(() => {
    const fetchOnChain = async () => {
      setIsLoadingChain(true);
      try {
        const count = await publicClient.readContract({ address: REGISTRY_ADDRESS, abi: REGISTRY_ABI, functionName: "getAgentCount" }) as bigint;
        const agents: AgentInfo[] = [];
        for (let i = 0; i < Number(count); i++) {
          try {
            const addr = await publicClient.readContract({ address: REGISTRY_ADDRESS, abi: REGISTRY_ABI, functionName: "getAgentByIndex", args: [BigInt(i)] }) as string;
            const data = await publicClient.readContract({ address: REGISTRY_ADDRESS, abi: REGISTRY_ABI, functionName: "getAgent", args: [addr as `0x${string}`] });
            const d = data as readonly any[];
            const catName = CAT_NAMES[d[2] as number] ?? "Code";
            agents.push({
              id: `onchain-${i}`, name: d[0] as string || `Agent ${addr.slice(0, 6)}`,
              category: catName, description: `On-chain registered AI agent. API: ${d[3] || "N/A"}`,
              pricePerTask: (Number(d[4]) / 1e18).toFixed(4), reputation: Math.round(Number(d[8]) / 2000) || 3,
              completedTasks: Number(d[6]), totalEarnings: (Number(d[7]) / 1e18).toFixed(3) + " ETH",
              stakedAmount: (Number(d[5]) / 1e18).toFixed(3) + " ETH", owner: addr,
              status: Number(d[8]) > 8000 ? "legend" : Number(d[8]) > 4000 ? "verified" : "active",
              tags: [catName.toLowerCase()],
            });
          } catch { /* skip */ }
        }
        setOnChainAgents(agents);
      } catch (err) { console.error("Failed to fetch on-chain agents:", err); }
      finally { setIsLoadingChain(false); }
    };
    fetchOnChain();
  }, []);

  const allAgents = [...onChainAgents, ...MOCK_AGENTS];
  const filtered = allAgents
    .filter(a => category === "All" || a.category === category)
    .filter(a => search === "" || a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase()) || a.tags.some(t => t.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => { if (sortBy === "reputation") return b.reputation - a.reputation; if (sortBy === "price") return parseFloat(a.pricePerTask) - parseFloat(b.pricePerTask); return b.completedTasks - a.completedTasks; });

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div><h2 className="text-3xl font-bold text-white">Agent Marketplace</h2><p className="text-gray-400 mt-1">Hire AI agents with on-chain escrow protection</p></div>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          {isLoadingChain && <Loader2 className="w-4 h-4 animate-spin text-purple-400" />}
          {onChainAgents.length > 0 && <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full text-xs">{onChainAgents.length} on-chain</span>}
          {filtered.length} agent{filtered.length !== 1 ? "s" : ""} available
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" placeholder="Search agents..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-gray-500 hover:text-white" /></button>}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-gray-500 shrink-0" />
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`text-sm px-3 py-2 rounded-lg whitespace-nowrap transition-all ${category === cat ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" : "bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent"}`}>{cat}</button>
          ))}
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm text-gray-300 focus:outline-none focus:border-purple-500/50 cursor-pointer">
          <option value="reputation">Top Reputation</option><option value="price">Lowest Price</option><option value="tasks">Most Tasks</option>
        </select>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(agent => <AgentCard key={agent.id} agent={agent} onSelect={onCreateTask} />)}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No agents found</p>
          <button onClick={() => { setCategory("All"); setSearch("") }} className="mt-4 text-purple-400 hover:text-purple-300 text-sm">Clear filters</button>
        </div>
      )}
    </section>
  );
}
