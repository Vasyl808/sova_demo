/**
 * Sova BTC — svBTC Yield Calculator
 * Share-model: svBTC quantity stays fixed, exchange rate grows
 */

document.addEventListener('DOMContentLoaded', () => {
  const depositInput = document.getElementById('depositAmount');
  const apySlider = document.getElementById('apySlider');
  const apyValue = document.getElementById('apyValue');
  const horizonBtns = document.querySelectorAll('.horizon-btn');
  const resultRate = document.getElementById('resultRate');
  const resultMonths = document.getElementById('resultMonths');
  const resultPosition = document.getElementById('resultPosition');
  const resultValue = document.getElementById('resultValue');
  const resultProfit = document.getElementById('resultProfit');
  const canvas = document.getElementById('yieldChart');

  if (!canvas) return;

  let months = 12;

  // Horizon buttons
  horizonBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      horizonBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      months = parseInt(btn.dataset.months);
      recalculate();
    });
  });

  // Input listeners
  depositInput.addEventListener('input', recalculate);
  apySlider.addEventListener('input', () => {
    apyValue.textContent = apySlider.value + '%';
    recalculate();
  });

  function recalculate() {
    const deposit = parseFloat(depositInput.value) || 1.0;
    const apy = parseFloat(apySlider.value) / 100;
    const initialRate = 1.0;

    // Monthly compounding: rate = initial * (1 + apy/12)^months
    const monthlyRate = apy / 12;
    const finalRate = initialRate * Math.pow(1 + monthlyRate, months);

    // svBTC amount stays constant (shares = deposit / initialRate)
    const svBTCAmount = deposit / initialRate;
    const finalValue = svBTCAmount * finalRate;
    const profit = finalValue - deposit;

    // Update DOM
    resultMonths.textContent = months;
    resultRate.textContent = finalRate.toFixed(4) + ' cbBTC';
    resultPosition.textContent = svBTCAmount.toFixed(4) + ' svBTC';
    resultValue.textContent = finalValue.toFixed(4) + ' cbBTC';
    resultProfit.textContent = (profit >= 0 ? '+' : '') + profit.toFixed(4) + ' cbBTC';
    resultProfit.style.color = profit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';

    drawChart(apy, months, initialRate);
  }

  function drawChart(apy, totalMonths, initialRate) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 200;
    const padding = { top: 20, right: 20, bottom: 35, left: 55 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Generate data points
    const points = [];
    const monthlyRate = apy / 12;
    for (let m = 0; m <= totalMonths; m++) {
      const rate = initialRate * Math.pow(1 + monthlyRate, m);
      points.push({ month: m, rate });
    }

    const maxRate = points[points.length - 1].rate;
    const minRate = initialRate * 0.99;
    const rateRange = maxRate - minRate;

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // Y labels
      const val = maxRate - (rateRange / 4) * i;
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(3), padding.left - 8, y + 4);
    }

    // X labels
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.textAlign = 'center';
    const labelInterval = totalMonths <= 6 ? 1 : totalMonths <= 12 ? 2 : 4;
    for (let m = 0; m <= totalMonths; m += labelInterval) {
      const x = padding.left + (m / totalMonths) * chartW;
      ctx.fillText(m + ' міс', x, h - 8);
    }

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    gradient.addColorStop(0, 'rgba(0, 229, 255, 0.15)');
    gradient.addColorStop(1, 'rgba(0, 229, 255, 0.0)');

    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartH);
    points.forEach((p, i) => {
      const x = padding.left + (p.month / totalMonths) * chartW;
      const y = padding.top + chartH - ((p.rate - minRate) / rateRange) * chartH;
      if (i === 0) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(padding.left + chartW, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    points.forEach((p, i) => {
      const x = padding.left + (p.month / totalMonths) * chartW;
      const y = padding.top + chartH - ((p.rate - minRate) / rateRange) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // End dot
    const lastP = points[points.length - 1];
    const endX = padding.left + chartW;
    const endY = padding.top + chartH - ((lastP.rate - minRate) / rateRange) * chartH;

    ctx.beginPath();
    ctx.arc(endX, endY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#00e5ff';
    ctx.fill();

    // Glow
    ctx.beginPath();
    ctx.arc(endX, endY, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.2)';
    ctx.fill();

    // End label
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(lastP.rate.toFixed(4), endX - 14, endY - 12);

    // Baseline label
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('1 svBTC =', padding.left + 4, padding.top + chartH - 6);
  }

  // Initial calculation
  recalculate();

  // Redraw on resize
  window.addEventListener('resize', recalculate);
});
