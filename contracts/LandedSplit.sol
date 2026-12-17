// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @notice Testnet prototype. Approves pre-booking freight payments, not delivery or invoice truth.
contract LandedSplit is ReentrancyGuard {
    using SafeERC20 for IERC20;
    enum Status { Missing, Open, Settled, Cancelled }
    struct Shipment { address organizer; address payee; uint64 deadline; uint64 version; Status status; bytes32 termsHash; uint256 total; address[] buyers; }
    struct Position { uint256 deposited; uint256 cap; uint256 share; uint64 approvedVersion; bool active; }
    IERC20 public immutable token;
    uint256 public count;
    uint256 public totalLiability;
    mapping(uint256 => Shipment) private shipments;
    mapping(uint256 => mapping(address => Position)) public positions;
    mapping(address => uint256) public claimable;
    event QuoteChanged(uint256 indexed id, uint64 version, address payee, bytes32 termsHash, uint256 total);
    event Funded(uint256 indexed id, address indexed buyer, uint256 amount, uint256 cap);
    event Approved(uint256 indexed id, address indexed buyer, uint64 version);
    event Settled(uint256 indexed id, uint64 version, uint256 amount);
    event Cancelled(uint256 indexed id);
    event Claimed(address indexed buyer, uint256 amount);
    constructor(IERC20 token_) { require(address(token_).code.length > 0, "Token required"); token = token_; }
    function create(address payee, uint64 deadline, bytes32 termsHash, address[] calldata buyers, uint256[] calldata shares) external returns (uint256 id) {
        require(deadline > block.timestamp && deadline <= block.timestamp + 30 days, "Deadline");
        id = ++count;
        Shipment storage s = shipments[id]; s.organizer = msg.sender; s.deadline = deadline; s.status = Status.Open;
        _quote(id, s, payee, termsHash, buyers, shares);
    }
    function revise(uint256 id, uint64 expectedVersion, address payee, bytes32 termsHash, address[] calldata buyers, uint256[] calldata shares) external nonReentrant {
        Shipment storage s = _open(id); require(msg.sender == s.organizer, "Organizer only"); require(s.version == expectedVersion, "Quote changed");
        _quote(id, s, payee, termsHash, buyers, shares);
    }
    function fund(uint256 id, uint256 amount, uint256 cap) external nonReentrant {
        _open(id); Position storage p = positions[id][msg.sender]; require(p.active, "Buyer only");
        p.cap = cap; p.approvedVersion = 0;
        if (amount > 0) { uint256 before_ = token.balanceOf(address(this)); token.safeTransferFrom(msg.sender, address(this), amount); require(token.balanceOf(address(this)) == before_ + amount, "Exact token only"); p.deposited += amount; totalLiability += amount; }
        emit Funded(id, msg.sender, amount, cap);
    }
    function approveQuote(uint256 id, uint64 version) external {
        Shipment storage s = _open(id); require(s.version == version, "Quote changed");
        Position storage p = positions[id][msg.sender]; require(p.active, "Buyer only"); require(p.share <= p.cap, "Above buyer cap"); require(p.deposited >= p.share, "Buyer underfunded");
        p.approvedVersion = version; emit Approved(id, msg.sender, version);
    }
    function revoke(uint256 id) external { _open(id); require(positions[id][msg.sender].active, "Buyer only"); positions[id][msg.sender].approvedVersion = 0; }
    function settle(uint256 id, uint64 version) external nonReentrant {
        Shipment storage s = _open(id); require(s.version == version, "Quote changed");
        for (uint256 i; i < s.buyers.length; ++i) { Position storage p = positions[id][s.buyers[i]]; require(p.approvedVersion == version, "Approval missing"); require(p.share <= p.cap && p.share <= p.deposited, "Buyer limit"); }
        s.status = Status.Settled;
        for (uint256 i; i < s.buyers.length; ++i) { address b = s.buyers[i]; Position storage p = positions[id][b]; claimable[b] += p.deposited - p.share; p.deposited = 0; }
        totalLiability -= s.total; token.safeTransfer(s.payee, s.total); emit Settled(id, version, s.total);
    }
    /// @notice An active buyer can veto the pre-booking deal and recover everyone's unspent deposits.
    function cancel(uint256 id) external nonReentrant { Shipment storage s = _open(id); require(msg.sender == s.organizer || positions[id][msg.sender].active, "Participant only"); _cancel(id, s); }
    function expire(uint256 id) external nonReentrant { Shipment storage s = shipments[id]; require(s.status == Status.Open && block.timestamp >= s.deadline, "Not expired"); _cancel(id, s); }
    function claim() external nonReentrant { uint256 a = claimable[msg.sender]; require(a > 0, "No refund"); claimable[msg.sender] = 0; totalLiability -= a; token.safeTransfer(msg.sender, a); emit Claimed(msg.sender, a); }
    function shipment(uint256 id) external view returns (Shipment memory) { return shipments[id]; }
    function _open(uint256 id) private view returns (Shipment storage s) { s = shipments[id]; require(s.status == Status.Open, "Not open"); require(block.timestamp < s.deadline, "Expired"); }
    function _cancel(uint256 id, Shipment storage s) private { s.status = Status.Cancelled; for (uint256 i; i < s.buyers.length; ++i) { address b = s.buyers[i]; claimable[b] += positions[id][b].deposited; positions[id][b].deposited = 0; } emit Cancelled(id); }
    function _quote(uint256 id, Shipment storage s, address payee, bytes32 termsHash, address[] calldata buyers, uint256[] calldata shares) private {
        require(payee != address(0) && payee != address(this), "Payee"); require(termsHash != bytes32(0), "Terms required"); require(buyers.length > 0 && buyers.length <= 8 && buyers.length == shares.length, "Buyer count");
        uint256 total;
        for (uint256 i; i < buyers.length; ++i) { require(buyers[i] != address(0) && buyers[i] != address(this) && shares[i] > 0, "Buyer/share"); for (uint256 j; j < i; ++j) require(buyers[i] != buyers[j], "Duplicate buyer"); total += shares[i]; }
        for (uint256 i; i < s.buyers.length; ++i) positions[id][s.buyers[i]].active = false;
        for (uint256 i; i < buyers.length; ++i) { Position storage p = positions[id][buyers[i]]; p.active = true; p.share = shares[i]; p.approvedVersion = 0; }
        for (uint256 i; i < s.buyers.length; ++i) { address b = s.buyers[i]; Position storage p = positions[id][b]; if (!p.active) { claimable[b] += p.deposited; p.deposited = 0; p.approvedVersion = 0; } }
        s.buyers = buyers; s.payee = payee; s.termsHash = termsHash; s.total = total; ++s.version;
        emit QuoteChanged(id, s.version, payee, termsHash, total);
    }
}
