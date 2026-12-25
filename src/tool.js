import { simulate, requiredLift, investment } from './engine.js';
const usd = v => (v < 0 ? '−' : '') + '$' + Math.round(Math.abs(v)).toLocaleString('en-US');
const names = ['Franchise', 'On your own'];

export const tool = {
  id: 'fortuna', title: 'fortuna', options: names,
  fields: [
    { g: 'Opening', k: 'franchiseFee', label: 'Franchise fee', unit: '$' },
    { g: 'Opening', k: 'buildout', label: 'Buildout and equipment', unit: '$' },
    { g: 'Opening', k: 'otherOpening', label: 'Everything else to open', help: 'stock, training, permits, brand', unit: '$' },
    { g: 'Sales', k: 'matureSales', label: 'Monthly sales once established', unit: '$' },
    { g: 'Sales', k: 'startShare', label: 'First month, as a share of that', unit: '%' },
    { g: 'Sales', k: 'rampMonths', label: 'Months to get there', unit: '' },
    { g: 'Taken from every sale', k: 'royalty', label: 'Royalty', unit: '%' },
    { g: 'Taken from every sale', k: 'brandFund', label: 'Brand fund', unit: '%' },
    { g: 'Taken from every sale', k: 'marketing', label: 'Your own marketing', unit: '%' },
    { g: 'Taken from every sale', k: 'cogs', label: 'Cost of goods', unit: '%' },
    { g: 'Taken from every sale', k: 'labor', label: 'Labor', help: 'include a wage for yourself', unit: '%' },
    { g: 'The same either way', k: 'rent', label: 'Monthly rent', unit: '$', shared: true },
    { g: 'The same either way', k: 'otherFixed', label: 'Other fixed monthly costs', unit: '$', shared: true },
    { g: 'The same either way', k: 'growth', label: 'Yearly sales growth', unit: '%', shared: true },
    { g: 'The same either way', k: 'financed', label: 'Share of opening cost borrowed', unit: '%', shared: true },
    { g: 'The same either way', k: 'interest', label: 'Loan interest', unit: '%', shared: true },
    { g: 'The same either way', k: 'loanYears', label: 'Loan length', unit: 'years', min: 1, shared: true },
  ],
  sample: {
    shared: { rent: 6500, otherFixed: 4800, growth: 2, financed: 60, interest: 10.5, loanYears: 10 },
    options: [
      { franchiseFee: 40000, buildout: 185000, otherOpening: 45000, matureSales: 62000, startShare: 60, rampMonths: 9, royalty: 6, brandFund: 2, marketing: 1, cogs: 29, labor: 29 },
      { franchiseFee: 0, buildout: 150000, otherOpening: 55000, matureSales: 54000, startShare: 35, rampMonths: 18, royalty: 0, brandFund: 0, marketing: 5, cogs: 31, labor: 29 },
    ],
  },
  run(v) {
    const full = v.options.map(o => ({ ...v.shared, ...o })), r = full.map(o => simulate(o)), [a, b] = r, need = requiredLift(full[0], full[1]);
    const gap = need && full[1].matureSales ? full[0].matureSales - need.sales : null;
    const headline = r.every(x => x.payback === null) ? 'Neither one pays you back within ten years.'
      : a.payback === null ? 'The franchise never pays you back within ten years. Building alone does.'
      : b.payback === null ? 'Building alone never pays you back within ten years. The franchise does.'
      : a.payback === b.payback ? `Both pay you back in month ${a.payback}.`
      : `${a.payback < b.payback ? 'The franchise' : 'Building alone'} pays you back ${Math.abs(a.payback - b.payback)} months sooner.`;
    return {
      headline,
      sub: need === null ? '' : `Once both are established, the franchise has to sell ${usd(need.sales)} a month to match what you would keep on your own. You have it at ${usd(full[0].matureSales)}${gap === null ? '.' : gap >= 0 ? `, ${usd(gap)} above that.` : `, ${usd(-gap)} short.`}`,
      chart: { caption: 'Your cash, from signing to year ten', xf: x => 'year ' + Math.round(x / 12), xTicks: [0, 24, 48, 72, 96, 120], series: r.map((x, i) => ({ label: names[i], points: x.rows.map(m => [m.month, m.cumulative]) })) },
      rows: [
        { label: 'Total cost to open', f: '$', better: 'low', values: full.map(investment) },
        { label: 'Your own cash at the lowest point', help: 'opening share plus early losses', f: '$', better: 'low', values: r.map(x => x.cashNeeded) },
        { label: 'Monthly sales to cover costs', f: '$', better: 'low', values: r.map(x => x.breakEven) },
        { label: 'The same, with the loan', f: '$', better: 'low', values: r.map(x => x.breakEvenWithLoan) },
        { label: 'Paid back', f: 'mo', better: 'low', values: r.map(x => x.payback) },
        { label: 'Cash in year one', f: '$', better: 'high', values: r.map(x => x.yearOne) },
        { label: 'Cash in year three', f: '$', better: 'high', values: r.map(x => x.yearThree) },
        { label: 'Ahead after ten years', f: '$', better: 'high', values: r.map(x => x.end) },
        { label: 'Paid to the franchisor in ten years', f: '$', values: r.map(x => x.feesPaid) },
      ],
      notes: ['Before income tax. Sales are your assumption, not a forecast. Take them from Item 19 of the disclosure document if there is one, and call current owners.'],
      working: r.map((x, i) => { const o = full[i], share = (o.cogs + o.labor + o.royalty + o.brandFund + o.marketing) / 100; return { title: names[i], lines: [['Opening cost', x.cost, '$'], ['Borrowed', x.loan, '$'], ['Your own money in', x.own, '$'], ['Loan payment, monthly', x.loanPayment, '$'], ['Costs that move with sales', share, '%'], ['Kept from each dollar of sales', 1 - share, '%'], ['Fixed costs, monthly', o.rent + o.otherFixed, '$'], ['Sales needed: fixed ÷ kept', x.breakEven, '$']] }; }),
    };
  },
};
