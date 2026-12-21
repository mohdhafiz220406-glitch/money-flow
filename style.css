const STORAGE_KEY = 'money_flow_saas_v6';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Initial Data — Max 31 days, credit starts at 0 (user-entered), empty goals
let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    activeCycleId: 'cycle-1',
    cycles: [
        {
            id: 'cycle-1',
            name: 'First Cycle',
            maxDays: 31,
            creditBudget: 0,
            entries: []
        }
    ],
    goals: []
};

let moneyChart = null;
let currentChartMode = 'monthly'; // 'monthly' or 'yearly'

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function getActiveCycle() {
    const cycle = appData.cycles.find(c => c.id === appData.activeCycleId) || appData.cycles[0];
    if (!cycle.maxDays) cycle.maxDays = 31;
    if (typeof cycle.creditBudget !== 'number') cycle.creditBudget = 0;
    return cycle;
}

function formatRM(amount) {
    return 'RM ' + parseFloat(amount || 0).toFixed(2);
}

function getAvailableYears() {
    const currentYear = new Date().getFullYear();
    const yearsSet = new Set([currentYear, currentYear - 1]);

    appData.cycles.forEach(cycle => {
        cycle.entries.forEach(e => {
            if (e.date) {
                const y = new Date(e.date).getFullYear();
                if (!isNaN(y)) yearsSet.add(y);
            }
        });
    });

    return Array.from(yearsSet).sort((a, b) => b - a);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('entryDate').valueAsDate = new Date();
    setupEventListeners();
    renderAll();
});

function setupEventListeners() {
    // Switch Cycle
    document.getElementById('cycleSelect').addEventListener('change', (e) => {
        appData.activeCycleId = e.target.value;
        saveData();
        renderAll();
    });

    // Quick Top Up Credit
    document.getElementById('topupCreditBtn').addEventListener('click', () => {
        const cycle = getActiveCycle();
        const currentBudget = cycle.creditBudget || 0;
        const input = prompt(
            `Add credit budget (RM) to "${cycle.name}" (Current: RM ${currentBudget.toFixed(2)}):`,
            '500'
        );
        if (input === null) return;

        const addAmount = parseFloat(input);
        if (!isNaN(addAmount) && addAmount > 0) {
            cycle.creditBudget = currentBudget + addAmount;
            saveData();
            renderAll();
        } else {
            alert('Please enter a valid positive number.');
        }
    });

    // New Cycle Modal
    document.getElementById('newCycleBtn').addEventListener('click', () => {
        document.getElementById('newCycleMaxDays').value = '31';
        document.getElementById('newCycleCreditBudget').value = '0';
        document.getElementById('cycleModal').classList.remove('hidden');
        document.getElementById('manualCycleName').focus();
    });

    document.getElementById('cycleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('manualCycleName').value.trim();
        const maxDays = parseInt(document.getElementById('newCycleMaxDays').value, 10);
        const creditBudget = Math.max(0, parseFloat(document.getElementById('newCycleCreditBudget').value) || 0);

        if (!nameInput) return;

        const newCycle = {
            id: 'cycle-' + Date.now(),
            name: nameInput,
            maxDays: [28, 29, 30, 31].includes(maxDays) ? maxDays : 31,
            creditBudget,
            entries: []
        };

        appData.cycles.push(newCycle);
        appData.activeCycleId = newCycle.id;
        saveData();

        document.getElementById('manualCycleName').value = '';
        document.getElementById('cycleModal').classList.add('hidden');
        renderAll();
    });

    // Edit Active Cycle
    document.getElementById('editCycleBtn').addEventListener('click', () => {
        const activeCycle = getActiveCycle();
        document.getElementById('editCycleNameInput').value = activeCycle.name;
        document.getElementById('editCycleMaxDays').value = Math.min(31, activeCycle.maxDays || 31);
        document.getElementById('editCycleCreditBudget').value = activeCycle.creditBudget ?? 0;

        document.getElementById('editCycleModal').classList.remove('hidden');
        document.getElementById('editCycleNameInput').focus();
    });

    document.getElementById('editCycleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = document.getElementById('editCycleNameInput').value.trim();
        if (!newName) return;

        const activeCycle = getActiveCycle();
        const parsedDays = parseInt(document.getElementById('editCycleMaxDays').value, 10);
        const parsedCredit = Math.max(0, parseFloat(document.getElementById('editCycleCreditBudget').value) || 0);

        activeCycle.name = newName;
        activeCycle.maxDays = [28, 29, 30, 31].includes(parsedDays) ? parsedDays : 31;
        activeCycle.creditBudget = parsedCredit;

        activeCycle.entries = activeCycle.entries.map(entry => ({
            ...entry,
            day: Math.min(entry.day, activeCycle.maxDays)
        }));

        saveData();
        document.getElementById('editCycleModal').classList.add('hidden');
        renderAll();
    });

    // Delete Active Cycle
    document.getElementById('deleteCycleBtn').addEventListener('click', () => {
        if (appData.cycles.length <= 1) {
            alert('At least one cycle must remain. Create a new cycle first before deleting this one.');
            return;
        }

        const activeCycle = getActiveCycle();
        const confirmed = confirm(`Delete cycle "${activeCycle.name}" and all its entries? This cannot be undone.`);
        if (!confirmed) return;

        appData.cycles = appData.cycles.filter(c => c.id !== activeCycle.id);
        appData.activeCycleId = appData.cycles[0].id;
        saveData();
        renderAll();
    });

    // Save Daily Entry
    document.getElementById('entryForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const cycle = getActiveCycle();
        const maxDays = Math.min(31, cycle.maxDays || 31);

        const day = parseInt(document.getElementById('entryDay').value, 10);
        const date = document.getElementById('entryDate').value;
        const type = document.getElementById('entryType').value;
        const amount = parseFloat(document.getElementById('entryAmount').value);
        const note = document.getElementById('entryNote').value.trim() || '-';

        if (day < 1 || day > maxDays) {
            alert(`Day must be between 1 and ${maxDays} for this cycle.`);
            return;
        }

        cycle.entries.push({
            id: 'ent-' + Date.now(),
            day,
            date,
            type,
            amount,
            note
        });

        cycle.entries.sort((a, b) => a.day - b.day);
        saveData();

        document.getElementById('entryAmount').value = '';
        document.getElementById('entryNote').value = '';
        if (day < maxDays) {
            document.getElementById('entryDay').value = day + 1;
        }

        renderAll();
    });

    // History Filters
    document.getElementById('filterScope').addEventListener('change', renderEntriesTable);
    document.getElementById('filterMonth').addEventListener('change', renderEntriesTable);
    document.getElementById('filterYear').addEventListener('change', renderEntriesTable);

    // Chart Filters
    document.getElementById('chartMonthFilter').addEventListener('change', renderChart);
    document.getElementById('chartYearFilter').addEventListener('change', renderChart);

    // Chart Mode Tabs
    document.getElementById('tabMonthly').addEventListener('click', () => {
        currentChartMode = 'monthly';
        document.getElementById('tabMonthly').classList.add('active');
        document.getElementById('tabYearly').classList.remove('active');
        document.getElementById('chartMonthFilter').classList.remove('hidden');
        document.getElementById('chartYearFilter').classList.add('hidden');
        renderChart();
    });

    document.getElementById('tabYearly').addEventListener('click', () => {
        currentChartMode = 'yearly';
        document.getElementById('tabYearly').classList.add('active');
        document.getElementById('tabMonthly').classList.remove('active');
        document.getElementById('chartYearFilter').classList.remove('hidden');
        document.getElementById('chartMonthFilter').classList.add('hidden');
        renderChart();
    });

    // Goal Modal
    document.getElementById('addGoalBtn').addEventListener('click', () => {
        document.getElementById('goalModal').classList.remove('hidden');
    });

    document.getElementById('goalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('goalName').value.trim();
        const target = parseFloat(document.getElementById('goalTarget').value);
        const initial = parseFloat(document.getElementById('goalInitial').value) || 0;

        appData.goals.push({
            id: 'goal-' + Date.now(),
            name,
            current: initial,
            target
        });

        saveData();
        document.getElementById('goalForm').reset();
        document.getElementById('goalModal').classList.add('hidden');
        renderGoals();
    });

    // Close Modals
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        });
    });

    // Export CSV
    document.getElementById('exportCsvBtn').addEventListener('click', exportFilteredToCSV);
}

function renderAll() {
    renderCycleDropdown();
    populateYearDropdowns();
    renderDashboardStats();
    renderEntriesTable();
    renderGoals();
    renderChart();
}

function renderCycleDropdown() {
    const select = document.getElementById('cycleSelect');
    select.innerHTML = '';
    appData.cycles.forEach(cycle => {
        const opt = document.createElement('option');
        opt.value = cycle.id;
        const days = Math.min(31, cycle.maxDays || 31);
        opt.textContent = `${cycle.name} (${days}d)`;
        if (cycle.id === appData.activeCycleId) opt.selected = true;
        select.appendChild(opt);
    });
}

function populateYearDropdowns() {
    const years = getAvailableYears();
    const tableYearSelect = document.getElementById('filterYear');
    const chartYearSelect = document.getElementById('chartYearFilter');

    const prevTableYear = tableYearSelect.value;
    const prevChartYear = chartYearSelect.value;

    tableYearSelect.innerHTML = `<option value="ALL">All Years</option>`;
    chartYearSelect.innerHTML = '';

    years.forEach(y => {
        const opt1 = document.createElement('option');
        opt1.value = y;
        opt1.textContent = `Year ${y}`;
        tableYearSelect.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = y;
        opt2.textContent = `Year ${y}`;
        chartYearSelect.appendChild(opt2);
    });

    if (prevTableYear && Array.from(tableYearSelect.options).some(o => o.value === prevTableYear)) {
        tableYearSelect.value = prevTableYear;
    }

    if (prevChartYear && Array.from(chartYearSelect.options).some(o => o.value === prevChartYear)) {
        chartYearSelect.value = prevChartYear;
    } else {
        chartYearSelect.value = new Date().getFullYear().toString();
    }
}

function renderDashboardStats() {
    const cycle = getActiveCycle();
    const maxDays = Math.min(31, cycle.maxDays || 31);
    const creditBudget = cycle.creditBudget ?? 0;

    document.getElementById('activeCycleName').textContent = cycle.name;

    const dayInput = document.getElementById('entryDay');
    dayInput.max = 31;

    let totalIn = 0;
    let totalOut = 0;
    const uniqueDays = new Set();

    cycle.entries.forEach(entry => {
        uniqueDays.add(entry.day);
        if (entry.type === 'IN') totalIn += entry.amount;
        else totalOut += entry.amount;
    });

    const netBalance = totalIn - totalOut;
    const daysCount = Math.min(maxDays, uniqueDays.size);

    const creditRemaining = creditBudget - totalOut;
    const creditUsedPct = creditBudget > 0 ? Math.min(100, (totalOut / creditBudget) * 100) : 0;

    const nextDay = daysCount < maxDays ? daysCount + 1 : maxDays;
    if (!dayInput.value || parseInt(dayInput.value, 10) > 31) {
        dayInput.value = nextDay;
    }

    document.getElementById('totalInText').textContent = formatRM(totalIn);
    document.getElementById('totalOutText').textContent = formatRM(totalOut);
    document.getElementById('netBalanceText').textContent = formatRM(netBalance);
    document.getElementById('cycleProgressText').textContent = `${daysCount} / ${maxDays} Days`;

    const creditBudgetEl = document.getElementById('creditBudgetText');
    const creditRemainingEl = document.getElementById('creditRemainingText');
    const creditUsedEl = document.getElementById('creditUsedText');
    const creditUsedPctEl = document.getElementById('creditUsedPercentText');
    const creditRingEl = document.getElementById('creditProgressRing');

    if (creditBudgetEl) creditBudgetEl.textContent = formatRM(creditBudget);
    if (creditUsedEl) creditUsedEl.textContent = formatRM(totalOut);
    if (creditRemainingEl) {
        creditRemainingEl.textContent = formatRM(creditRemaining);
        creditRemainingEl.classList.toggle('text-rose', creditBudget > 0 && creditRemaining < 0);
    }
    if (creditUsedPctEl) {
        const displayPct = creditBudget > 0 ? Math.round((totalOut / creditBudget) * 100) : 0;
        creditUsedPctEl.textContent = `${displayPct}% used`;
    }
    if (creditRingEl) {
        const circumference = 2 * Math.PI * 50; // r = 50 => ~314.16
        const offset = circumference * (1 - creditUsedPct / 100);
        creditRingEl.style.strokeDasharray = `${circumference}`;
        creditRingEl.style.strokeDashoffset = `${offset}`;
        creditRingEl.classList.toggle('over-limit', creditBudget > 0 && totalOut > creditBudget);
    }

    const alertBox = document.getElementById('cycleAlert');
    const statusBadge = document.getElementById('cycleStatusBadge');

    const alerts = [];
    if (daysCount >= maxDays || cycle.entries.some(e => e.day === maxDays)) {
        statusBadge.innerHTML = `<span class="dot"></span> Status: Completed (${maxDays} Days)`;
        alerts.push(`🎉 <strong>Cycle Complete!</strong> Cycle <em>"${cycle.name}"</em> has reached ${maxDays} days with a net balance of <strong>${formatRM(netBalance)}</strong>.`);
    } else {
        statusBadge.innerHTML = `<span class="dot"></span> Status: Active (${maxDays} Days)`;
    }

    if (creditBudget > 0 && totalOut > creditBudget) {
        alerts.push(`⚠️ <strong>Credit Exceeded!</strong> Expenses (<strong>${formatRM(totalOut)}</strong>) exceeded your credit budget of <strong>${formatRM(creditBudget)}</strong> by <strong>${formatRM(totalOut - creditBudget)}</strong>.`);
    }

    if (alerts.length > 0) {
        alertBox.classList.remove('hidden');
        alertBox.innerHTML = alerts.join('<br>');
    } else {
        alertBox.classList.add('hidden');
    }
}

function getFilteredEntries() {
    const scope = document.getElementById('filterScope').value;
    const selectedMonth = document.getElementById('filterMonth').value;
    const selectedYear = document.getElementById('filterYear').value;

    let pool = [];
    if (scope === 'cycle') {
        const activeCycle = getActiveCycle();
        pool = activeCycle.entries.map(e => ({ ...e, cycleId: activeCycle.id }));
    } else {
        appData.cycles.forEach(c => {
            c.entries.forEach(e => {
                pool.push({ ...e, cycleId: c.id, cycleName: c.name });
            });
        });
    }

    return pool.filter(entry => {
        const d = new Date(entry.date);
        const matchMonth = selectedMonth === 'ALL' || d.getMonth() === parseInt(selectedMonth, 10);
        const matchYear = selectedYear === 'ALL' || d.getFullYear() === parseInt(selectedYear, 10);
        return matchMonth && matchYear;
    });
}

function renderEntriesTable() {
    const filtered = getFilteredEntries();
    const tbody = document.getElementById('entriesTableBody');
    const summaryEl = document.getElementById('filterSummary');
    tbody.innerHTML = '';

    let sumIn = 0;
    let sumOut = 0;
    filtered.forEach(e => {
        if (e.type === 'IN') sumIn += e.amount;
        else sumOut += e.amount;
    });

    summaryEl.innerHTML = `
        <span><strong>${filtered.length}</strong> records found</span>
        <span>In: <strong class="text-emerald">${formatRM(sumIn)}</strong> | Out: <strong class="text-rose">${formatRM(sumOut)}</strong></span>
    `;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b; padding: 20px;">No records match this month/year filter.</td></tr>`;
        return;
    }

    filtered.forEach(entry => {
        const tr = document.createElement('tr');
        const isIncome = entry.type === 'IN';
        tr.innerHTML = `
            <td><span class="badge-day">D-${entry.day}</span></td>
            <td>${entry.date}</td>
            <td>${entry.note}</td>
            <td class="${isIncome ? 'text-emerald' : 'text-rose'}" style="font-weight:700;">
                ${isIncome ? '+' : '-'} ${formatRM(entry.amount)}
            </td>
            <td style="text-align:right;">
                <button class="delete-btn" onclick="deleteEntry('${entry.cycleId}', '${entry.id}')" title="Delete Entry">✕</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteEntry(cycleId, entryId) {
    const cycle = appData.cycles.find(c => c.id === cycleId);
    if (!cycle) return;
    cycle.entries = cycle.entries.filter(e => e.id !== entryId);
    saveData();
    renderAll();
}

function renderGoals() {
    const container = document.getElementById('goalsList');
    container.innerHTML = '';

    if (appData.goals.length === 0) {
        container.innerHTML = `<p class="small-muted">No savings goals yet. Click "+ New Goal" to start.</p>`;
        return;
    }

    appData.goals.forEach(goal => {
        const percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
        const remaining = Math.max(0, goal.target - goal.current);
        const etaDays = remaining > 0 ? Math.ceil(remaining / 10) : 0;

        const div = document.createElement('div');
        div.className = 'goal-item';
        div.innerHTML = `
            <div class="goal-top">
                <span class="goal-title">${goal.name}</span>
                <span class="goal-badge">${percent}%</span>
            </div>
            <div class="goal-numbers">
                ${formatRM(goal.current)} <span>/ ${formatRM(goal.target)}</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${percent}%"></div>
            </div>
            <div class="goal-footer">
                <span class="goal-eta">${remaining > 0 ? `Remaining ${formatRM(remaining)} (~${etaDays}d)` : 'Completed! 🎉'}</span>
                <div class="goal-actions">
                    <button class="btn btn-primary btn-sm" onclick="updateGoalAmount('${goal.id}')">+ Deposit</button>
                    <button class="btn btn-outline btn-sm" onclick="deleteGoal('${goal.id}')">Delete</button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function updateGoalAmount(goalId) {
    const goal = appData.goals.find(g => g.id === goalId);
    if (!goal) return;

    const input = prompt(`Enter amount (RM) to add to "${goal.name}":`, '10');
    if (input === null) return;

    const addAmount = parseFloat(input);
    if (!isNaN(addAmount) && addAmount > 0) {
        goal.current += addAmount;
        saveData();
        renderGoals();
    } else {
        alert('Please enter a valid number.');
    }
}

function deleteGoal(goalId) {
    if (!confirm('Delete this savings goal?')) return;
    appData.goals = appData.goals.filter(g => g.id !== goalId);
    saveData();
    renderGoals();
}

function renderChart() {
    const ctx = document.getElementById('moneyChart').getContext('2d');
    const chartSubtitle = document.getElementById('chartSubtitle');
    if (moneyChart) {
        moneyChart.destroy();
    }

    const gradientIn = ctx.createLinearGradient(0, 0, 0, 280);
    gradientIn.addColorStop(0, 'rgba(79, 70, 229, 0.25)');
    gradientIn.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

    const gradientOut = ctx.createLinearGradient(0, 0, 0, 280);
    gradientOut.addColorStop(0, 'rgba(225, 29, 72, 0.20)');
    gradientOut.addColorStop(1, 'rgba(225, 29, 72, 0.0)');

    let labels = [];
    let dataIn = [];
    let dataOut = [];

    if (currentChartMode === 'monthly') {
        const monthFilter = document.getElementById('chartMonthFilter').value;

        if (monthFilter === 'CYCLE') {
            const cycle = getActiveCycle();
            const maxDays = Math.min(31, cycle.maxDays || 31);
            chartSubtitle.textContent = `Daily trend for cycle: ${cycle.name} (${maxDays} days)`;
            labels = Array.from({ length: maxDays }, (_, i) => `D${i + 1}`);
            dataIn = new Array(maxDays).fill(0);
            dataOut = new Array(maxDays).fill(0);

            cycle.entries.forEach(e => {
                if (e.day >= 1 && e.day <= maxDays) {
                    if (e.type === 'IN') dataIn[e.day - 1] += e.amount;
                    else dataOut[e.day - 1] += e.amount;
                }
            });
        } else {
            const selectedMonthIdx = parseInt(monthFilter, 10);
            const currentYear = parseInt(document.getElementById('chartYearFilter').value, 10) || new Date().getFullYear();
            const daysInMonth = new Date(currentYear, selectedMonthIdx + 1, 0).getDate();
            chartSubtitle.textContent = `Daily trend for ${MONTH_NAMES[selectedMonthIdx]} ${currentYear} (${daysInMonth} days)`;

            labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
            dataIn = new Array(daysInMonth).fill(0);
            dataOut = new Array(daysInMonth).fill(0);

            appData.cycles.forEach(cycle => {
                cycle.entries.forEach(e => {
                    const d = new Date(e.date);
                    if (d.getMonth() === selectedMonthIdx && d.getFullYear() === currentYear) {
                        const dayOfMonth = d.getDate() - 1;
                        if (dayOfMonth >= 0 && dayOfMonth < daysInMonth) {
                            if (e.type === 'IN') dataIn[dayOfMonth] += e.amount;
                            else dataOut[dayOfMonth] += e.amount;
                        }
                    }
                });
            });
        }
    } else {
        const selectedYear = parseInt(document.getElementById('chartYearFilter').value, 10) || new Date().getFullYear();
        chartSubtitle.textContent = `Monthly cash flow summary for ${selectedYear}`;

        labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        dataIn = new Array(12).fill(0);
        dataOut = new Array(12).fill(0);

        appData.cycles.forEach(cycle => {
            cycle.entries.forEach(e => {
                const entryDate = new Date(e.date);
                if (entryDate.getFullYear() === selectedYear) {
                    const m = entryDate.getMonth();
                    if (e.type === 'IN') dataIn[m] += e.amount;
                    else dataOut[m] += e.amount;
                }
            });
        });
    }

    moneyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Money In (RM)',
                    data: dataIn,
                    borderColor: '#4f46e5',
                    backgroundColor: gradientIn,
                    borderWidth: 2.5,
                    pointBackgroundColor: '#4f46e5',
                    pointRadius: 3,
                    pointHoverRadius: 5,
                    fill: true,
                    tension: 0.35
                },
                {
                    label: 'Money Out (RM)',
                    data: dataOut,
                    borderColor: '#e11d48',
                    backgroundColor: gradientOut,
                    borderWidth: 2.5,
                    pointBackgroundColor: '#e11d48',
                    pointRadius: 3,
                    pointHoverRadius: 5,
                    fill: true,
                    tension: 0.35
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8,
                        font: { family: 'Plus Jakarta Sans', weight: '600', size: 12 }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { family: 'Plus Jakarta Sans', size: 11 } }
                },
                y: {
                    beginAtZero: true,
                    border: { display: false },
                    grid: { color: '#f1f5f9' },
                    ticks: { font: { family: 'Plus Jakarta Sans', size: 11 } }
                }
            }
        }
    });
}

function exportFilteredToCSV() {
    const filtered = getFilteredEntries();
    if (filtered.length === 0) {
        alert('No records to export for the current filter.');
        return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,Day,Date,Type,Amount (RM),Note\n';
    filtered.forEach(e => {
        csvContent += `${e.day},${e.date},${e.type},${e.amount.toFixed(2)},"${e.note}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MoneyFlow_Records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
