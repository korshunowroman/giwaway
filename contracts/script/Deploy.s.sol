// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Script.sol";
import "../src/GiwaRaffle.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerKey);

        GiwaRaffle raffle = new GiwaRaffle();
        console.log("GiwaRaffle deployed at:", address(raffle));

        vm.stopBroadcast();
    }
}
