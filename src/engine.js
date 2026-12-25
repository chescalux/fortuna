// fortuna engine. Pure functions, no dependencies, no network.
// One location, simulated month by month, before income tax. Used for both sides: buying a franchise and building alone.

const n = (v, d = 0) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Number(v) : d);
const pos = v => Math.max(0, n(v));
export const HORIZON = 120;

/** Level monthly loan payment. */
export function payment(principal, annualRate, years) {
  const m = Math.max(1, Math.round(pos(years) * 12)), i = pos(annualRate) / 1200, p = pos(principal);
  return i === 0 ? p / m : (p * i) / (1 - (1 + i) ** -m);
}

/** Sales in a month: a straight-line ramp to mature sales, then yearly growth counted from opening. */
export function sales(p, month) {
  const ramp = Math.round(pos(p.rampMonths)), start = Math.min(100, pos(p.startShare)) / 100;
  const share = ramp > 0 && month <= ramp ? start + (1 - start) * ((month - 1) / ramp) : 1;
  return pos(p.matureSales) * share * (1 + n(p.growth) / 100) ** Math.floor((month - 1) / 12);
}

export const investment = p => pos(p.franchiseFee) + pos(p.buildout) + pos(p.otherOpening);
/** Costs that move with sales, as a share of sales. */
export const variableShare = p => (pos(p.cogs) + pos(p.labor) + pos(p.royalty) + pos(p.brandFund) + pos(p.marketing)) / 100;
export const fixedCosts = p => pos(p.rent) + pos(p.otherFixed);

/** Monthly sales where the location covers its own costs. Null when each sale loses money. */
export function breakEvenSales(p, extra = 0) {
  const keep = 1 - variableShare(p);
  return keep > 0 ? (fixedCosts(p) + extra) / keep : null;
}

export function simulate(p, months = HORIZON) {
  const cost = investment(p), loan = cost * (Math.min(100, pos(p.financed)) / 100);
  const pay = loan > 0 ? payment(loan, p.interest, p.loanYears) : 0, payMonths = Math.max(1, Math.round(pos(p.loanYears) * 12));
  const own = cost - loan, keep = 1 - variableShare(p);
  const rows = [{ month: 0, sales: 0, operating: 0, debt: 0, net: -own, cumulative: -own }];
  let cumulative = -own, low = { month: 0, cumulative: -own }, payback = null, firstPositive = null;
  for (let month = 1; month <= months; month++) {
    const s = sales(p, month), operating = s * keep - fixedCosts(p), debt = loan > 0 && month <= payMonths ? pay : 0, net = operating - debt;
    cumulative += net;
    if (cumulative < low.cumulative) low = { month, cumulative };
    if (firstPositive === null && net >= 0) firstPositive = month;
    if (cumulative < 0) payback = null; else if (payback === null) payback = month;
    rows.push({ month, sales: s, operating, debt, net, cumulative });
  }
  const year = y => rows.slice(1 + (y - 1) * 12, 1 + y * 12).reduce((a, r) => a + r.net, 0);
  return {
    rows, cost, own, loan, loanPayment: pay,
    cashNeeded: -low.cumulative, lowMonth: low.month, // the most of your own money that is ever out at once
    payback, firstPositive,
    breakEven: breakEvenSales(p), breakEvenWithLoan: breakEvenSales(p, pay),
    yearOne: year(1), yearThree: year(3),
    feesPaid: pos(p.franchiseFee) + rows.reduce((a, r) => a + r.sales, 0) * ((pos(p.royalty) + pos(p.brandFund)) / 100),
    end: cumulative,
  };
}

/** How much more the franchise must sell, every month at maturity, to match the independent's operating profit. */
export function requiredLift(franchise, independent) {
  const target = pos(independent.matureSales) * (1 - variableShare(independent)) - fixedCosts(independent);
  const keep = 1 - variableShare(franchise);
  if (keep <= 0 || !pos(independent.matureSales)) return null;
  const needed = (target + fixedCosts(franchise)) / keep;
  return { sales: needed, lift: needed / pos(independent.matureSales) - 1 };
}
