import { createPublicClient, http } from "viem";
import { giwaSepolia, CONTRACT_ADDRESS } from "../config/giwa";

const RAFFLE_ABI = [
  { inputs: [{ name: "_title", type: "string" }, { name: "_description", type: "string" }, { name: "_durationSeconds", type: "uint256" }, { name: "_prizeAmount", type: "uint256" }, { name: "_prizeToken", type: "address" }, { name: "_entryFee", type: "uint256" }], name: "createRaffle", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "enterRaffle", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }, { name: "_secretHash", type: "bytes32" }], name: "commitSeed", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }, { name: "_secretSeed", type: "string" }], name: "revealAndPickWinner", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "claimPrize", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "cancelRaffle", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "withdrawFees", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "getRaffle", outputs: [{ components: [{ name: "id", type: "uint256" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "endTime", type: "uint256" }, { name: "state", type: "uint8" }, { name: "participants", type: "address[]" }, { name: "winner", type: "address" }, { name: "finalRandomNumber", type: "uint256" }, { name: "committedHash", type: "bytes32" }, { name: "targetBlock", type: "uint256" }, { name: "prizeAmount", type: "uint256" }, { name: "prizeToken", type: "address" }, { name: "entryFee", type: "uint256" }, { name: "hasERC20Prize", type: "bool" }], name: "", type: "tuple" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }], name: "getParticipantCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "_raffleId", type: "uint256" }, { name: "_user", type: "address" }], name: "hasUserEntered", outputs: [{ name: "", type: "bool" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "raffleCount", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
] as const;

export const RAFFLE_STATE_LABELS: Record<number, string> = { 0: "Open", 1: "Drawing", 2: "Completed", 3: "Cancelled" };

export const publicClient = createPublicClient({ chain: giwaSepolia, transport: http() });
export { CONTRACT_ADDRESS, RAFFLE_ABI };
