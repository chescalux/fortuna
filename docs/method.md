# How fortuna calculates

The code is in [`src/engine.js`](../src/engine.js). Each rule below has a test in [`tests/engine.test.js`](../tests/engine.test.js).

## Sales
A straight line from the first month's share to established sales, then yearly growth counted from opening.

## Monthly cash
`sales × (1 − goods − labor − royalty − brand fund − marketing) − rent − other fixed − loan payment`

## Loan
A level payment on the borrowed share of the opening cost.

## Your own cash at the lowest point
The deepest the cumulative total goes: your share of the opening cost plus any losses before the location carries itself. This is the number to have available, not the opening cost.

## Paid back
The month the cumulative total turns positive and stays there, within ten years.

## Sales needed to match
The franchise sales at which operating profit equals the independent's at its established sales, before the loan.

## Limits

- Before income tax, depreciation and any sale of the business.
- Sales are your assumption. Use Item 19 of the Franchise Disclosure Document when there is one, read Item 7 for opening costs, and call current and former owners.
- No renewal fees, required remodels, transfer fees or technology fees. Add them to other fixed costs.
- Labor should include a wage for you. If it does not, the result is flattering.
- This is not investment advice.
