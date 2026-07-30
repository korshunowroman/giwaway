// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title GiwaRaffle - On-chain verifiable raffle with commit-reveal randomness
contract GiwaRaffle is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum RaffleState { Open, Drawing, Completed, Cancelled }

    struct Raffle {
        uint256 id;
        string title;
        string description;
        uint256 endTime;
        RaffleState state;
        address[] participants;
        address winner;
        uint256 finalRandomNumber;
        bytes32 committedHash;
        uint256 targetBlock;
        uint256 prizeAmount;
        address prizeToken;
        uint256 entryFee;
        bool hasERC20Prize;
    }

    uint256 public raffleCount;
    uint256 public platformFeeBps = 250; // 2.5%
    mapping(uint256 => Raffle) internal _raffles;
    mapping(uint256 => mapping(address => bool)) public hasEntered;
    mapping(address => uint256) public accumulatedFees;

    event RaffleCreated(
        uint256 indexed raffleId,
        string title,
        uint256 endTime,
        uint256 prizeAmount,
        address prizeToken,
        uint256 entryFee
    );
    event ParticipantRegistered(uint256 indexed raffleId, address indexed participant, uint256 entryFeePaid);
    event RandomnessCommitted(uint256 indexed raffleId, bytes32 committedHash, uint256 targetBlock);
    event WinnerPicked(uint256 indexed raffleId, address indexed winner, uint256 randomNumber, uint256 prizeAmount);
    event PrizeClaimed(uint256 indexed raffleId, address indexed winner, uint256 amount);
    event RaffleCancelled(uint256 indexed raffleId);
    event FeesWithdrawn(address indexed owner, uint256 amount);

    constructor() Ownable(msg.sender) {}

    function createRaffle(
        string memory _title,
        string memory _description,
        uint256 _durationSeconds,
        uint256 _prizeAmount,
        address _prizeToken,
        uint256 _entryFee
    ) external payable onlyOwner {
        require(_durationSeconds >= 60, "Min 60 seconds");
        require(_prizeAmount > 0, "Prize must be > 0");

        if (_prizeToken == address(0)) {
            require(msg.value >= _prizeAmount, "ETH deposit too low");
        }
        if (_prizeToken != address(0)) {
            require(msg.value == 0, "No ETH when ERC20 prize");
            IERC20(_prizeToken).safeTransferFrom(msg.sender, address(this), _prizeAmount);
        }

        raffleCount++;
        Raffle storage r = _raffles[raffleCount];
        r.id = raffleCount;
        r.title = _title;
        r.description = _description;
        r.endTime = block.timestamp + _durationSeconds;
        r.state = RaffleState.Open;
        r.prizeAmount = _prizeAmount;
        r.prizeToken = _prizeToken;
        r.entryFee = _entryFee;
        r.hasERC20Prize = (_prizeToken != address(0));

        // Refund excess ETH
        if (_prizeToken == address(0) && msg.value > _prizeAmount) {
            uint256 excess = msg.value - _prizeAmount;
            (bool ok, ) = msg.sender.call{value: excess}("");
            require(ok, "Refund failed");
        }

        emit RaffleCreated(raffleCount, _title, r.endTime, _prizeAmount, _prizeToken, _entryFee);
    }

    function enterRaffle(uint256 _raffleId) external payable nonReentrant {
        Raffle storage r = _raffles[_raffleId];
        require(r.id != 0, "Raffle does not exist");
        require(block.timestamp < r.endTime, "Raffle ended");
        require(r.state == RaffleState.Open, "Not open for entries");
        require(!hasEntered[_raffleId][msg.sender], "Already entered");

        if (r.entryFee > 0) {
            if (r.prizeToken != address(0)) {
                IERC20(r.prizeToken).safeTransferFrom(msg.sender, address(this), r.entryFee);
            } else {
                require(msg.value >= r.entryFee, "Entry fee too low");
                if (msg.value > r.entryFee) {
                    uint256 excess = msg.value - r.entryFee;
                    (bool ok, ) = msg.sender.call{value: excess}("");
                    require(ok, "Refund failed");
                }
            }
        }

        hasEntered[_raffleId][msg.sender] = true;
        r.participants.push(msg.sender);

        emit ParticipantRegistered(_raffleId, msg.sender, r.entryFee);
    }

    function commitSeed(uint256 _raffleId, bytes32 _secretHash) external onlyOwner {
        Raffle storage r = _raffles[_raffleId];
        require(r.id != 0, "Raffle does not exist");
        require(block.timestamp >= r.endTime, "Raffle still active");
        require(r.state == RaffleState.Open, "Already drawn or cancelled");
        require(r.participants.length > 0, "No participants");

        r.state = RaffleState.Drawing;
        r.committedHash = _secretHash;
        r.targetBlock = block.number + 5;

        emit RandomnessCommitted(_raffleId, _secretHash, r.targetBlock);
    }

    function revealAndPickWinner(uint256 _raffleId, string memory _secretSeed) external onlyOwner nonReentrant {
        Raffle storage r = _raffles[_raffleId];
        require(r.state == RaffleState.Drawing, "Invalid state");
        require(block.number >= r.targetBlock, "Target block not reached yet");
        require(
            keccak256(abi.encodePacked(_secretSeed)) == r.committedHash,
            "Invalid seed reveal"
        );

        bytes32 blockHash = blockhash(r.targetBlock);
        uint256 randomness = uint256(
            keccak256(
                abi.encodePacked(
                    _secretSeed,
                    blockHash,
                    block.prevrandao,
                    r.participants.length,
                    r.id
                )
            )
        );

        uint256 winnerIndex = randomness % r.participants.length;
        address winner = r.participants[winnerIndex];

        r.winner = winner;
        r.finalRandomNumber = randomness;
        r.state = RaffleState.Completed;

        emit WinnerPicked(_raffleId, winner, randomness, r.prizeAmount);
    }

    function claimPrize(uint256 _raffleId) external nonReentrant {
        Raffle storage r = _raffles[_raffleId];
        require(r.state == RaffleState.Completed, "Not completed");
        require(r.winner == msg.sender, "Not the winner");

        uint256 prize = r.prizeAmount;
        uint256 fee = (prize * platformFeeBps) / 10000;
        uint256 payout = prize - fee;

        accumulatedFees[owner()] += fee;

        if (r.prizeToken == address(0)) {
            (bool ok, ) = msg.sender.call{value: payout}("");
            require(ok, "ETH transfer failed");
        } else {
            IERC20(r.prizeToken).safeTransfer(msg.sender, payout);
        }

        r.prizeAmount = 0;
        emit PrizeClaimed(_raffleId, msg.sender, payout);
    }

    function cancelRaffle(uint256 _raffleId) external onlyOwner {
        Raffle storage r = _raffles[_raffleId];
        require(r.state == RaffleState.Open, "Can only cancel open raffles");

        r.state = RaffleState.Cancelled;

        if (r.prizeToken == address(0) && r.prizeAmount > 0) {
            (bool ok, ) = msg.sender.call{value: r.prizeAmount}("");
            require(ok, "ETH refund failed");
        } else if (r.hasERC20Prize && r.prizeAmount > 0) {
            IERC20(r.prizeToken).safeTransfer(msg.sender, r.prizeAmount);
        }

        r.prizeAmount = 0;
        emit RaffleCancelled(_raffleId);
    }

    function withdrawFees() external onlyOwner {
        uint256 fees = accumulatedFees[msg.sender];
        require(fees > 0, "No fees");
        accumulatedFees[msg.sender] = 0;
        (bool ok, ) = msg.sender.call{value: fees}("");
        require(ok, "Withdraw failed");
        emit FeesWithdrawn(msg.sender, fees);
    }

    function getRaffle(uint256 _raffleId) external view returns (Raffle memory) {
        return _raffles[_raffleId];
    }

    function getParticipants(uint256 _raffleId) external view returns (address[] memory) {
        return _raffles[_raffleId].participants;
    }

    function getParticipantCount(uint256 _raffleId) external view returns (uint256) {
        return _raffles[_raffleId].participants.length;
    }

    function hasUserEntered(uint256 _raffleId, address _user) external view returns (bool) {
        return hasEntered[_raffleId][_user];
    }

    receive() external payable {}
}
