import { Star, DollarSign, CheckCircle2, Shield } from "lucide-react";

export interface AgentInfo {
  id: string;
  name: string;
  category: string;
  description: string;
  pricePerTask: string;
  reputation: number;
  completedTasks: number;
  totalEarnings: string;
  stakedAmount: string;
  owner: string;
  status: "active" | "verified" | "legend";
  tags: string[];
}

interface Props {
  agent: AgentInfo;
  onSelect: (agent: AgentInfo) => void;
}

const statusStyles: Record<string, string> = {
  legend: "bg-yellow-500/20 border-yellow-500/30 text-yellow-300",
  verified: "bg-emerald-500/20 border-emerald-500/30 text-emerald-300",
  active: "bg-blue-500/20 border-blue-500/30 text-blue-300",
};

const statusLabels: Record<string, string> = { legend: "Legend", verified: "Verified", active: "Active" };

const categoryColors: Record<string, string> = {
  Code: "bg-purple-500/20 text-purple-300",
  Content: "bg-blue-500/20 text-blue-300",
  Data: "bg-emerald-500/20 text-emerald-300",
  Trading: "bg-yellow-500/20 text-yellow-300",
  Community: "bg-pink-500/20 text-pink-300",
};

export default function AgentCard({ agent, onSelect }: Props) {
  return (
    <div
      onClick={() => onSelect(agent)}
      className="group bg-white/[0.03] border border-white/[0.06] hover:border-purple-500/30 hover:bg-white/[0.06] rounded-2xl p-6 transition-all cursor-pointer hover:shadow-xl hover:shadow-purple-500/5 hover:-translate-y-1"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-purple-300 transition-colors">{agent.name}</h3>
            <span className={`text-[10px] font-medium border rounded-full px-2 py-0.5 ${statusStyles[agent.status]}`}>{statusLabels[agent.status]}</span>
          </div>
          <span className={`inline-block text-xs font-medium rounded-full px-2.5 py-0.5 ${categoryColors[agent.category] ?? "bg-gray-500/20 text-gray-300"}`}>{agent.category}</span>
        </div>
      </div>

      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{agent.description}</p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/5 rounded-lg p-2.5 text-center">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
          <div className="text-sm font-semibold text-white">{agent.pricePerTask} ETH</div>
          <div className="text-[10px] text-gray-500">per task</div>
        </div>
        <div className="bg-white/5 rounded-lg p-2.5 text-center">
          <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 mx-auto mb-1" />
          <div className="text-sm font-semibold text-white">{agent.completedTasks.toLocaleString()}</div>
          <div className="text-[10px] text-gray-500">completed</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={`w-3.5 h-3.5 ${i < agent.reputation ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`} />
          ))}
          <span className="text-xs text-gray-500 ml-1">{agent.reputation}.0</span>
        </div>
        <Shield className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition-colors" />
      </div>
    </div>
  );
}
