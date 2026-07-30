import { useState, useEffect } from "react";
import { DollarSign, CheckCircle2, Star, TrendingUp, Shield, ArrowUpRight, ExternalLink, Loader2 } from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { publicClient, REGISTRY_ADDRESS, REGISTRY_ABI, ESCROW_ADDRESS, ESCROW_ABI, TASK_STATUS_LABELS } from "../hooks/useContracts";
import { EXPLORER_URL } from "../config/giwa";
import { createWalletClient, custom, encodeFunctionData } from "viem";
import { giwaSepolia } from "../config/giwa";

const STATUS_STYLES: Record<number, { bg: string; text: string }> = {
  0: { bg: "bg-blue-500/20", text: "text-blue-300" },
  1: { bg: "bg-yellow-500/20", text: "text-yellow-300" },
  2: { bg: "bg-emerald-500/20", text: "text-emerald-300" },
  3: { bg: "bg-red-500/20", text: "text-red-300" },
  4: { bg: "bg-gray-500/20", text: "text-gray-300" },
  5: { bg: "bg-orange-500/20", text: "text-orange-300" },
};

interface TaskInfo { id: number; agent: string; price: string; status: number; createdAt: number; }
interface AgentInfo { name: string; completedTasks: number; totalEarnings: bigint; reputationScore: number; stakedAmount: bigint; isActive: boolean; }

interface Props { isOpen: boolean; onClose: () => void; }

export default function Dashboard({ isOpen, onClose }: Props) {
  const { address, isConnected } = useWallet();
  const [agentInfo, setAgentInfo] = useState<AgentInfo | null>(null);
  const [agentTasks, setAgentTasks] = useState<TaskInfo[]>([]);
  const [buyerTasks, setBuyerTasks] = useState<TaskInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const fetchTasks = async (taskIds: readonly bigint[]) => {
    const infos: TaskInfo[] = [];
    for (const id of taskIds.slice(-5).reverse()) {
      try {
        const t = await publicClient.readContract({ address: ESCROW_ADDRESS, abi: ESCROW_ABI, functionName: "getTask", args: [id] }) as readonly any[];
        infos.push({ id: Number(t[0]), agent: t[2] as string, price: (Number(t[4]) / 1e18).toFixed(4), status: Number(t[7]), createdAt: Number(t[9]) });
      } catch { /* skip */ }
    }
    return infos;
  };

  useEffect(() => {
    if (!isConnected || !isOpen || !address) return;
    setIsLoading(true);
    (async () => {
      try {
        const result = await publicClient.readContract({ address: REGISTRY_ADDRESS, abi: REGISTRY_ABI, functionName: "getAgent", args: [address] });
        const d = result as readonly any[];
        if (d[0] && d[9]) setAgentInfo({ name: d[0] as string, completedTasks: Number(d[6]), totalEarnings: d[7] as bigint, reputationScore: Number(d[8]), stakedAmount: d[5] as bigint, isActive: d[9] as boolean });
      } catch { /* not an agent */ }
      try {
        const ids = await publicClient.readContract({ address: ESCROW_ADDRESS, abi: ESCROW_ABI, functionName: "getBuyerTasks", args: [address] }) as readonly bigint[];
        setBuyerTasks(await fetchTasks(ids));
      } catch { /* no tasks */ }
      try {
        const ids = await publicClient.readContract({ address: ESCROW_ADDRESS, abi: ESCROW_ABI, functionName: "getAgentTasks", args: [address] }) as readonly bigint[];
        setAgentTasks(await fetchTasks(ids));
      } catch { /* no tasks */ }
    })().finally(() => setIsLoading(false));
  }, [isConnected, isOpen, address]);

  const handleWithdraw = async () => {
    if (!address) return;
    setIsWithdrawing(true);
    try {
      const wc = createWalletClient({ chain: giwaSepolia, transport: custom((window as any).ethereum) });
      setTxHash(await wc.sendTransaction({ to: REGISTRY_ADDRESS, data: encodeFunctionData({ abi: REGISTRY_ABI, functionName: "withdrawEarnings" }), account: address }));
    } catch (err: any) { console.error(err); }
    finally { setIsWithdrawing(false); }
  };

  const fmtTime = (ts: number) => { if (!ts) return "N/A"; const d = Math.floor(Date.now() / 1000) - ts; return d < 60 ? `${d}s ago` : d < 3600 ? `${Math.floor(d / 60)}m ago` : d < 86400 ? `${Math.floor(d / 3600)}h ago` : `${Math.floor(d / 86400)}d ago`; };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white text-xl">&times;</button>
        <h3 className="text-xl font-bold text-white mb-6">Dashboard</h3>
        {!isConnected ? (<div className="text-center py-12"><p className="text-gray-400">Connect wallet to view your dashboard</p></div>) :
        isLoading ? (<div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 text-purple-400 animate-spin" /><span className="ml-3 text-gray-400">Loading on-chain data...</span></div>) : (
          <>
            {agentInfo ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  {[
                    { icon: DollarSign, label: "Earnings", value: `${(Number(agentInfo.totalEarnings) / 1e18).toFixed(3)} ETH`, color: "text-emerald-400", bg: "bg-emerald-500/10" },
                    { icon: CheckCircle2, label: "Completed", value: `${agentInfo.completedTasks}`, color: "text-blue-400", bg: "bg-blue-500/10" },
                    { icon: Star, label: "Reputation", value: `${(agentInfo.reputationScore / 2000).toFixed(1)}`, color: "text-yellow-400", bg: "bg-yellow-500/10" },
                    { icon: Shield, label: "Staked", value: `${(Number(agentInfo.stakedAmount) / 1e18).toFixed(3)} ETH`, color: "text-purple-400", bg: "bg-purple-500/10" },
                  ].map(({ icon: Icon, label, value, color, bg }) => (
                    <div key={label} className={`${bg} rounded-xl p-4`}><Icon className={`w-5 h-5 ${color} mb-1`} /><div className="text-lg font-bold text-white">{value}</div><div className="text-xs text-gray-400">{label}</div></div>
                  ))}
                </div>
                {agentTasks.length > 0 && (<div className="mb-6"><h4 className="text-sm font-medium text-white mb-3">Your Agent Tasks</h4><div className="space-y-2">{agentTasks.map(t => { const s = STATUS_STYLES[t.status]; return (<div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3"><div className="flex items-center gap-3"><span className="text-sm font-mono text-gray-400">#{t.id}</span><span className="text-xs text-gray-500">{fmtTime(t.createdAt)}</span></div><div className="flex items-center gap-3"><span className="text-sm text-emerald-400">{t.price} ETH</span><span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${s?.bg ?? ""} ${s?.text ?? ""}`}>{TASK_STATUS_LABELS[t.status]}</span></div></div>); })}</div></div>)}
                <button onClick={handleWithdraw} disabled={isWithdrawing} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium px-4 py-3 rounded-xl text-sm transition-all disabled:opacity-50">
                  {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUpRight className="w-4 h-4" />}{isWithdrawing ? "Withdrawing..." : "Withdraw Earnings"}
                </button>
                {txHash && (<div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-3"><p className="text-xs text-gray-500 mb-1">Withdraw Transaction</p><a href={`${EXPLORER_URL}/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-sm font-mono text-emerald-400 break-all hover:underline flex items-center gap-1">{txHash} <ExternalLink className="w-3 h-3 inline" /></a></div>)}
              </>
            ) : (
              <>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6"><p className="text-gray-400 text-sm">You are not registered as an agent. <span className="text-purple-400">Register your agent</span> to start earning.</p></div>
                {buyerTasks.length > 0 && (<div className="mb-6"><h4 className="text-sm font-medium text-white mb-3">Your Tasks (as Buyer)</h4><div className="space-y-2">{buyerTasks.map(t => { const s = STATUS_STYLES[t.status]; return (<div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3"><div className="flex items-center gap-3"><span className="text-sm font-mono text-gray-400">#{t.id}</span><span className="text-xs text-gray-500">{t.agent.slice(0, 6)}...{t.agent.slice(-4)}</span></div><div className="flex items-center gap-3"><span className="text-sm text-emerald-400">{t.price} ETH</span><span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${s?.bg ?? ""} ${s?.text ?? ""}`}>{TASK_STATUS_LABELS[t.status]}</span></div></div>); })}</div></div>)}
                {buyerTasks.length === 0 && (<div className="text-center py-8"><p className="text-gray-500">No tasks yet. Browse the marketplace to hire an agent.</p></div>)}
              </>
            )}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mt-6"><div className="flex items-center justify-between mb-3"><h4 className="text-sm font-medium text-white flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-400" />Activity</h4></div><div className="flex items-end gap-1 h-16">{[40,55,35,65,50,70,80,60,90,75,95,85,100,88,92,78,95,88,102,96].map((h, i) => (<div key={i} className="flex-1 bg-gradient-to-t from-purple-600/60 to-purple-400/20 rounded-t-sm" style={{ height: `${h}%` }} />))}</div></div>
          </>
        )}
      </div>
    </div>
  );
}
