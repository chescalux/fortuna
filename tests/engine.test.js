import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, payment, sales, breakEvenSales, requiredLift, investment } from '../src/engine.js';

const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const p = { franchiseFee: 40000, buildout: 160000, otherOpening: 50000, financed: 60, interest: 10, loanYears: 10, matureSales: 60000, startShare: 50, rampMonths: 12, growth: 2, cogs: 30, labor: 28, royalty: 6, brandFund: 2, marketing: 0, rent: 7000, otherFixed: 5000 };

test('loan payment matches the standard formula', () => {
  near(payment(100000, 6, 30), 599.55, 0.01);
  near(payment(12000, 0, 1), 1000);
});

test('the loan is paid off exactly', () => {
  let b = 150000; const pay = payment(b, 10, 10);
  for (let i = 0; i < 120; i++) b = b * (1 + 0.1 / 12) - pay;
  near(b, 0, 0.001);
});

test('sales ramp from the starting share to maturity', () => {
  near(sales({ ...p, growth: 0 }, 1), 30000);
  near(sales({ ...p, growth: 0 }, 7), 45000);
  near(sales({ ...p, growth: 0 }, 13), 60000);
});

test('at break-even sales the location makes nothing', () => {
  const s = breakEvenSales(p);
  near(s, 12000 / 0.34);
  near(simulate({ ...p, matureSales: s, rampMonths: 0, growth: 0, financed: 0 }).rows[5].operating, 0);
});

test('no break-even when every sale loses money', () => assert.equal(breakEvenSales({ ...p, cogs: 80 }), null));

test('cash rows add up, and the deepest point is the cash needed', () => {
  const r = simulate(p);
  near(r.rows.reduce((a, x) => a + x.net, 0), r.end);
  near(r.cashNeeded, -Math.min(...r.rows.map(x => x.cumulative)));
  assert.ok(r.cashNeeded >= r.own);
});

test('payback is the month cash turns positive for good', () => {
  const r = simulate(p);
  assert.ok(r.payback > 1);
  assert.ok(r.rows[r.payback].cumulative >= 0 && r.rows[r.payback - 1].cumulative < 0);
  assert.ok(r.rows.slice(r.payback).every(x => x.cumulative >= 0));
});

test('a location that never earns has no payback', () => assert.equal(simulate({ ...p, matureSales: 20000 }).payback, null));

test('the same business without fees always ends ahead', () => assert.ok(simulate({ ...p, franchiseFee: 0, royalty: 0, brandFund: 0 }).end > simulate(p).end));

test('required lift makes the two operating profits equal', () => {
  const alone = { ...p, franchiseFee: 0, royalty: 0, brandFund: 0, marketing: 3, matureSales: 50000 };
  const need = requiredLift(p, alone), op = (x, s) => s * (1 - (x.cogs + x.labor + x.royalty + x.brandFund + x.marketing) / 100) - x.rent - x.otherFixed;
  near(op(p, need.sales), op(alone, 50000));
  near(need.lift, 0.39 / 0.34 - 1, 1e-6);
});

test('fees paid are the franchise fee plus a share of all sales', () => {
  const r = simulate(p);
  near(r.feesPaid, 40000 + r.rows.reduce((a, x) => a + x.sales, 0) * 0.08);
});

test('empty and broken input never produces NaN', () => {
  for (const bad of [{}, { ...p, loanYears: 0 }, { ...p, matureSales: '' }]) for (const v of Object.values(simulate(bad))) if (typeof v === 'number') assert.ok(Number.isFinite(v));
  assert.equal(investment({}), 0);
});
