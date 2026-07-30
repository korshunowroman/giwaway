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

    function test_CreateETHRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Test", "desc", 300, PRIZE, address(0), 0);
        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(r.id, 1);
        assertEq(r.prizeAmount, PRIZE);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Open));
    }

    function test_EnterFreeRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Free", "desc", 300, PRIZE, address(0), 0);
        vm.prank(user1);
        raffle.enterRaffle(1);
        assertTrue(raffle.hasUserEntered(1, user1));
        assertEq(raffle.getParticipantCount(1), 1);
    }

    function test_CannotEnterTwice() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("R", "d", 300, PRIZE, address(0), 0);
        vm.prank(user1);
        raffle.enterRaffle(1);
        vm.prank(user1);
        vm.expectRevert("Already entered");
        raffle.enterRaffle(1);
    }

    function test_FullHappyPath() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Happy", "desc", 100, PRIZE, address(0), 0);
        vm.prank(user1);
        raffle.enterRaffle(1);
        vm.prank(user2);
        raffle.enterRaffle(1);
        vm.prank(user3);
        raffle.enterRaffle(1);
        assertEq(raffle.getParticipantCount(1), 3);

        vm.warp(block.timestamp + 101);
        string memory secret = "GIWA_SECRET_12345";
        bytes32 hash = keccak256(abi.encodePacked(secret));
        vm.prank(owner);
        raffle.commitSeed(1, hash);

        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Drawing));

        vm.roll(block.number + 5);
        vm.prank(owner);
        raffle.revealAndPickWinner(1, secret);

        r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Completed));
        assertTrue(r.winner != address(0));

        address winner = r.winner;
        uint256 balBefore = winner.balance;
        vm.prank(winner);
        raffle.claimPrize(1);
        uint256 fee = (PRIZE * 250) / 10000;
        assertEq(winner.balance, balBefore + PRIZE - fee);
    }

    function test_CancelRaffle() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Cancel", "desc", 300, PRIZE, address(0), 0);
        vm.prank(owner);
        raffle.cancelRaffle(1);
        GiwaRaffle.Raffle memory r = raffle.getRaffle(1);
        assertEq(uint256(r.state), uint256(GiwaRaffle.RaffleState.Cancelled));
        assertEq(r.prizeAmount, 0);
    }

    function test_ExcessDepositRefunded() public {
        uint256 bal = owner.balance;
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE + 0.5 ether}("Excess", "d", 300, PRIZE, address(0), 0);
        assertEq(owner.balance, bal - PRIZE);
    }

    function test_OnlyWinnerCanClaim() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Claim", "d", 100, PRIZE, address(0), 0);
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

    function test_WithdrawFees() public {
        vm.prank(owner);
        raffle.createRaffle{value: PRIZE}("Fee", "d", 100, PRIZE, address(0), 0);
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
        vm.prank(owner);
        raffle.withdrawFees();
        assertEq(raffle.accumulatedFees(owner), 0);
    }
}
