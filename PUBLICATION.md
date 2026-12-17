# LandedSplit publication receipt

December 17, 2026 — public preparation release.

- App: https://hampaci.github.io/landed-split/
- Executable guided demo: https://hampaci.github.io/landed-split/demo.html
- Source: https://github.com/hampaci/landed-split
- Dated baseline: https://github.com/hampaci/landed-split/tree/prebuild-2026-12-17
- Release code commit: b2b0ade745299469032cdf59475fe8ba0359e5cc
- CI: https://github.com/hampaci/landed-split/actions/runs/50086953932
- Disclosure: https://github.com/hampaci/landed-split/blob/main/PREEXISTING-WORK.md

The app, demo and public evidence JSON returned HTTP 200. In the hosted guided demo, Play all steps executed the actual browser EVM and displayed “Verified: 154 deposited = 144 paid + 10 refunded. Zero remaining liability.” The hosted app also loaded the real public-testnet state without a wallet. A 390px mobile view of the local guided demo was visually checked and its temporary viewport reset.

Eight automated test groups passed locally. The release’s clean Ubuntu/Node 22 job successfully installed, compiled and ran the tests. The deployment also completed SUCCESS, and the final deployed app.js was checked for the release’s updated controls. HTTPS is enforced by Pages.

The publication uses an explicit file allowlist. Private test keys, .local/, node_modules and unrelated research files were excluded; staged files were checked for the actual disposable test-key values without printing them. All 46 baseline file hashes were verified against committed canonical-LF Git blobs.

The wallet interface now supports creation, shipment selection, one-to-eight buyer edits, exact allowance signing and verified quote-text import/export. Controlled EIP-1193 tests cover actual EVM signing flows; external browser-extension UX is not claimed as tested. General historical indexing, independent review and customer discovery remain documented limits. No people were contacted and no adoption or savings were fabricated.

The buildathon runs February 8–28, 2027 and requires more than trivial development during the event for an existing project. This release explicitly predates it; the tagged baseline and disclosure must accompany any later entry. Publication does not register or submit a project or accept a new event/grant agreement.

$0 upfront, $0 real cash spent/committed/exposed, $0 measured earnings. Estimated net earnings next 30 days: $0 because the event is later; subsequent awards remain uncertain with $0 planning allowance. Main downside unpaid work/non-selection. The earlier public-testnet run consumed 0.000068137446228 free test ETH including 0.00000066097984 for the expected mined rejection; no additional public transactions were required for publication. No reward address needed.

Sourcify verification completed with exact creation and runtime matches: https://repo.sourcify.dev/421614/0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47 . The original compiler input is archived; `node verify-source.mjs` independently reproduced all deployment bytes and constructor arguments. Sourcify reported its shared Arbiscan daily submission quota, so no Arbiscan verification badge is claimed. This source proof and receipt were added after the frozen code baseline without changing the deployed app.

## December 17 history recovery update

Added bounded, read-only recovery from the validated deployment receipt. Public RPC recovery returned two quote versions and 15 successful contract transactions. Browser UI recovery restored +12/+8/+4 differences after loading chain state; the downloaded receipt was checked for both quote versions, previous shares, zero liability and complete snapshot coverage. New tests validate wrong deployment receipt rejection, shipment filtering, removed buyers, account-wide claims and continuation. No new on-chain writes, real spending or contacts. This is also December pre-existing work; the original dated tag is preserved.

History update release: e208c9e6a89a05ba04079deca9cd9340f7c8f37f, tagged [prebuild-2026-12-17-history](https://github.com/hampaci/landed-split/tree/prebuild-2026-12-17-history). All nine tests and Pages deployment passed on clean Ubuntu/Node 22: https://github.com/hampaci/landed-split/actions/runs/50092737908 . The deployed app recovered complete successful-event coverage for snapshot blocks338471739–338480131; the deployed guided demo again displayed154=144+10 and zero liability. Recorded test-run/session rows retain source labels and are not misreported as discovered reverted logs. No additional public-chain transaction or spending.

## December17 wallet connection regression fix

Reproduced a missing-extension failure that cleared an existing read-only session and mixed local controls with the public snapshot. Fixed session preservation and duplicate-request blocking; controlled missing-extension and permission-rejection UI cases pass, for10 total local test groups. Actual MetaMask extension signing remains pending: it was located in a dedicated Opera window but is locked and must be unlocked manually. No extension signature, public-chain transaction, spending or event submission was made in this step.

Wallet connection fix commit3ddcb3215db92027942bf24ac494087b72e4d463 passed all ten tests and Pages deployment on clean Ubuntu/Node22: https://github.com/hampaci/landed-split/actions/runs/50095889254 . Verified through the connected GitHub API. Actual extension signing is still pending; the last observed MetaMask screen required manual unlocking. Browser-control startup subsequently failed, so this release does not claim a completed external-extension test. No additional public-chain transaction, payment or submission occurred.
