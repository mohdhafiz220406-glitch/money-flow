const STORAGE_KEY = 'money_flow_saas_v2';

// Data Permulaan (Default)
let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    activeCycleId: 'cycle-1',
    cycles: [
        {
            id: 'cycle-1',
            name: 'Kitaran Pertama (30 Hari)',
            entries: []
        }
    ],
    goals: [
        {
            id: 'goal-1',
            name: 'Basikal',
            current: 20,
            target: 400
        }
    ]
};

let moneyChart = null;
let currentChartMode = 'monthly'; // 'monthly' atau 'yearly'

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function getActiveCycle() {
    return appData.cycles.find(c => c.id === appData.activeCycleId) || appData.cycles[0];
}

function formatRM(amount) {
    return 'RM ' + parseFloat(amount).toFixed(2);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('entryDate').valueAsDate = new Date();
    setupEventListeners();
    renderAll();
});

function setupEventListeners() {
    // Tukar Kitaran
    document.getElementById('cycleSelect').addEventListener('change', (e) => {
        appData.activeCycleId = e.target.value;
        saveData();
        renderAll();
    });

    // Modal Kitaran Baru
    document.getElementById('newCycleBtn').addEventListener('click', () => {
        document.getElementById('cycleModal').classList.remove('hidden');
    });

    document.getElementById('cycleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('manualCycleName').value.trim();
        if (!nameInput) return;

        const newCycle = {
            id: 'cycle-' + Date.now(),
            name: nameInput,
            entries: []
        };

        appData.cycles.push(newCycle);
        appData.activeCycleId = newCycle.id;
        saveData();

        document.getElementById('manualCycleName').value = '';
        document.getElementById('cycleModal').classList.add('hidden');
        renderAll();
    });

    // Simpan Rekod Harian
    document.getElementById('entryForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const cycle = getActiveCycle();

        const day = parseInt(document.getElementById('entryDay').value);
        const date = document.getElementById('entryDate').value;
        const type = document.getElementById('entryType').value;
        const amount = parseFloat(document.getElementById('entryAmount').value);
        const note = document.getElementById('entryNote').value.trim() || '-';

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
        if (day < 30) {
            document.getElementById('entryDay').value = day + 1;
        }

        renderAll();
    });

    // Modal Target Tabung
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

    // Tutup Modal
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        });
    });

    // Tab Graf Garis (Sebulan vs Setahun)
    document.getElementById('tabMonthly').addEventListener('click', () => {
        currentChartMode = 'monthly';
        document.getElementById('tabMonthly').classList.add('active');
        document.getElementById('tabYearly').classList.remove('active');
        renderChart();
    });

    document.getElementById('tabYearly').addEventListener('click', () => {
        currentChartMode = 'yearly';
        document.getElementById('tabYearly').classList.add('active');
        document.getElementById('tabMonthly').classList.remove('active');
        renderChart();
    });

    // Eksport CSV
    document.getElementById('exportCsvBtn').addEventListener('click', exportCycleToCSV);
}

function renderAll() {
    renderCycleDropdown();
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
        opt.textContent = cycle.name;
        if (cycle.id === appData.activeCycleId) opt.selected = true;
        select.appendChild(opt);
    });
}

function renderDashboardStats() {
    const cycle = getActiveCycle();
    document.getElementById('activeCycleName').textContent = cycle.name;

    let totalIn = 0;
    let totalOut = 0;
    const uniqueDays = new Set();

    cycle.entries.forEach(entry => {
        uniqueDays.add(entry.day);
        if (entry.type === 'IN') totalIn += entry.amount;
        else totalOut += entry.amount;
    });

    const netBalance = totalIn - totalOut;
    const daysCount = uniqueDays.size;

    const nextDay = daysCount < 30 ? daysCount + 1 : 30;
    if (!document.getElementById('entryDay').value) {
        document.getElementById('entryDay').value = nextDay;
    }

    document.getElementById('totalInText').textContent = formatRM(totalIn);
    document.getElementById('totalOutText').textContent = formatRM(totalOut);
    document.getElementById('netBalanceText').textContent = formatRM(netBalance);
    document.getElementById('cycleProgressText').textContent = `${daysCount} / 30 Hari`;

    const alertBox = document.getElementById('cycleAlert');
    const statusBadge = document.getElementById('cycleStatusBadge');

    if (daysCount >= 30 || cycle.entries.some(e => e.day === 30)) {
        statusBadge.innerHTML = `<span class="dot"></span> Status: Selesai (30 Hari)`;
        alertBox.classList.remove('hidden');
        alertBox.innerHTML = `🎉 <strong>Kiraan Sebulan Lengkap!</strong> Kitaran <em>"${cycle.name}"</em> telah mencapai 30 hari dengan baki bersih automatik sebanyak <strong>${formatRM(netBalance)}</strong>.`;
    } else {
        statusBadge.innerHTML = `<span class="dot"></span> Status: Aktif`;
        alertBox.classList.add('hidden');
    }
}

function renderEntriesTable() {
    const cycle = getActiveCycle();
    const tbody = document.getElementById('entriesTableBody');
    tbody.innerHTML = '';

    if (cycle.entries.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b; padding: 20px;">Tiada rekod lagi untuk kitaran ini.</td></tr>`;
        return;
    }

    cycle.entries.forEach(entry => {
        const tr = document.createElement('tr');
        const isIncome = entry.type === 'IN';
        tr.innerHTML = `
            <td><span class="badge-day">H-${entry.day}</span></td>
            <td>${entry.date}</td>
            <td>${entry.note}</td>
            <td class="${isIncome ? 'text-emerald' : 'text-rose'}" style="font-weight:700;">
                ${isIncome ? '+' : '-'} ${formatRM(entry.amount)}
            </td>
            <td style="text-align:right;">
                <button class="delete-btn" onclick="deleteEntry('${entry.id}')" title="Padam Rekod">✕</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteEntry(entryId) {
    const cycle = getActiveCycle();
    cycle.entries = cycle.entries.filter(e => e.id !== entryId);
    saveData();
    renderAll();
}

function renderGoals() {
    const container = document.getElementById('goalsList');
    container.innerHTML = '';

    if (appData.goals.length === 0) {
        container.innerHTML = `<p class="small-muted">Belum ada target tabung. Klik "+ Tabung Baru" untuk mula.</p>`;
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
                <span class="goal-eta">${remaining > 0 ? `Baki ${formatRM(remaining)} (~${etaDays}h)` : 'Tercapai! 🎉'}</span>
                <div class="goal-actions">
                    <button class="btn btn-primary btn-sm" onclick="updateGoalAmount('${goal.id}')">+ Simpan</button>
                    <button class="btn btn-outline btn-sm" onclick="deleteGoal('${goal.id}')">Padam</button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function updateGoalAmount(goalId) {
    const goal = appData.goals.find(g => g.id === goalId);
    if (!goal) return;

    const input = prompt(`Masukkan jumlah (RM) untuk ditambah ke tabung "${goal.name}":`, "10");
    if (input === null) return;

    const addAmount = parseFloat(input);
    if (!isNaN(addAmount) && addAmount > 0) {
        goal.current += addAmount;
        saveData();
        renderGoals();
    } else {
        alert("Sila masukkan angka yang sah.");
    }
}

function deleteGoal(goalId) {
    if (!confirm("Padam target tabung ini?")) return;
    appData.goals = appData.goals.filter(g => g.id !== goalId);
    saveData();
    renderGoals();
}

// Graf Garis (Line Chart) untuk Kedua-dua Sebulan & Setahun
function renderChart() {
    const ctx = document.getElementById('moneyChart').getContext('2d');
    if (moneyChart) {
        moneyChart.destroy();
    }

    // Kecerunan (Gradient) Moden di bawah garisan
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
        const cycle = getActiveCycle();
        labels = Array.from({ length: 30 }, (_, i) => `H${i + 1}`);
        dataIn = new Array(30).fill(0);
        dataOut = new Array(30).fill(0);

        cycle.entries.forEach(e => {
            if (e.day >= 1 && e.day <= 30) {
                if (e.type === 'IN') dataIn[e.day - 1] += e.amount;
                else dataOut[e.day - 1] += e.amount;
            }
        });
    } else {
        const currentYear = new Date().getFullYear();
        labels = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
        dataIn = new Array(12).fill(0);
        dataOut = new Array(12).fill(0);

        appData.cycles.forEach(cycle => {
            cycle.entries.forEach(e => {
                const entryDate = new Date(e.date);
                if (entryDate.getFullYear() === currentYear) {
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
                    label: 'Duit Masuk (RM)',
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
                    label: 'Duit Keluar (RM)',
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

function exportCycleToCSV() {
    const cycle = getActiveCycle();
    if (cycle.entries.length === 0) {
        alert("Tiada data untuk dieksport.");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,Hari,Tarikh,Jenis,Jumlah (RM),Catatan\n";
    cycle.entries.forEach(e => {
        csvContent += `${e.day},${e.date},${e.type},${e.amount.toFixed(2)},"${e.note}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${cycle.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}