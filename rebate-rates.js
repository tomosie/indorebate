/* Indorebate rebate rates - SINGLE source of truth for kalkulator-rebate.html and en/rebate-calculator.html.
   Edit only this file to add/change brokers, pairs and accounts.

   symbols (spec, used by spread-based accounts):
     contractSize  units per 1 lot
     pointSize     price value of 1 point as shown in the MT5 spread column (Exness gold = 0.001 -> 250 points = $0.25; Headway gold = 0.01 -> 25 points = $0.25)
     usdBaseRate   for every pair whose QUOTE currency is not USD: approximate units of quote currency per 1 USD (USDJPY 158.7, GBP quote 0.757 ...), converts the quote currency to USD
     refPair       (optional) name shown with that rate in the explanation (default: the pair itself)
     example / maxPoints  sample spread for the hint / value above which the page warns about a possible typo
   accounts:
     model 'spread_pct': rebate per lot = pct% x (spread points x pointSize x contractSize [/ usdBaseRate])
     model 'fixed'     : rebate per lot = fixed[symbol] (USD, already the client's rebate)
     fixedPairs (optional, on a 'spread_pct' account): { SYMBOL: usdPerLot } pairs that use a fixed rebate per lot (already the client's rebate)
                instead of the spread formula; the symbol must also be listed in `pairs` and need no entry in `symbols`.
     unit 'USC' (cent accounts): same numbers, shown in cents.
     centMin (cent accounts only):
        { mode: 'threshold', usc: 1 }  minimum lots so the daily rebate is at least 1 cent (computed from the rebate per lot)
        { mode: 'lots', lots: 0.2 }    fixed minimum accumulated lots stated by the broker rule
   ui (per language): rules shown under the calculator, signup link, info page. */
/* Exness: pair tambahan khusus akun Standard & Cent (dihitung dari spread). USTEC ditambah terpisah (tidak ada di Cent).
   Spesifikasi kontrak (contractSize, digit) & kurs konversi di bawah adalah PERKIRAAN umum Des 2026: cek di MT5 (Specification). */
var EXNESS_EXTRA = ['AUDCAD', 'CADCHF', 'EURAUD', 'EURGBP', 'GBPCHF', 'GBPJPY', 'CHFJPY', 'NZDJPY', 'GBPCAD', 'AUDNZD', 'XAUEUR', 'XAUGBP', 'XAUAUD', 'XAGEUR', 'XAGGBP', 'XAGAUD', 'UKOIL', 'USOIL', 'XNGUSD', 'BTCUSDT', 'ETHUSD', 'ETHBTC', 'US30', 'US500', 'AUS200', 'DE30', 'FR40', 'HK50', 'JP225', 'STOXX50', 'UK100'];
window.REBATE_RATES = {
  updated: '2026-12-17',
  brokers: {
    exness: {
      name: 'Exness',
      symbols: {
        XAUUSD: { label: 'XAUUSD (Gold)',   contractSize: 100,    pointSize: 0.001,   example: 250, maxPoints: 2000 },
        XAGUSD: { label: 'XAGUSD (Silver)', contractSize: 5000,   pointSize: 0.001,   example: 30,  maxPoints: 500 },
        EURUSD: { label: 'EURUSD',          contractSize: 100000, pointSize: 0.00001, example: 12,  maxPoints: 200 },
        GBPUSD: { label: 'GBPUSD',          contractSize: 100000, pointSize: 0.00001, example: 14,  maxPoints: 200 },
        AUDUSD: { label: 'AUDUSD',          contractSize: 100000, pointSize: 0.00001, example: 14,  maxPoints: 200 },
        NZDUSD: { label: 'NZDUSD',          contractSize: 100000, pointSize: 0.00001, example: 16,  maxPoints: 200 },
        USDJPY: { label: 'USDJPY',          contractSize: 100000, pointSize: 0.001,   example: 15,  maxPoints: 200, usdBaseRate: 158.7 },
        USDCAD: { label: 'USDCAD',          contractSize: 100000, pointSize: 0.00001, example: 15,  maxPoints: 200, usdBaseRate: 1.42 },
        USDCHF: { label: 'USDCHF',          contractSize: 100000, pointSize: 0.00001, example: 15,  maxPoints: 200, usdBaseRate: 0.826 },
        BTCUSD: { label: 'BTCUSD',          contractSize: 1,      pointSize: 0.01,    example: 640, maxPoints: 10000 },
        USTEC:  { label: 'USTEC (US Tech 100)', contractSize: 1,  pointSize: 0.01,    example: 90,  maxPoints: 1000 },
        AUDCAD: { label: 'AUDCAD', contractSize: 100000, pointSize: 0.00001, example: 20, maxPoints: 300, usdBaseRate: 1.42, refPair: 'USDCAD' },
        CADCHF: { label: 'CADCHF', contractSize: 100000, pointSize: 0.00001, example: 25, maxPoints: 300, usdBaseRate: 0.826, refPair: 'USDCHF' },
        EURAUD: { label: 'EURAUD', contractSize: 100000, pointSize: 0.00001, example: 22, maxPoints: 300, usdBaseRate: 1.54, refPair: 'USDAUD' },
        EURGBP: { label: 'EURGBP', contractSize: 100000, pointSize: 0.00001, example: 14, maxPoints: 200, usdBaseRate: 0.757, refPair: 'USDGBP' },
        GBPCHF: { label: 'GBPCHF', contractSize: 100000, pointSize: 0.00001, example: 25, maxPoints: 300, usdBaseRate: 0.826, refPair: 'USDCHF' },
        GBPJPY: { label: 'GBPJPY', contractSize: 100000, pointSize: 0.001, example: 25, maxPoints: 300, usdBaseRate: 158.7, refPair: 'USDJPY' },
        CHFJPY: { label: 'CHFJPY', contractSize: 100000, pointSize: 0.001, example: 25, maxPoints: 300, usdBaseRate: 158.7, refPair: 'USDJPY' },
        NZDJPY: { label: 'NZDJPY', contractSize: 100000, pointSize: 0.001, example: 25, maxPoints: 300, usdBaseRate: 158.7, refPair: 'USDJPY' },
        GBPCAD: { label: 'GBPCAD', contractSize: 100000, pointSize: 0.00001, example: 30, maxPoints: 300, usdBaseRate: 1.42, refPair: 'USDCAD' },
        AUDNZD: { label: 'AUDNZD', contractSize: 100000, pointSize: 0.00001, example: 25, maxPoints: 300, usdBaseRate: 1.85, refPair: 'USDNZD' },
        XAUEUR: { label: 'XAUEUR (Gold/EUR)', contractSize: 100, pointSize: 0.001, example: 350, maxPoints: 3000, usdBaseRate: 0.92, refPair: 'USDEUR' },
        XAUGBP: { label: 'XAUGBP (Gold/GBP)', contractSize: 100, pointSize: 0.001, example: 350, maxPoints: 3000, usdBaseRate: 0.757, refPair: 'USDGBP' },
        XAUAUD: { label: 'XAUAUD (Gold/AUD)', contractSize: 100, pointSize: 0.001, example: 450, maxPoints: 4000, usdBaseRate: 1.54, refPair: 'USDAUD' },
        XAGEUR: { label: 'XAGEUR (Silver/EUR)', contractSize: 5000, pointSize: 0.001, example: 40, maxPoints: 600, usdBaseRate: 0.92, refPair: 'USDEUR' },
        XAGGBP: { label: 'XAGGBP (Silver/GBP)', contractSize: 5000, pointSize: 0.001, example: 40, maxPoints: 600, usdBaseRate: 0.757, refPair: 'USDGBP' },
        XAGAUD: { label: 'XAGAUD (Silver/AUD)', contractSize: 5000, pointSize: 0.001, example: 60, maxPoints: 800, usdBaseRate: 1.54, refPair: 'USDAUD' },
        UKOIL: { label: 'UKOIL (UK Oil)', contractSize: 1000, pointSize: 0.001, example: 40, maxPoints: 500 },
        USOIL: { label: 'USOIL (US Oil)', contractSize: 1000, pointSize: 0.001, example: 40, maxPoints: 500 },
        XNGUSD: { label: 'XNGUSD (Natural Gas)', contractSize: 10000, pointSize: 0.001, example: 30, maxPoints: 500 },
        BTCUSDT: { label: 'BTCUSDT', contractSize: 1, pointSize: 0.01, example: 640, maxPoints: 10000 },
        ETHUSD: { label: 'ETHUSD (Ethereum)', contractSize: 1, pointSize: 0.01, example: 60, maxPoints: 2000 },
        ETHBTC: { label: 'ETHBTC (Ethereum/Bitcoin)', contractSize: 1, pointSize: 0.000001, example: 50, maxPoints: 500, usdBaseRate: 0.0000217, refPair: 'USDBTC' },
        US30: { label: 'US30 (Dow Jones 30)', contractSize: 1, pointSize: 0.01, example: 250, maxPoints: 3000 },
        US500: { label: 'US500 (S&P 500)', contractSize: 1, pointSize: 0.01, example: 60, maxPoints: 1000 },
        AUS200: { label: 'AUS200 (Australia 200)', contractSize: 1, pointSize: 0.01, example: 120, maxPoints: 1500, usdBaseRate: 1.54, refPair: 'USDAUD' },
        DE30: { label: 'DE30 (Germany 30)', contractSize: 1, pointSize: 0.01, example: 120, maxPoints: 1500, usdBaseRate: 0.92, refPair: 'USDEUR' },
        FR40: { label: 'FR40 (France 40)', contractSize: 1, pointSize: 0.01, example: 120, maxPoints: 1500, usdBaseRate: 0.92, refPair: 'USDEUR' },
        HK50: { label: 'HK50 (Hong Kong 50)', contractSize: 1, pointSize: 0.01, example: 400, maxPoints: 5000, usdBaseRate: 7.83, refPair: 'USDHKD' },
        JP225: { label: 'JP225 (Japan 225)', contractSize: 1, pointSize: 0.01, example: 500, maxPoints: 5000, usdBaseRate: 158.7, refPair: 'USDJPY' },
        STOXX50: { label: 'STOXX50 (Europe 50)', contractSize: 1, pointSize: 0.01, example: 120, maxPoints: 1500, usdBaseRate: 0.92, refPair: 'USDEUR' },
        UK100: { label: 'UK100 (UK 100)', contractSize: 1, pointSize: 0.01, example: 100, maxPoints: 1500, usdBaseRate: 0.757, refPair: 'USDGBP' }
      },
      labels: { XAUUSD247: 'XAUUSD247 (Gold 24/7)', BTCUSDT: 'BTCUSDT' },
      accounts: [
        { id: 'standard', label: 'Standard', unit: 'USD', model: 'spread_pct', pct: 32,
          pairs: ['XAUUSD','XAGUSD','EURUSD','GBPUSD','AUDUSD','NZDUSD','USDJPY','USDCAD','USDCHF','BTCUSD'].concat(EXNESS_EXTRA, ['USTEC']) },
        { id: 'cent',     label: 'Cent',     unit: 'USC', model: 'spread_pct', pct: 32, centMin: { mode: 'threshold', usc: 1 },
          pairs: ['XAUUSD','XAGUSD','EURUSD','GBPUSD','AUDUSD','NZDUSD','USDJPY','USDCAD','USDCHF','BTCUSD'].concat(EXNESS_EXTRA) },
        { id: 'pro',      label: 'Pro',      unit: 'USD', model: 'spread_pct', pct: 20,
          pairs: ['XAUUSD','XAGUSD','EURUSD','GBPUSD','AUDUSD','NZDUSD','USDJPY','USDCAD','USDCHF','BTCUSD','USTEC'],
          fixedPairs: { USTEC: 0.12 } },
        { id: 'zero',     label: 'Zero',     unit: 'USD', model: 'fixed',
          fixed: { XAUUSD: 2.4, XAUUSD247: 2.4, XAGUSD: 14.8, EURUSD: 0.696, GBPUSD: 0.896, AUDUSD: 0.896, NZDUSD: 1.4,
                   USDJPY: 0.6, USDCAD: 1.0, USDCHF: 1.0, BTCUSD: 1.4, BTCUSDT: 1.4, USTEC: 0.096 } },
        { id: 'raw',      label: 'Raw',      unit: 'USD', model: 'fixed',
          fixed: { XAUUSD: 2.4, XAUUSD247: 2.4, XAGUSD: 14.8, EURUSD: 0.696, GBPUSD: 0.896, AUDUSD: 0.896, NZDUSD: 1.4,
                   USDJPY: 0.6, USDCAD: 1.0, USDCHF: 1.6, BTCUSD: 1.4, BTCUSDT: 1.4, USTEC: 0.096 } }
      ],
      ui: {
        id: { openUrl: 'https://one.toexness.com/boarding/sign-up/a/indorbt80?lng=id', infoUrl: '/id/rebate-exness.html',
              rules: ['Untuk akun Cent, akumulasi lot minimal 0.2 untuk mendapatkan rebate.',
                      'Trade dengan jumlah lot yang terlalu kecil pada akun Cent tidak mendapatkan rebate karena rebate di bawah $0.01.',
                      'Trading dengan margin bonus tidak mendapatkan rebate.',
                      'Rebate hanya diberikan ke akun trading di bawah jaringan INDOREBATE.'] },
        ms: { openUrl: 'https://one.toexness.com/boarding/sign-up/a/indorbt80', infoUrl: '/ms/rebate-exness.html',
              rules: ['Untuk akaun Cent, pengumpulan lot minimum 0.2 untuk mendapat rebat.',
                      'Trade dengan lot yang terlalu kecil pada akaun Cent tidak mendapat rebat kerana rebat di bawah $0.01.',
                      'Trading dengan margin bonus tidak mendapat rebat.',
                      'Rebat hanya diberikan kepada akaun trading di bawah rangkaian INDOREBATE.'] },
        en: { openUrl: 'https://one.toexness.com/boarding/sign-up/a/indorbt80', infoUrl: '/rebate-exness.html',
              rules: ['For cent accounts, a minimum accumulated volume of 0.2 lots is required to earn rebates.',
                      'Trades with a lot size that is too small on Cent accounts earn no rebate because the rebate falls below $0.01.',
                      'Trading with margin bonus does not earn rebates.',
                      'Rebates only apply to trading accounts registered under the INDOREBATE network.'] }
      }
    },
    headway: {
      name: 'Headway',
      symbols: {
        XAUUSD: { label: 'XAUUSD (Gold)',   contractSize: 100,    pointSize: 0.01,    example: 25,  maxPoints: 500 },
        XAGUSD: { label: 'XAGUSD (Silver)', contractSize: 5000,   pointSize: 0.001,   example: 30,  maxPoints: 500 },
        EURUSD: { label: 'EURUSD',          contractSize: 100000, pointSize: 0.00001, example: 12,  maxPoints: 200 },
        GBPUSD: { label: 'GBPUSD',          contractSize: 100000, pointSize: 0.00001, example: 14,  maxPoints: 200 },
        AUDUSD: { label: 'AUDUSD',          contractSize: 100000, pointSize: 0.00001, example: 14,  maxPoints: 200 },
        NZDUSD: { label: 'NZDUSD',          contractSize: 100000, pointSize: 0.00001, example: 16,  maxPoints: 200 },
        USDJPY: { label: 'USDJPY',          contractSize: 100000, pointSize: 0.001,   example: 15,  maxPoints: 200, usdBaseRate: 158.7 },
        USDCAD: { label: 'USDCAD',          contractSize: 100000, pointSize: 0.00001, example: 15,  maxPoints: 200, usdBaseRate: 1.42 },
        USDCHF: { label: 'USDCHF',          contractSize: 100000, pointSize: 0.00001, example: 15,  maxPoints: 200, usdBaseRate: 0.826 },
        BTCUSD: { label: 'BTCUSD',          contractSize: 1,      pointSize: 0.01,    example: 640, maxPoints: 10000 }
      },
      accounts: [
        { id: 'standard', label: 'Standard', unit: 'USD', model: 'spread_pct', pct: 33.6, pairs: ['XAUUSD','XAGUSD','EURUSD','GBPUSD','AUDUSD','NZDUSD','USDJPY','USDCAD','USDCHF','BTCUSD'] },
        { id: 'cent',     label: 'Cent',     unit: 'USC', model: 'spread_pct', pct: 33.6, centMin: { mode: 'threshold', usc: 1 }, pairs: ['XAUUSD','XAGUSD','EURUSD','GBPUSD','AUDUSD','NZDUSD','USDJPY','USDCAD','USDCHF','BTCUSD'] }
      ],
      ui: {
        id: { openUrl: 'https://headway.partners/user/signup?hwp=fee8fe', infoUrl: '/id/rebate-headway.html',
              rules: ['Trading dengan margin bonus tidak mendapatkan rebate.',
                      'Rebate hanya diberikan ke akun trading di bawah jaringan INDOREBATE.',
                      'Untuk akun Cent, akumulasi lot minimal 0.2 untuk mendapatkan rebate.'] },
        ms: { openUrl: 'https://headway.partners/user/signup?hwp=fee8fe', infoUrl: '/ms/rebate-headway.html',
              rules: ['Trading dengan margin bonus tidak mendapat rebat.',
                      'Rebat hanya diberikan kepada akaun trading di bawah rangkaian INDOREBATE.',
                      'Untuk akaun Cent, pengumpulan lot minimum 0.2 untuk mendapat rebat.'] },
        en: { openUrl: 'https://headway.partners/user/signup?hwp=fee8fe', infoUrl: '/rebate-headway.html',
              rules: ['Trading with margin bonus does not earn rebates.',
                      'Rebates are only paid to trading accounts under the INDOREBATE network.',
                      'For Cent accounts, a minimum accumulated volume of 0.2 lots is required to earn rebates.'] }
      }
    },
    tmgm: {
      name: 'TMGM',
      labels: { XAUUSD: 'XAUUSD (Gold)', EURUSD: 'EURUSD', GBPUSD: 'GBPUSD', AUDUSD: 'AUDUSD', NZDUSD: 'NZDUSD', USDJPY: 'USDJPY', USDCAD: 'USDCAD', USDCHF: 'USDCHF', BTCUSD: 'BTCUSD (Crypto)' },
      accounts: [
        { id: 'standard', label: 'Standard', unit: 'USD', model: 'fixed',
          fixed: { XAUUSD: 14.4, EURUSD: 6.4, GBPUSD: 6.4, AUDUSD: 6.4, NZDUSD: 6.4, USDJPY: 6.4, USDCAD: 6.4, USDCHF: 6.4, BTCUSD: 1.2 } },
        { id: 'classic', label: 'Classic', unit: 'USD', model: 'fixed',
          fixed: { XAUUSD: 3.2, EURUSD: 3.2, GBPUSD: 3.2, AUDUSD: 3.2, NZDUSD: 3.2, USDJPY: 3.2, USDCAD: 3.2, USDCHF: 3.2, BTCUSD: 1.2 } },
        { id: 'edge', label: 'Edge', unit: 'USD', model: 'fixed',
          fixed: { XAUUSD: 1.6, EURUSD: 1.6, GBPUSD: 1.6, AUDUSD: 1.6, NZDUSD: 1.6, USDJPY: 1.6, USDCAD: 1.6, USDCHF: 1.6, BTCUSD: 1.2 } },
        { id: 'standard-cent', label: 'Standard Cent', unit: 'USC', model: 'fixed', centMin: { mode: 'threshold', usc: 1 },
          fixed: { XAUUSD: 14.4, EURUSD: 6.4, GBPUSD: 6.4, AUDUSD: 6.4, NZDUSD: 6.4, USDJPY: 6.4, USDCAD: 6.4, USDCHF: 6.4, BTCUSD: 1.2 } },
        { id: 'classic-cent', label: 'Classic Cent', unit: 'USC', model: 'fixed', centMin: { mode: 'threshold', usc: 1 },
          fixed: { XAUUSD: 3.2, EURUSD: 3.2, GBPUSD: 3.2, AUDUSD: 3.2, NZDUSD: 3.2, USDJPY: 3.2, USDCAD: 3.2, USDCHF: 3.2, BTCUSD: 1.2 } },
        { id: 'edge-cent', label: 'Edge Cent', unit: 'USC', model: 'fixed', centMin: { mode: 'threshold', usc: 1 },
          fixed: { XAUUSD: 1.6, EURUSD: 1.6, GBPUSD: 1.6, AUDUSD: 1.6, NZDUSD: 1.6, USDJPY: 1.6, USDCAD: 1.6, USDCHF: 1.6, BTCUSD: 1.2 } }
      ],
      ui: {
        id: { openUrl: '/id/pindah-ib-tmgm.html', infoUrl: '/id/rebate-tmgm.html',
              rules: ['Untuk akun Cent, akumulasi lot minimal 0.2 untuk mendapatkan rebate.',
                      'Trading dengan akun bonus atau margin bonus tidak mendapatkan rebate.',
                      'Rebate hanya diberikan ke akun trading di bawah jaringan INDOREBATE.'] },
        ms: { openUrl: '/ms/tukar-rakan-kongsi-tmgm.html', infoUrl: '/ms/rebate-tmgm.html',
              rules: ['Untuk akaun Cent, pengumpulan lot minimum 0.2 untuk mendapat rebat.',
                      'Trading dengan akaun bonus atau margin bonus tidak mendapat rebat.',
                      'Rebat hanya diberikan kepada akaun trading di bawah rangkaian INDOREBATE.'] },
        en: { openUrl: '/switch-partner-tmgm.html', infoUrl: '/rebate-tmgm.html',
              rules: ['For cent accounts, a minimum accumulated volume of 0.2 lots is required to earn rebates.',
                      'Trading with a bonus account or margin bonus does not earn rebates.',
                      'Rebates are only paid to trading accounts under the INDOREBATE network.'] }
      }
    }
  }
};
