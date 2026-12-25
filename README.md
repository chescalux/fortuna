# fortuna

Run a franchise and an independent side by side for ten years.

**fortuna** is the Roman goddess of fortune. Here, she looks ten years ahead.

[Open fortuna](https://chescalux.github.io/fortuna/) · [Method](docs/method.md) · [Roadmap](ROADMAP.md)

![fortuna comparing two fictional options](assets/preview.png)

Franchise calculators usually ask one question: when do you get your money back? They leave out the alternative, which is opening the same kind of place without the name.

A royalty is a share of sales, paid in good months and bad ones. The useful number is how much more the franchise has to sell to be worth it. In the fictional example here, a franchise needs **$57,273 a month** to match what an independent keeps on $54,000.

## What it shows

- Total cost to open, and your own cash at the lowest point
- Monthly sales needed to cover costs, with and without the loan
- The month you are paid back
- Sales the franchise needs to match building alone
- Everything paid to the franchisor over ten years

Every result opens to its working. The numbers in the example are fictional.

## Run it

There is nothing to install and nothing to build.

```bash
git clone https://github.com/chescalux/fortuna.git
cd fortuna
npm start        # http://localhost:8080
npm test         # needs Node 20 or later
```

## Use the engine alone

`src/engine.js` is plain JavaScript with no dependencies. The page draws its result in 3D with a bundled copy of three.js (MIT, license in `src/`).

```js
import { simulate, requiredLift } from './src/engine.js';

const r = simulate(franchiseInputs);
r.cashNeeded; // your money at the lowest point
r.payback;    // month, or null
requiredLift(franchiseInputs, independentInputs).lift;
```

[`examples/`](examples) has the full set of inputs.

## What it does not do

- Before income tax, depreciation and any sale of the business.
- Sales are your assumption. Use Item 19 of the Franchise Disclosure Document when there is one, read Item 7 for opening costs, and call current and former owners.
- No renewal fees, required remodels, transfer fees or technology fees. Add them to other fixed costs.
- Labor should include a wage for you. If it does not, the result is flattering.
- This is not investment advice.

## Privacy

fortuna makes no network requests after it loads. Your figures are kept in your own browser so they are there when you return. **Reset the example** clears them.

## Contributing

A wrong formula is the most useful thing you can report. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

MIT license. Fonts are under the SIL Open Font License, in [`src/fonts/OFL.txt`](src/fonts/OFL.txt).
