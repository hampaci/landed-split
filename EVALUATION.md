# LandedSplit: evaluation guide

Status: December 17, 2026 local prototype; ten passing test groups. Public Arbitrum Sepolia deployment and 23 receipts verified, including a mined expected rejection. Executable app/guided demo published; no recorded video, adoption or hackathon submission claimed. Preparation for a future event; pre-existing code must be disclosed.

Judging references: [HackQuest online event listing](https://www.hackquest.io/hackathons/Arbitrum-Open-House-Sao-Paulo-Online-Buildathon), [official event site](https://openhouse.arbitrum.io/), [official rules](https://openhouse.arbitrum.io/sao_paulo_version_open_house_buildathon_terms_and_conditions.pdf). The reviewed listing names smart-contract quality, product-market fit, innovation/creativity and real problem solving, with extra consideration for USDG integration; rules also address impact, presentation and novelty. No numeric weights or probability of winning were published in the reviewed material.

| Criterion | Implemented evidence | Remaining gap |
|---|---|---|
| Smart-contract quality | Separate buyer balances/caps, exact-version approvals, bounded membership, deadline, veto/expiry and pull refunds. Five EVM test groups plus actual interface/backend integration. | Independent review and external extension-specific UX QA. Controlled EIP-1193 signing-flow tests pass. Public execution is recorded. No production-safety claim. |
| Real problem solving | Demonstrates an organizer changing a shared freight quote without silently reusing earlier permissions. A buyer's own cap blocks release despite group surplus. | Real merchant feedback and workflow evidence; synthetic demonstration only. |
| Innovation / novelty | Bounded comparison with examined Setlo/Demand settlement contracts and 821 public gallery cards. Narrowed multi-buyer cap/version workflow. | Established category; no proof of global uniqueness, and future entrants may overlap. Recheck before the event. |
| Product-market fit / impact | A defined three-to-eight merchant group, explicit pre-booking boundary and reproducible accounting. | No interviews, measured demand, verified savings, retention or revenue. |
| Presentation | Interactive local interface, version differences, explicit blockers, receipt export, wallet-free public-state viewer and [scripted walkthrough](DEMO.md). | Optional recorded video, external-extension UX and a production historical indexer with reorg/finality handling. Bounded RPC history recovery and explicit coverage exports are implemented. The hosted executable demo, shipment creation/selection and generic membership forms are implemented. |
| USDG / chain use | Actual deployed contract uses official Paxos Arbitrum Sepolia test USDG; 23 receipts and final balances independently read via official RPC. Local token clearly labeled. | Controlled EIP-1193 signing integration passes; manual extension-specific QA and production readiness are outside this release. |

## Reproduce the central result

Run `npm ci`, `npm run build`, then `npm test`. The main EVM test and interface test execute the 120 → 144 quote revision and verify that 154 deposited becomes 144 paid plus refunds of 8 and 2. [Contract evidence](evidence/local-settlement.json) and [interface evidence](evidence/ui-settlement.json) are local-only. [Public-run journal](evidence/arbitrum-demo.json) and [independent RPC verification](evidence/public-verification.json) separately record actual Arbitrum Sepolia settlement, one mined cap rejection and final zero escrow liability. All 23 receipts cost 0.000068137446228 faucet test ETH, including 0.00000066097984 for the rejection; no dollars spent.

Other contract cases cover removal/refund and changed payee, cancellation permissions, deadline equality, stale/duplicate actions, cap reduction, approval revocation and exact conservation across five shipments with eighteen-decimal fractions. Simulated rejected calls are distinguished from the one mined public-testnet rejection. Local settlement used 137,007 gas in the recorded six-decimal main scenario; this is not a public Arbitrum fee quote.

## Entry and financial boundaries

The event runs February 8–28, 2027 and requires new work or substantial event-period changes. This prototype was built in December 2026. Keep an explicit baseline and accurately describe later work; do not submit it as newly created during the event. Registration, current category eligibility, final rules, live competitor review and any grant/payment agreement must be rechecked before submission.

$0 real spent/committed/exposed, $0 measured earnings, $0 estimated next-30-day net earnings and $0 planning allowance for uncertain subsequent awards. Budget remains $0 upfront. Main current downside: unpaid effort/non-selection. Future production use could lose customer deposits through code/token/commercial failures and is outside this prototype's authorization. No reward address is needed for preparation.

Publication: [app](https://hampaci.github.io/landed-split/), [executable demo](https://hampaci.github.io/landed-split/demo.html), [source](https://github.com/hampaci/landed-split). [Pre-existing work disclosure](PREEXISTING-WORK.md) preserves the December baseline. Customer discovery remains unperformed; no testimonials, usage or savings are fabricated.

Deployed source is [exact-match verified on Sourcify](https://repo.sourcify.dev/421614/0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47), with both creation/runtime matches in [the result](evidence/source-verification.json). The archived standard compiler input and `node verify-source.mjs` independently reproduce the deployment transaction, including constructor data. Source verification is not an audit or product-market-fit evidence.

History recovery was checked against the public deployment and through the browser UI. It restored the 60/40/20 previous shares, the 72/48/24 current shares, and an export with two quote versions and complete snapshot-range metadata. Automated tests cover deployment-receipt validation, shipment filtering, removed buyers, account-wide claims, continuation and refreshing the snapshot. See [the read-only result](evidence/history-recovery.json).

Wallet connection recovery now has a UI regression case for missing extension and rejected permission, preserving the previous read-only session and preventing duplicate prompts. [Actual extension run status](WALLET-EXTENSION-QA.md) remains explicitly pending; no simulated provider result is called a MetaMask/Rabby/Opera-wallet signing test.
