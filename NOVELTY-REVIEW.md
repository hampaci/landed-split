# Online Arbitrum buildathon: requirements and idea review

Reviewed 17 December 2026. This is the pre-build decision record; the later implementation is documented in [LandedSplit](README.md). Historical “no code” statements below describe the research stage. User scope: online São Paulo Buildathon only; $0 upfront; non-security; check criteria, prior work and usefulness before coding. No contacts, applications, legal acceptance, app code, installations or on-chain writes made.

## Recommendation

Explore **LandedSplit**, narrowed to **quote-change consent and capped shared freight payments for small merchant groups**. Do not present ordinary group buying, escrow, landed-cost calculation or proportional splitting as inventions. Existing products already implement those. The differentiated workflow to validate is a versioned, multi-buyer cost-allocation agreement that controls an actual stablecoin release; a changed membership, allocation, carrier payee or quote invalidates the old approvals.

This is a product hypothesis with bounded evidence of differentiation, not a globally unique invention or proven product-market fit. No build yet. Follow-up source inspection below supports the distinction from the closest two Arbitrum entries. Recheck the live São Paulo gallery before implementation because this event is still in registration and future entrants are unknown.

## Judging and entry

[Current HackQuest listing](https://www.hackquest.io/hackathons/Arbitrum-Open-House-Sao-Paulo-Online-Buildathon) lists smart-contract quality, product-market fit, innovation/creativity and real problem solving. Extra consideration for USDG integration. It publishes no numeric weights; do not invent a score or winning probability. At least one of each three-place category is reserved for Arbitrum and one for Robinhood Chain.

[Official terms](https://openhouse.arbitrum.io/sao_paulo_version_open_house_buildathon_terms_and_conditions.pdf) additionally name impact, presentation and novelty. Deployment on Arbitrum Sepolia qualifies. Online period February 8–28, 2027; deadline February 28 23:59 BRT = March 1 02:59 UTC. New work or substantial changes during the buildathon required. Research and preparation now do not replace that requirement.

Promising Products gross awards are $7,000/$5,000/$3,000 USDG. All winners sign a grant agreement, with possible compliance/AML verification. The PDF exempts Promising Products from the specific extra 50/50 exclusivity/mainnet/KPI/investment conditions applied to other categories; the listing uses broader milestone wording. The actual grant agreement remains important and is not accepted here. USDG payout on Arbitrum One; later gas/fees unverified. No Founder House travel assumed or booked.

**Estimated earnings next 30 days: $0**, since the event and awards are later; no defensible subsequent monthly capture estimate, so planning allowance remains $0. **Budget: $0 upfront. Fund-loss exposure: $0 committed.** Proposed faucet-only prototype, local tools and free static hosting; main downside unpaid time. Production would introduce contract, stablecoin, gas and commercial-dispute risks and is not authorized. This candidate is outside the measured-net earnings leaderboard.

## Gallery scope and evidence

Used the public page's `HackathonProjects` GraphQL query, normal 12-record pages, public campaign filter. Retrieved each gallery until its returned total was reached:

- São Paulo: **1** public card (LinkWorld, mobile connectivity).
- NYC: **117**.
- London: **269**.
- Singapore: **434**.
- Total **821 distinct public project IDs**.

These are current retrievable cards, not the organizer's historical submission totals. Deleted, private, unpublished, missing or future entries are outside coverage. Screened names/introductions for relevant categories; read full public descriptions of the closest matches. Did not audit all source repositories. Follow-up direct raw-source reads successfully retrieved Demand and Setlo READMEs and their main settlement contracts; local copies are in the snapshot directory. GitHub's unauthenticated repository API reached its rate limit; no credentials were requested or used.

The reviewed public-gallery snapshots remain in the research workspace; the public project links below identify the competitors compared. Private, unpublished and future entrants are outside coverage.

## Competitor comparison

| Existing project | Publicly documented functionality | Consequence for our scope |
|---|---|---|
| [Demand](https://www.hackquest.io/projects/Demand) | Groups commit USDG, prove demand, select supplier, confirm fulfillment and settle. | Reject generic demand-first/group purchasing marketplace. |
| [Setlo](https://www.hackquest.io/projects/Setlo) | One client funds a multi-supplier event package; current-terms approval, supplier acceptance, revisions, hold fees, expiry refunds. | Terms revisions/escrow approval are prior art. Proposed difference needs multiple independent buyers sharing one freight bill, with different caps and an explained reallocation when a member leaves. |
| [Eliezer Suite](https://www.hackquest.io/projects/Eliezer-Suite) | Freight operations, confidential escrow, bills of lading, compliance and delivery disputes. | Reject generic freight dashboard or shipment escrow. Don't recreate compliance/oracle machinery. |
| [Convoy / Pool-S-Crow](https://lablab.ai/submissions/y0opj9v4tubuypy3ipm1n38f) | Small businesses pool USDC to reach wholesale MOQ. | Pooling purchase power is not new. Its savings/business projections were not adopted as measured evidence. |
| [RoMEF](https://taikai.network/ethrome/hackathons/2025/projects/cmgxdptlr024r8697a4yvsx3l/idea) | Collective purchases, tier discounts and on-chain refunds. | Reject automatic group-discount/rebate idea. |
| [WeMadeIt](https://github.com/PhiBao/wemadeit) | Conditional group pot: enough people/payments by deadline, otherwise refunds. | Reject threshold-funded shared pot. |
| [GatherBuy AI](https://devpost.com/software/gatherbuy-ai) | Supplier comparison, landed costs, exact shared-cost calculation, participant payments using PayPal sandbox. | Reject plain landed-cost/FairShare calculator. Do not claim rounding or comparison as unique. |
| [SokoGlobal Trend Pools](https://www.sokoglobal.shop/help) | Boutiques share freight, pool pledges, escrow and deadline refunds; platform handles disputes. | Reject ordinary pooled boutique ordering. Need observable consent-to-revised-allocation and executable buyer caps to distinguish. |

**Novelty conclusion:** the category is established. No exact match to the narrowed combined workflow was identified in the checked public descriptions and searches. That supports a narrowly differentiated prototype, not an assertion that the idea is wholly unprecedented. If source-level follow-up shows equivalent behavior, discard it before coding.

### Source-level follow-up completed

- [SetloPackages.sol](https://github.com/CryptoZephyr/setlo/blob/main/contracts/src/SetloPackages.sol): `Package` has one `client`; `fund` requires that client; `FundingInstruction` and `approvedConfig` bind that client's approval. Supplier slots bind revision and terms. Thus current terms/revision invalidation is already implemented there, but the examined contract does not have separate buyer funding balances and spending caps across a buyer group. We must not claim revision binding itself is new.
- [DemandMarket.sol](https://github.com/0xBaqi/Demand/blob/main/contracts/DemandMarket.sol): per-address contributions exist, while `acceptSupplier` and `settle` are controlled by the demand creator. The examined contract does not include a buyer-by-buyer quote-version approval/cap matrix or freight allocation model. Do not describe it as lacking group funding; it has it.
- These are functional-scope comparisons, not security reviews, vulnerability findings or permission to probe deployed contracts.

## Real problem and target

Target: three to eight small merchants who already know each other and consolidate one shipment through a forwarder; the organizer currently manages shares and revised quotes in spreadsheets/chat.

[DHL Brazil's explanation](https://www.dhl.com/discover/en-br/ship-with-dhl/what-is-freight) describes actual/volumetric weight, surcharges and shipment-specific pricing. This establishes variable cost inputs, not customer willingness to pay for this proposed app. No interviews or commercial demand were measured.

The app answers a concrete question **before booking/paying the forwarder**: after quote or membership changes, what does each person now owe, and did every person approve that exact allocation? It does not automatically decide whether a carrier's price or measurements are truthful. Goods purchases, customs decisions, post-shipment disputes and freight insurance stay outside the prototype.

## Proposed user flow

1. Organizer enters a freight quote, recipient, expiry and allocation basis. Buyers see their line, shared costs and total; each sets a maximum contribution.
2. Buyers fund with test USDG. App shows deposited, allocated and refundable amounts independently.
3. A revised quote or membership change produces a before/after per-person comparison and a new agreement version. Previous approvals cannot authorize it.
4. Every retained buyer must approve that version, and every allocation must fit their current cap and funded amount. No majority can spend a dissenter's deposit.
5. The forwarder receives the exact approved total only when all checks pass. Excess is credited to its original funders. If the deadline passes without agreement, unspent deposits become individually refundable.
6. Export the agreed allocation, version, payment/refund transactions and arithmetic as a receipt.

Arbitrum supplies the shared settlement state among independent wallets. A spreadsheet can calculate the split; it does not itself restrict which version can spend each person's prefunded tokens. The app does not claim blockchain is required merely to do division.

## Paper demo and tests to prove usefulness

Three buyers initially owe 60/40/20 test USDG. Their funded caps are 80/50/23. The new quote is 144, allocated 72/48/24. Buyer C is one unit over their cap: **release must remain blocked**, even if the group holds enough other people's deposits. If C explicitly raises/funds the cap to 24, and everyone approves the new version, release 144; refund A=8, B=2, C=0. Deposits 154 = payout 144 + refunds 10. This is illustrative arithmetic, not a measured chain result.

Other required cases: lower total, changed recipient with same total, removed buyer, allocation basis change, stale approval, duplicate refund, deadline equality, cancellation before settlement, and 6/18-decimal token fixtures. Invariants: no cross-buyer subsidy without consent; no over-cap release; no stale-version release; exact token conservation; bounded participant count/gas. These are ordinary correctness tests for our own app, not vulnerability hunting.

## $0 plan and remaining work

- Prefer a small Solidity contract and local test suite; no Stylus, AI service, oracle or relayer added just for appearance.
- [Paxos' issuer documentation](https://docs.paxos.com/guides/stablecoin/usdg/testnet) confirms official Arbitrum Sepolia test USDG at `0xFFC95faa3d63Cde504a05B567C600B78C0b41892`. [Paxos faucet](https://faucet.paxos.com/) advertises no fees, permissionless access and one request per wallet/day. This verifies a published free asset route, not a received balance. Native gas faucets are linked by the organizer. No faucet claim or wallet created yet. If temporarily unavailable, use labeled local mocks and keep live testing pending; never buy gas or mislabel mock tokens as official USDG.
- Use existing local tools and free static hosting. Wallet users sign directly; do not advertise production gas sponsorship without a funded route.
- No real merchants or sensitive shipping documents uploaded. Synthetic quotes and aliases for the demo.
- Before actual deployment: recheck current entrants and claim free faucet assets to a test-only address. Source-level comparison with Setlo and Demand is complete as scoped above. No user reward address needed during research.

This report selects a concrete hypothesis and testable differentiation. It does not imply approval to accept platform terms, contact businesses, commit funds, or deploy to mainnet.
