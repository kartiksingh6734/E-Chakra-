# Implemented collector workflow

[Home](../README.md) · [Demo inputs](demo.md) · [Domain code](../prototype/lib/domain.ts)

On GitHub Pages the collector records a buyer’s quote, handover and payments in a personal ledger. The same controls are available in the [practice workspace](https://kartiksingh6734.github.io/E-Chakra-/?practice=1). The separate Worker demonstration uses collector and recycler controls in one workspace.

```mermaid
stateDiagram-v2
    [*] --> open: Lot uploaded
    open --> accepted: Collector accepts offer
    accepted --> handover: Recycler proposes received terms
    handover --> received: Collector confirms handover
    received --> received: Record or confirm partial payment
    received --> paid: Collector confirms full payment
    accepted --> disputed: Collector reports issue
    handover --> disputed: Collector reports issue
    received --> disputed: Collector reports issue
```

Local drafts are outside this server state machine. A queued draft becomes `open` after upload. `received` means handover acknowledged, not fully paid. In the Pages ledger, recording a resolution returns a disputed lot to the last handover or payment stage. The Worker demo keeps disputes paused.

## Worker demonstration journey

1. **Capture:** manually choose category/condition, enter quantity/location, optionally attach photo/voice. Save locally before upload.
2. **Compare:** add sample offers or enter a quote in recycler demo mode. Compare rate, transport charge, net amount, pickup label and expiry.
3. **Accept:** select a current offer online. Preserve its terms with the lot.
4. **Review handover:** recycler demo proposes measured quantity, final amount and location; collector confirms or reports an issue.
5. **Confirm money:** recycler demo records cash or an external UPI reference; collector separately confirms receipt. Partial receipts leave a balance.
6. **Keep records:** download a text receipt or a CSV ledger of confirmed handovers. Neither is a recycling certificate.

## Exceptions and scope

| Situation | Current behaviour |
| --- | --- |
| Offline capture | Draft/media waits for foreground sync; device acceptance pending |
| Duplicate upload | A retry returns the existing lot. Identical attachment retries reuse the stored file. |
| Expired offer | Acceptance rejected |
| Stale update or account change | The API returns HTTP 409. Refresh the workspace before retrying. |
| Changed final terms | Require collector confirmation; no automatic settlement |
| Partial payment | Only confirmed receipts reduce balance |
| Overpayment claim | Rejected |
| Reported issue | Disputed state blocks further transaction changes |
| Partial rejection | No remaining-quantity ledger or lot split |
| Offline handover/payment | Not available |
| Cancellation / staff dispute resolution | Outside the Worker demonstration |
| Aggregation / referral payout | Not implemented |

Transport and buyer eligibility data are synthetic. Pickup scheduling and official recipient verification are [pilot requirements](limitations.md).
