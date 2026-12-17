// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
/// @notice Local fixture only. Not Paxos USDG.
contract TestUSDG is ERC20 {
    uint8 private immutable precision;
    constructor(uint8 d) ERC20("LandedSplit Local Test Token", "TEST") { precision = d; }
    function decimals() public view override returns (uint8) { return precision; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}
