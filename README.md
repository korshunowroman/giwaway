# GIWA Raffle - GiwaWay

Verifiable on-chain raffle platform on GIWA Chain (OP Stack L2)

## Smart Contract
- **GiwaRaffle.sol** - Commit-reveal randomness, ETH/ERC20 prizes, entry fees, 2.5% platform fee
- Deployed on GIWA Sepolia: 0x05c28FCa14E2d8fc014a79186130c5668f46f9e3
- 8 tests passing

## Frontend
- Vite + React 19 + TypeScript + Tailwind CSS
- viem for blockchain interactions
- MetaMask with auto GIWA Sepolia chain switch

## Features
- Create raffles with ETH prizes (free or paid entry)
- Enter raffles with one click
- Commit-reveal randomness (fair, verifiable)
- Instant prize claims
