# Wallet-extension testing status

December 17, 2026. **Actual browser-extension signing remains incomplete.** Controlled EIP-1193 integration and UI regression tests are separate evidence and are not represented as an extension run.

## Observed and fixed

The in-app browser has no injected wallet extension. Clicking Connect while the public deployment was open in read-only mode showed the expected missing-extension error, but also cleared the existing connection object and re-enabled the demo role selector against the old public snapshot. This mixed local controls and public display state.

The connection handler now preserves and restores its prior session, snapshot, payee and mode description on failure. It blocks duplicate connection requests while permission is pending and gives a specific cancellation message when the wallet rejects access. A new integration test drives the actual app handler and ethers wallet client against a deployed disposable EVM fixture, covering missing-extension and rejected-permission cases. No transaction is sent in either failure case.

## Current external-browser blocker

The in-app browser has no injected extension. The initial Opera window was minimized and could not be captured. A second accessible Opera window allowed opening a separate test window. **MetaMask is installed and its popup is at the locked/unlock screen.** No password, recovery phrase, private-key store or real-fund transaction was accessed.

The remaining manual step is to unlock MetaMask in that dedicated Opera window and make a disposable test-only account available. The computer-use guidance prohibits automating user authentication dialogs. After that, app navigation and permitted testnet testing can resume; no new extension installation or payment is currently required.

## Pending actual-extension run

Use only free Arbitrum Sepolia ETH and official Paxos test USDG. The existing contract is `0xDc1E49Bf5BFeC1062591094c925828Bc4BA7Fd47`; the verified token is `0xFFC95faa3d63Cde504a05B567C600B78C0b41892`. The old completed shipment #1 remains evidence; create a new synthetic shipment for this run.

1. Connect the extension and verify its selected public address and chain421614. Reject a connection request once and check that the prior view remains usable.
2. Create a one-buyer synthetic quote of5, with the test account as organizer/buyer and the existing disposable forwarder `0xB61971BE5348b4018ABE5789B1D933bD78D0A78E` as payee. Distinct multi-buyer behavior is already covered separately; this case specifically exercises extension prompts.
3. Reject the first token approval once; verify no deposit transaction follows. Then approve exactly8 test USDG and deposit8 with a cap of6.
4. Approve quote version1, revise the share to7 and check old consent is cleared and the personal cap blocks payment.
5. Explicitly raise the cap to7 without adding tokens, approve version2 and pay7. Claim the remaining1 refund and verify zero shipment deposit and account refund credit, subject to any other account-wide credits.
6. Test account switching and a wrong **test** network; verify writes are blocked until the matching account/network is reconnected. Reject a signing request and check that the page recovers cleanly.
7. Record actual extension name/version, transaction hashes, allowance/deposit changes, testnet fees including any mined failures, refunds and resulting balances. Recover history after reloading and verify the exported quote/hash and coverage metadata.

No extension version, prompt, signature or completed transaction from this pending run is claimed here. No new on-chain transaction was needed for the connection fix. Budget/spent/real-funds exposure remain$0. Estimated net earnings next30days remain$0; later awards are uncertain with$0 planning allowance. Main downside is unpaid testing time/non-selection. No reward address is needed. The December baseline remains pre-existing work and no buildathon entry is submitted.
