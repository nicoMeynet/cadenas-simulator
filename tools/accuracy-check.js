// Accuracy check for the inference. Open index.html, open the browser console (F12),
// paste this whole file and press Enter. It uses the page's own realOffset() and infer().
// For RUNS random hidden habits (same draw as randomBehaviour), it simulates up to DAYS
// days and looks at the first day the leading code reaches 95 %, then 99 % (the page's
// auto-stop), and whether that code is the true one.
// Measured on 2026-12-17 (4 digits, 300 runs): 95 %: 251 sure, 16 wrong;
// 99 %: 243 sure, 5 wrong. A few seconds to run.
(() => {
  const RUNS = 300, DAYS = 500, N = 4;
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const res = { sure95: 0, wrong95: 0, sure99: 0, wrong99: 0 }, days99 = [];
  const t0 = performance.now();
  for (let run = 0; run < RUNS; run++) {
    const x = Math.random(), mn = r(1, 2);
    const c = { n: N, rdir: x < .42 ? 'up' : x < .84 ? 'down' : 'any', rmin: mn,
      rmax: Math.min(9, mn + r(1, 4)), pstay: r(0, 4) / 100, pwild: r(0, 2) / 100 };
    const code = Array.from({ length: N }, () => r(0, 9)), key = code.join('');
    const freq = Array.from({ length: N }, () => Array(10).fill(0));
    let got95 = false;
    for (let d = 1; d <= DAYS; d++) {
      code.forEach((v, i) => freq[i][(v + realOffset(c)) % 10]++);
      const top = infer(freq, d)[0];
      if (!got95 && top.p >= .95) { got95 = true; res.sure95++; if (top.key !== key) res.wrong95++; }
      if (top.p >= .99) {
        res.sure99++; days99.push(d);
        if (top.key !== key) { res.wrong99++; console.log('wrong at 99 %', c, key, top.key); }
        break;
      }
    }
  }
  days99.sort((a, b) => a - b);
  console.log(`${RUNS} runs, ${N} digits. 95 %: ${res.sure95} sure, ${res.wrong95} wrong. ` +
    `99 %: ${res.sure99} sure, ${res.wrong99} wrong, median day ${days99[days99.length >> 1] ?? '-'}. ` +
    `${((performance.now() - t0) / 1000).toFixed(1)} s`);
})();
