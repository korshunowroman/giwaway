import { createPublicClient, http } from "viem";
import { giwaSepolia, CONTRACT_ADDRESS, REGISTRY_ADDRESS, ESCROW_ADDRESS } from "../config/giwa";

// ── Raffle ABI ──
const RAFFLE_ABI = [
  { inputs: [{ name: "_title", type: "string" }, { name: "_description", type: "string" }, { name: "_imageUrl", type: "string" }, { name: "_durationSeconds", type: "uint256" }, { name: "_prizeAmount", type: "uint256" }, { name: "_prizeToken", type: "address" }, { name: "_entryFee", type: "uint256" }], name: "createRaffle", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "enterRaffle", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "claimPrize", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "emergencyCancel", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "getRaffle", outputs: [{ components: [{ name: "id", type: "uint256" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "imageUrl", type: "string" }, { name: "endTime", type: "uint256" }, { name: "state", type: "uint8" }, { name: "participants", type: "address[]" }, { name: "winner", type: "address" }, { name: "finalRandomNumber", type: "uint256" }, { name: "committedHash", type: "bytes32" }, { name: "committedSeed", type: "string" }, { name: "targetBlock", type: "uint256" }, { name: "revealDeadline", type: "uint256" }, { name: "prizeAmount", type: "uint256" }, { name: "prizeToken", type: "address" }, { name: "entryFee", type: "uint256" }, { name: "hasERC20Prize", type: "bool" }, { name: "totalEntryFees", type: "uint256" }, { name: "createdAt", type: "uint256" }], name: "", type: "tuple" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "getParticipantCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }, { name: "_user", type: "address" }], name: "hasUserEntered", outputs: [{ name: "", type: "bool" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "raffleCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
] as const;

// ── Registry ABI ──
const REGISTRY_ABI = [
  { inputs: [{ name: "", type: "address" }], name: "agents", outputs: [{ name: "name", type: "string" }, { name: "owner", type: "address" }, { name: "category", type: "uint8" }, { name: "apiEndpoint", type: "string" }, { name: "pricePerTask", type: "uint256" }, { name: "stakedAmount", type: "uint256" }, { name: "completedTasks", type: "uint256" }, { name: "totalEarnings", type: "uint256" }, { name: "reputationScore", type: "uint256" }, { name: "isActive", type: "bool" }, { name: "registeredAt", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "addr_", type: "address" }], name: "getAgent", outputs: [{ name: "name", type: "string" }, { name: "owner", type: "address" }, { name: "category", type: "uint8" }, { name: "apiEndpoint", type: "string" }, { name: "pricePerTask", type: "uint256" }, { name: "stakedAmount", type: "uint256" }, { name: "completedTasks", type: "uint256" }, { name: "totalEarnings", type: "uint256" }, { name: "reputationScore", type: "uint256" }, { name: "isActive", type: "bool" }, { name: "registeredAt", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getAgentCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "idx_", type: "uint256" }], name: "getAgentByIndex", outputs: [{ name: "", type: "address" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "name_", type: "string" }, { name: "category_", type: "uint8" }, { name: "apiEndpoint_", type: "string" }, { name: "pricePerTask_", type: "uint256" }], name: "registerAgent", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "addr_", type: "address" }], name: "getReputationStars", outputs: [{ name: "", type: "uint8" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "withdrawEarnings", outputs: [], stateMutability: "nonpayable", type: "function" },
] as const;

// ── Escrow ABI ──
const ESCROW_ABI = [
  { inputs: [], name: "taskCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }], name: "getTask", outputs: [{ name: "id", type: "uint256" }, { name: "buyer", type: "address" }, { name: "agent", type: "address" }, { name: "descriptionHash", type: "bytes32" }, { name: "price", type: "uint256" }, { name: "platformFee", type: "uint256" }, { name: "status", type: "uint8" }, { name: "resultHash", type: "bytes32" }, { name: "createdAt", type: "uint256" }, { name: "submittedAt", type: "uint256" }, { name: "resolvedAt", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "agent_", type: "address" }, { name: "descriptionHash_", type: "bytes32" }, { name: "price_", type: "uint256" }], name: "createTask", outputs: [{ name: "", type: "uint256" }], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }, { name: "resultHash_", type: "bytes32" }], name: "submitResult", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }], name: "approveTask", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }], name: "disputeTask", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }, { name: "buyerWon_", type: "bool" }], name: "resolveDispute", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "taskId_", type: "uint256" }], name: "cancelTask", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "buyer_", type: "address" }], name: "getBuyerTasks", outputs: [{ name: "", type: "uint256[]" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "agent_", type: "address" }], name: "getAgentTasks", outputs: [{ name: "", type: "uint256[]" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "PLATFORM_FEE_BPS", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "registryAddr", outputs: [{ name: "", type: "address" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "owner", outputs: [{ name: "", type: "address" }], stateMutability: "view", type: "function" },
] as const;

// ── Task status labels ──
export const TASK_STATUS_LABELS: Record<number, string> = { 0: "Created", 1: "Submitted", 2: "Approved", 3: "Disputed", 4: "Resolved", 5: "Cancelled" };

// ── Raffle state labels ──
export const RAFFLE_STATE_LABELS: Record<number, string> = { 0: "Open", 1: "Drawing", 2: "Completed", 3: "Cancelled" };

// ── Public client ──
export const publicClient = createPublicClient({ chain: giwaSepolia, transport: http() });

export { CONTRACT_ADDRESS, RAFFLE_ABI, REGISTRY_ADDRESS, REGISTRY_ABI, ESCROW_ADDRESS, ESCROW_ABI };
