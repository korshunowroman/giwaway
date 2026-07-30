// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Test.sol";
import "../src/GiwaRaffle.sol";

contract GiwaRaffleTest is Test {
    GiwaRaffle public raffle;

    address public owner = address(this);
    address public user1 = address(0x1111);
    address public user2 = address(0x2222);
    address public user3 = address(0x3333);

    uint256 constant PRIZE = 1 ether;
    uint256 constant ENTRY_FEE = 0.01 ether;

    function setUp() public {
        raffle = new GiwaRaffle();
        vm.deal(owner, 10 ether);
        vm.deal(user1, 1 ether);
        vm.deal(user2, 1 ether);
        vm.deal(user3, 1 ether);
    }

    receive() external payable {}

    // ============================================================
    // BASIC TESTS
    // ============================================================

    function test_CreateETHRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Test", "desc", "https://img.url", 300, PRIZE, address(0), 0);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(r.id, 1);
        assertEq(r.prizeAmount, PRIZE);
        assertEq(r.prizeToken, address(0));
        assertEq(r.entryFee, 0);
        assertEq(r.imageUrl, "https://img.url");
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Open));
        assertTrue(r.endTime > block.timestamp);
        assertTrue(r.createdAt > 0);
    }

    function test_CreateRaffleWithEntryFee() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Paid", "desc", "", 300, PRIZE, address(0), ENTRY_FEE);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(r.entryFee, ENTRY_FEE);
    }

    function test_EnterFreeRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Free", "desc", "", 300, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        assertTrue(raffle.hasUserEntered(1, user1));
        assertEq(raffle.getParticipantCount(1), 1);
    }

    function test_EnterPaidRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Paid", "desc", "", 300, PRIZE, address(0), ENTRY_FEE);

        vm.prank(user1);
        raffle.enterRaffle{value: ENTRY_FEE}(1);

        assertTrue(raffle.hasUserEntered(1, user1));
    }

    function test_CannotEnterTwice() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("R", "d", "", 300, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.prank(user1);
        vm.expectRevert("Already entered");
        raffle.enterRaffle(1);
    }

    function test_ExcessDepositRefunded() public {
        uint256 bal = owner.balance;
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE + 0.5 ether}("Excess", "d", "", 300, PRIZE, address(0), 0);

        assertEq(owner.balance, bal - PRIZE);
    }

    // ============================================================
    // FULL HAPPY PATH
    // ============================================================

    function test_FullHappyPath() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Happy", "desc", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);
        vm.prank(user2);
        raffle.enterRaffle(1);
        vm.prank(user3);
        raffle.enterRaffle(1);

        assertEq(raffle.getParticipantCount(1), 3);

        // Move time past end
        vm.warp(block.timestamp + 101);

        // Commit seed
        string memory secret = "GIWA_SECRET_12345";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Drawing));
        assertTrue(r.revealDeadline > block.timestamp);
        assertEq(r.revealDeadline - block.timestamp, 24 hours);

        // Roll blocks to target
        vm.roll(block.number + 5);

        // Reveal and pick winner
        vm.prank(owner);
        raffle.revealAndPickWinner(1, secret);

        r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Completed));
        assertTrue(r.winner != address(0));
        assertGt(r.finalRandomNumber, 0);
        assertEq(r.committedSeed, secret); // seed stored for verification

        // Winner claims prize
        address winner = r.winner;
        uint256 winnerBalance = winner.balance;
        vm.prank(winner);
        raffle.claimPrize(1);

        uint256 fee = (PRIZE * 250) / 10000;
        assertEq(winner.balance, winnerBalance + PRIZE - fee);
    }

    // ============================================================
    // CANCEL RAFFLE
    // ============================================================

    function test_CancelRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Cancel", "desc", "", 300, PRIZE, address(0), 0);

        uint256 ownerBal = owner.balance;

        vm.prank(owner);
        raffle.cancelRaffle(1);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Cancelled));
        assertEq(r.prizeAmount, 0);

        assertGt(owner.balance, ownerBal);
    }

    // ============================================================
    // ONLY WINNER CAN CLAIM
    // ============================================================

    function test_OnlyWinnerCanClaim() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Claim", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.warp(block.timestamp + 101);
        string memory secret = "SECRET";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        vm.roll(block.number + 5);
        vm.prank(owner);
        raffle.revealAndPickWinner(1, secret);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        address notWinner = r.winner == user1 ? user2 : user1;

        vm.prank(notWinner);
        vm.expectRevert("Not the winner");
        raffle.claimPrize(1);
    }

    // ============================================================
    // WITHDRAW FEES
    // ============================================================

    function test_WithdrawFees() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Fee", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.warp(block.timestamp + 101);
        string memory secret = "SECRET_FEE";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        vm.roll(block.number + 5);
        vm.prank(owner);
        raffle.revealAndPickWinner(1, secret);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);

        vm.prank(r.winner);
        raffle.claimPrize(1);

        uint256 feeBal = raffle.accumulatedFees(owner);
        assertGt(feeBal, 0);

        uint256 ownerBal = owner.balance;
        vm.prank(owner);
        raffle.withdrawFees();

        assertEq(raffle.accumulatedFees(owner), 0);
        assertGt(owner.balance, ownerBal);
    }

    // ============================================================
    // EMERGENCY CANCEL - NEW FEATURE
    // ============================================================

    function test_EmergencyCancel() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Emergency", "desc", "", 100, PRIZE, address(0), 0);

        // Users enter
        vm.prank(user1);
        raffle.enterRaffle(1);
        vm.prank(user2);
        raffle.enterRaffle(1);

        assertEq(raffle.getParticipantCount(1), 2);

        // Raffle ends, owner commits seed
        vm.warp(block.timestamp + 101);
        string memory secret = "EMERGENCY_SECRET";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Drawing));

        // Reveal deadline passes (24h)
        vm.warp(r.revealDeadline + 1);

        uint256 ownerBalBefore = owner.balance;
        vm.prank(owner);
        raffle.emergencyCancel(1);

        r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Cancelled));
        assertEq(r.prizeAmount, 0);
        assertEq(r.totalEntryFees, 0);
        // Owner got prize refund
        assertGt(owner.balance, ownerBalBefore);
    }

    function test_EmergencyCancelBeforeDeadline() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("TooEarly", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.warp(block.timestamp + 101);
        string memory secret = "SECRET";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        // Try emergency cancel BEFORE deadline - should fail
        vm.prank(owner);
        vm.expectRevert("Reveal deadline not yet passed");
        raffle.emergencyCancel(1);
    }

    function test_EmergencyCancelOnlyDrawingState() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("NotDrawing", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(owner);
        vm.expectRevert("Not in drawing state");
        raffle.emergencyCancel(1);
    }

    function test_RevealFailsAfterDeadline() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("LateReveal", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.warp(block.timestamp + 101);
        string memory secret = "LATE_SECRET";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        vm.roll(block.number + 5);

        // Move past reveal deadline
        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        vm.warp(r.revealDeadline + 1);

        // Reveal should fail
        vm.prank(owner);
        vm.expectRevert("Reveal deadline passed. Use emergencyCancel.");
        raffle.revealAndPickWinner(1, secret);
    }

    // ============================================================
    // CANCEL WITH ENTRY FEE REFUNDS
    // ============================================================

    function test_CancelWithEntryFeeRefunds() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("RefundTest", "desc", "", 300, PRIZE, address(0), ENTRY_FEE);

        uint256 u1Bal = user1.balance;
        uint256 u2Bal = user2.balance;

        vm.prank(user1);
        raffle.enterRaffle{value: ENTRY_FEE}(1);
        vm.prank(user2);
        raffle.enterRaffle{value: ENTRY_FEE}(1);

        assertEq(raffle.getParticipantCount(1), 2);

        // Cancel raffle
        uint256 ownerBalBefore = owner.balance;
        vm.prank(owner);
        raffle.cancelRaffle(1);

        // Users should be refunded entry fees
        assertEq(user1.balance, u1Bal - ENTRY_FEE + ENTRY_FEE); // full refund
        assertEq(user2.balance, u2Bal - ENTRY_FEE + ENTRY_FEE); // full refund
        assertGt(owner.balance, ownerBalBefore); // got prize back
    }

    function test_DoubleClaimPrevented() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Double", "d", "", 100, PRIZE, address(0), 0);

        vm.prank(user1);
        raffle.enterRaffle(1);

        vm.warp(block.timestamp + 101);
        string memory secret = "DOUBLE_SECRET";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        vm.roll(block.number + 5);
        vm.prank(owner);
        raffle.revealAndPickWinner(1, secret);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);

        // First claim - OK
        vm.prank(r.winner);
        raffle.claimPrize(1);

        // Second claim - should fail
        vm.prank(r.winner);
        vm.expectRevert("Prize already claimed");
        raffle.claimPrize(1);
    }
}
