/**
 * Sova BTC — Cross-chain Swap Simulator
 * Simulates the intent → auction → execution → delivery pipeline
 */

document.addEventListener('DOMContentLoaded', () => {
  const simulateBtn = document.getElementById('simulateSwapBtn');
  const swapTimeline = document.getElementById('swapTimeline');
  const feeBreakdown = document.getElementById('feeBreakdown');
  const fromChain = document.getElementById('fromChain');
  const toChain = document.getElementById('toChain');
  const swapAmount = document.getElementById('swapAmount');

  if (!simulateBtn) return;

  const SOLVER_NAMES = ['Solver Alpha', 'Solver Beta', 'Solver Gamma', 'Solver Delta', 'Solver Omega'];

  // Fee config per route
  const ROUTES = {
    'btc-btc': { bridgeFee: 0.5, dexFee: 0, unit: 'BTC', rateBase: 0.0000105 },
    'zec-zec': { bridgeFee: 0.5, dexFee: 0, unit: 'ZEC', rateBase: 0.026 },
    'base-eth': { bridgeFee: 0.3, dexFee: 0.05, unit: 'ETH', rateBase: 0.00031 },
  };

  let isRunning = false;

  simulateBtn.addEventListener('click', () => {
    if (isRunning) return;
    runSimulation();
  });

  async function runSimulation() {
    isRunning = true;
    simulateBtn.disabled = true;
    simulateBtn.textContent = t('js_sw_sim_btn_run');

    const amount = parseFloat(swapAmount.value) || 1000;
    const route = ROUTES[toChain.value] || ROUTES['btc-btc'];
    const fromLabel = fromChain.options[fromChain.selectedIndex].text;
    const toLabel = toChain.options[toChain.selectedIndex].text;

    // Reset timeline
    swapTimeline.classList.add('active');
    feeBreakdown.style.display = 'none';

    const steps = ['tStep1', 'tStep2', 'tStep3', 'tStep4', 'tStep5'];
    steps.forEach(id => {
      const el = document.getElementById(id);
      el.classList.remove('completed', 'processing');
    });

    // Step 1: Intent created
    await delay(400);
    setStepState('tStep1', 'processing');
    await delay(800);
    setStepState('tStep1', 'completed');

    // Step 2: Solver auction
    setStepState('tStep2', 'processing');
    document.getElementById('tStep2Desc').textContent = `${t('js_sw_sim_solvers')} (${fromLabel} → ${toLabel})`;
    await delay(2000);
    setStepState('tStep2', 'completed');

    // Step 3: Winner selected
    const winner = SOLVER_NAMES[Math.floor(Math.random() * SOLVER_NAMES.length)];
    setStepState('tStep3', 'processing');
    document.getElementById('tStep3Desc').textContent = `${t('js_sw_sim_winner')}${winner}`;
    await delay(800);
    setStepState('tStep3', 'completed');

    // Step 4: Execution
    setStepState('tStep4', 'processing');
    await delay(1200);
    setStepState('tStep4', 'completed');

    // Step 5: Complete
    setStepState('tStep5', 'processing');

    // Calculate result
    const totalFeePercent = route.bridgeFee + route.dexFee;
    const netAmount = amount * (1 - totalFeePercent / 100);
    const outputAmount = netAmount * route.rateBase;
    const randomAddress = 'bc1q' + generateRandomHex(8) + '…' + generateRandomHex(4);

    document.getElementById('tStep5Desc').textContent =
      `${t('js_sw_sim_result')} ${outputAmount.toFixed(6)} ${route.unit} ${t('js_sw_sim_on_addr')} ${randomAddress}`;

    await delay(600);
    setStepState('tStep5', 'completed');

    // Show fee breakdown
    document.getElementById('feeBridge').textContent = route.bridgeFee.toFixed(2) + '%';
    document.getElementById('feeGas').textContent = '~$' + (0.05 + Math.random() * 0.15).toFixed(2);
    document.getElementById('feeTotal').textContent = `${outputAmount.toFixed(6)} ${route.unit}`;
    feeBreakdown.style.display = 'block';

    // Reset button
    simulateBtn.disabled = false;
    simulateBtn.textContent = t('js_sw_sim_btn_done');
    isRunning = false;
  }

  function setStepState(stepId, state) {
    const el = document.getElementById(stepId);
    el.classList.remove('completed', 'processing');
    el.classList.add(state);
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function generateRandomHex(length) {
    let result = '';
    const chars = '0123456789abcdef';
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  }
});
