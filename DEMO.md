# LandedSplit demonstration

For the published, server-free walkthrough, open [the guided demo](https://hampaci.github.io/landed-split/demo.html) and click **Play all steps**. It executes real EVM transactions inside your browser and asserts each outcome. It is separate from the public Arbitrum receipt evidence below it.

For a manual local walkthrough, run `npm start` in this directory, then open <http://127.0.0.1:4317/>. Restart the server first if the existing demonstration has already settled. This uses local test tokens and actual local EVM transactions. It costs $0 and requires no wallet connection.

1. Explain the task: three merchants share a forwarder bill, but an organizer must not spend a buyer's deposit against a changed quote without that buyer's consent.
2. Select **Ana**. Deposit **80**, set cap **80**, click **Save cap & fund**, then **Approve this version**.
3. Select **Bruno**. Deposit **50**, cap **50**, fund, approve.
4. Select **Carla**. Deposit **23**, cap **23**, fund, approve. Version 1 is ready to pay 120; do not settle it.
5. Select **Organizer**. Keep revised shares **72 / 48 / 24**, leave the synthetic forwarder address, and click **Publish revised quote**.
6. Show the changes of **+12 / +8 / +4**. Approvals are **0/3**, Carla is **Over cap**, and **Pay forwarder** is disabled. Other buyers' surplus does not authorize Carla's extra unit.
7. Select Carla. Deposit an additional **1**, set cap **24**, save. Then approve version 2 as Carla, Ana and Bruno.
8. Click **Pay forwarder**. Show **144** paid, buyer rows **Paid**, and refund credits **8 / 2 / 0**.
9. As Ana, click **Claim my refund**; repeat as Bruno. Export the receipt JSON. Local state now has zero remaining liability.

The receipt includes the current quote version, terms hash and its text, individual shares, refund credits and local transaction records. Hash the UTF-8 `termsDocument.text` with Keccak-256 to reproduce `termsHash`. Local hashes are not searchable on Arbiscan.

For a second demonstration, restart the server and show a funded buyer cancelling before booking, or remove a buyer with `remove` in their revised share. The removed buyer's deposit becomes claimable without waiting for the retained buyers to agree. Automated tests also cover deadline equality and fractional eighteen-decimal amounts.

Presentation limits: do not claim real merchants, commercial savings, carrier verification, post-shipment protection, global novelty or production settlement. The same scenario also completed on public Arbitrum Sepolia. Expand **Use an Arbitrum Sepolia deployment** and click **View testnet without a wallet** to inspect version 2, the paid 144, claimed refunds and explorer-linked recorded receipts. Run `node verify-testnet.mjs` to independently check all 23 receipts and final token accounting over the official public RPC. There is no recorded/published video yet.
