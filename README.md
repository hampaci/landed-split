# LandedSplit

A working **pre-booking shared-freight payment prototype**. Independent buyers deposit separately, set spending caps and approve a particular quote version. A changed allocation, payee, reference or membership clears previous approvals. The forwarder can be paid only after every current buyer approves their funded, within-cap share.

Built December 17, 2026. Local EVM implementation and ten test groups complete. Deployed and tested on public Arbitrum Sepolia with official test USDG: 23 recorded transactions including one expected rejection. Published app and executable guided demo use a genuine in-browser EVM with no server or wallet required. Wallet signing flows pass controlled EIP-1193 integration tests; external wallet-extension UX remains unverified. No hackathon submission has been made.

[Live app](https://hampaci.github.io/landed-split/) · [Executable guided demo](https://hampaci.github.io/landed-split/demo.html) · [Public source](https://github.com/hampaci/landed-split) · [Pre-existing work disclosure](PREEXISTING-WORK.md)

The hosted app initializes an isolated Ganache EVM in the visitor’s browser. Refresh resets that chain. It does not expose the development server or copy any private wallet keys. The guided demo executes and checks the real contract, rather than replaying a success animation. Its separate evidence panel links the completed public-testnet transactions.

## Run locally

Requires Node.js 22 or 24 and npm. From this directory:

```powershell
npm ci
npm run build
npm test
npm start
```

Open <http://127.0.0.1:4317/>. The server runs an actual in-memory Ganache EVM and signs only with freshly generated demo accounts. Restart the server to reset the demonstration. All people, quotes and tokens are synthetic. No wallet or funds are needed for local mode. Ganache's native uWS module can fall back to its JavaScript implementation on Node 24/Windows; tests passed with that fallback.

[Five-minute walkthrough](DEMO.md) · [Judge-facing evidence and limits](EVALUATION.md) · [Prior-art research](NOVELTY-REVIEW.md)

## Demonstrated result

Initial quote: 60 / 40 / 20. Deposits and caps: 80 / 50 / 23. All buyers approve version 1. Organizer revises to 72 / 48 / 24. Old approvals clear and Carla's 24 is blocked by her cap of 23, even though other buyers have surplus deposits. Carla explicitly adds 1 and raises her cap; all buyers approve version 2. The contract pays 144 and credits refunds of 8 / 2 / 0.

**154 deposited = 144 paid + 10 refunded**, with zero remaining liability after claims. This result was measured separately on the local EVM and public Arbitrum Sepolia. The ten passing test groups cover the main scenario, changed membership/payee, removed-buyer refund, expiry equality, cancellation, duplicate/stale actions, cap reduction/revocation, six/eighteen decimal tokens, conservation across multiple shipments and the interface driving the real local backend.

Evidence: [contract run](evidence/local-settlement.json), [interface run](evidence/ui-settlement.json). These files contain local hashes, which are not public explorer links. Most local rejected controls use EVM simulations and do not incur transaction fees. The public test run also includes one deliberately mined over-cap rejection, with its faucet-gas fee recorded.

## Public Arbitrum Sepolia result

Only Arbitrum Sepolia, chain ID **421614**, is supported by the deployment script. [Official RPC documentation](https://docs.arbitrum.io/chain-info). The public deployment uses [Paxos' official test USDG](https://docs.paxos.com/guides/stablecoin/usdg/testnet), `0xFFC95faa3d63Cde504a05B567C600B78C0b41892`; `TestUSDG.sol` is a separate local fixture, never advertised as that token.

```powershell
node verify-testnet.mjs  # Public RPC verification; no private keys needed
node testnet.mjs status # Current disposable-test-account balances
```

The deployer is `0xd2457152E86C54B27c9052374BbDc1378332C7Df`. The script stores disposable test keys under ignored `.local/`; never publish, print or fund those keys with real assets. It saves the deployment receipt before creating shipment #1 so a partial failure is visible. If `setupPending` is true, inspect that deployment and finish its setup rather than redeploying blindly. No script bridges, purchases or uses mainnet assets.

[Latest RPC balance observation](evidence/testnet-status.json) records which free test assets have actually arrived. HackQuest supplied 0.00151 free test ETH; a portion funded the three buyers. The run completed without buying assets. Use the [issuer faucet](https://faucet.paxos.com/) for test USDG and respect its one-request-per-wallet/day limit. Do not buy tokens to proceed.

The interface can select a compatible contract and shipment number through a wallet extension, and create a new shipment with one to eight buyer address/share lines. It checks Arbitrum Sepolia and the connected account before sending. Token approvals cover the additional deposit amount. The wallet-free public read path was exercised in the browser against this deployment. **Signing through an external wallet extension has not yet been manually exercised**. Controlled EIP-1193 wallet integration tests cover creation, exact token allowances, membership edits, the settlement/refund flow, and account/network changes; the recorded public transactions were sent by the test scripts with disposable generated keys. It accepts a supplied contract/token, so verify both addresses. Mainnet use is outside this prototype's scope.

The deployed contract is [0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47](https://sepolia.arbiscan.io/address/0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47). [Settlement receipt](https://sepolia.arbiscan.io/tx/0xd0866e709b5f2721b2fbaab9890ea5bdeaf0ebd7f956b469c0f45d6f913c7715) · [mined cap rejection](https://sepolia.arbiscan.io/tx/0x09da6b4ad132eb57eb154ae7b9c10f65163e43be4011413b52d22277a6fd5db9).

[Complete public-run journal](evidence/arbitrum-demo.json), [deployment](evidence/arbitrum-deployment.json), [independent read-only RPC check](evidence/public-verification.json). Twenty-one demo transactions plus deployment/setup = 23, including one expected reverted transaction. All recorded fees: **0.000068137446228 test ETH**, including **0.00000066097984 test ETH** for the rejection. These are consumed faucet assets, not dollars or production fee estimates. Final official test-USDG balances: Ana 28, Bruno 52, Carla 76, forwarder 144; escrow balance and liability both zero.

To inspect without a wallet, expand **Use an Arbitrum Sepolia deployment** and click **View testnet without a wallet**. The supplied address is the tested contract. This queries current public state and loads the recorded run's receipts, with explorer links. Refresh the page to return to the initial local demo.

`testnet.mjs deploy` and `testnet-demo.mjs` are one-time setup/run tools already used for this deployment. They deliberately refuse a blind rerun when their journal exists. Inspect existing state rather than deleting the safety record and replaying it.

## Verified deployed source

[Sourcify reports an exact match](https://repo.sourcify.dev/421614/0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47) for both creation and runtime bytecode. [Verification result](evidence/source-verification.json). This confirms source/bytecode correspondence, not an independent audit or production readiness. Arbiscan verification propagation hit Sourcify's shared daily submission quota; no Arbiscan verified badge is claimed.

The [archived deployment compiler input](evidence/deployment-standard-input.json) preserves exact original source bytes and settings, including line endings that Git may normalize in ordinary source files. After `npm ci`, run `node verify-source.mjs` to compile that archive and compare the complete creation bytecode plus constructor arguments to the original public deployment transaction. This is read-only and requires no keys or gas. `node verify-source.mjs submit` explicitly submits the public source to Sourcify; verification is already complete, so a new submission is unnecessary.

## Contract and product limits

- One immutable ERC-20 per contract; one to eight buyers per shipment, positive integer-unit shares, deadline within 30 days. Quotes supply their own allocation; the app does not calculate freight pricing or validate carrier invoices.
- Any active buyer or the organizer can cancel an open, unexpired agreement before settlement. After expiry anyone can trigger refund credits. Buyers pull their own refunds. This veto is intentional for pre-booking consent; the product does not manage a booking already committed to a carrier.
- There is no post-payment chargeback, proof of delivery, carrier authentication, customs advice, dispute resolution, gas sponsorship or production audit. Rebasing, fee-on-transfer and arbitrary nonstandard tokens are unsupported.
- The teaching demo has three named buyers. The testnet wallet interface supports one-to-eight buyer creation, shipment selection and generic membership revision through address/share lines. Each participant still needs their own testnet wallet and free gas for public writes.
- Local quote text is included in receipt exports to reproduce the hash. Public wallet mode retains quote text authored in that browser session, or imported from a receipt whose text matches the current on-chain hash; a missing preimage is exported as `null`. The wallet-free view also loads the completed run’s bundled synthetic quote text. Keep the original quote/receipt independently. Neither a hash nor a signature proves the truth of a freight bill.
- The **Recover history after reloading** control reads successful contract events from the validated deployment transaction, reconstructs versioned allocations/payees and restores before/after differences and removed buyers. Receipts include the exact scanned block range, snapshot head and completeness flag. Batches cover up to 200,000 blocks per click; click again to continue long ranges or refresh to a newer head. Refund claims are account-wide, and reverted transactions cannot be discovered from event logs. Recorded test-run and current-session rows retain separate source labels. This is bounded public-RPC recovery, not a production indexer or reorg-finality service. Reloading local mode preserves state only while its server remains running. Restart loses the disposable chain.
- The role selector is a local teaching convenience, not multi-user authentication. Never expose the local server publicly. The hosted version instead runs an isolated EVM inside the browser, with no backend.

## Differentiation and competition

Group purchasing, freight escrow, cost splitting and revision-bound approvals already exist. The narrowed distinction is **separate buyer balances and caps combined with unanimous, version-specific permission for a shared freight payout**. Source-level checks of Setlo and Demand support that bounded comparison; they do not prove global uniqueness. No customer interviews, willingness-to-pay evidence or merchant adoption are claimed. See the [research and competitors](NOVELTY-REVIEW.md).

## Event timing and economics

The [online São Paulo Buildathon](https://www.hackquest.io/hackathons/Arbitrum-Open-House-Sao-Paulo-Online-Buildathon) runs February 8–28, 2027. Its [official terms](https://openhouse.arbitrum.io/sao_paulo_version_open_house_buildathon_terms_and_conditions.pdf) require new work or substantial changes during the event. **This December prototype must be disclosed as pre-existing work.** It is preparation, not an entry claimed to satisfy that future requirement. Recheck the live rules and gallery before choosing and submitting substantial event-period work.

Budget authorized for this prototype: **$0 upfront**. Real funds spent, committed or exposed: **$0**. Measured earnings: **$0**. Estimated net earnings in the next 30 days: **$0**, as the event is later; later award income has no defensible estimate and carries a $0 planning allowance. Gross advertised prizes are not projected earnings. Main present downside is unpaid time and non-selection. No reward address is needed now. Publication does not register or submit an event entry, accept new event/grant terms, or contact organizers. See the dated baseline disclosure before future participation.

December 17 same-day update: [public history-recovery evidence](evidence/history-recovery.json) reconstructs both quote versions and 15 successful contract transactions without wallet signatures or gas. The original `BASELINE-SHA256.json` corresponds to the frozen `prebuild-2026-12-17` tag; subsequent December commits, including history recovery, also remain pre-existing work for the February event.

[Wallet-extension QA status and pending live test](WALLET-EXTENSION-QA.md): a failed/rejected connection now preserves the previous read-only session, with duplicate-request blocking. The new UI regression test passes against a controlled EVM; actual extension signing remains pending a usable external browser/test wallet.
