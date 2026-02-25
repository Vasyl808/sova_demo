/**
 * Sova BTC — Solver Auction Mini-Game
 * Visualizes competitive solver bidding
 */

document.addEventListener('DOMContentLoaded', () => {
  const runBtn = document.getElementById('runAuctionBtn');

  if (!runBtn) return;

  const SOLVERS = [
    { id: 'solverA', rateId: 'rateA', name: 'Solver Alpha' },
    { id: 'solverB', rateId: 'rateB', name: 'Solver Beta' },
    { id: 'solverC', rateId: 'rateC', name: 'Solver Gamma' },
    { id: 'solverD', rateId: 'rateD', name: 'Solver Delta' },
  ];

  let isRunning = false;

  runBtn.addEventListener('click', () => {
    if (isRunning) return;
    runAuction();
  });

  async function runAuction() {
    isRunning = true;
    runBtn.disabled = true;
    runBtn.textContent = t('js_auc_btn_run');

    // Reset all cards
    SOLVERS.forEach(s => {
      const card = document.getElementById(s.id);
      card.classList.remove('winner', 'loser');
      document.getElementById(s.rateId).textContent = '...';
      document.getElementById(s.rateId).style.color = 'var(--accent-cyan)';
    });

    // Animate bidding — each solver "places bid" with delay
    const baseRate = 0.0105; // BTC per 1000 USDC
    const bids = [];

    for (let i = 0; i < SOLVERS.length; i++) {
      await delay(400 + Math.random() * 400);

      // Random bid: better solvers tend to give better rates but with variance
      const variance = (Math.random() - 0.5) * 0.0008;
      const bid = baseRate + variance;
      bids.push({ solverIndex: i, bid });

      const rateEl = document.getElementById(SOLVERS[i].rateId);
      rateEl.textContent = bid.toFixed(6) + ' BTC';

      // Animate the card appearing
      const card = document.getElementById(SOLVERS[i].id);
      card.style.transform = 'scale(1.05)';
      setTimeout(() => { card.style.transform = ''; }, 200);
    }

    // Short pause before revealing winner
    await delay(600);

    // Find winner (highest BTC amount = best for user)
    let winnerIdx = 0;
    let bestBid = bids[0].bid;
    bids.forEach((b, i) => {
      if (b.bid > bestBid) {
        bestBid = b.bid;
        winnerIdx = i;
      }
    });

    // Apply winner/loser styles
    SOLVERS.forEach((s, i) => {
      const card = document.getElementById(s.id);
      const rateEl = document.getElementById(s.rateId);

      if (i === winnerIdx) {
        card.classList.add('winner');
        rateEl.style.color = 'var(--accent-green)';
      } else {
        card.classList.add('loser');
        rateEl.style.color = 'var(--text-muted)';
      }
    });

    // Reset button
    await delay(500);
    runBtn.disabled = false;
    runBtn.textContent = t('js_auc_btn_done');
    isRunning = false;
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
});
