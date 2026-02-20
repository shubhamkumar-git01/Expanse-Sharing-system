const express = require('express');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3000;
const DATA_FILE = './data.json';

app.get('/', (req, res) => {
    res.send('Expense Sharing Backend Running');
});

const DATA_FILE_PATH = './data.json';

function readData() {
    const raw = fs.readFileSync(DATA_FILE_PATH);
    return JSON.parse(raw);
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2));
}

app.post('/members', (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).send('Name is required');
    }

    const data = readData();

    // Prevent duplicate names
    if (data.members.includes(name)) {
        return res.status(400).send('Member already exists');
    }

    data.members.push(name);
    writeData(data);

    res.send('Member added successfully');
});

app.post('/expenses', (req, res) => {
    const { paidBy, amount, description } = req.body;

    if (!paidBy || !amount) {
        return res.status(400).send('paidBy and amount are required');
    }

    const data = readData();

    if (!data.members.includes(paidBy)) {
        return res.status(400).send('Payer must be a valid member');
    }

    const expense = {
        paidBy,
        amount: Number(amount),
        description: description || ''
    };

    data.expenses.push(expense);
    writeData(data);

    res.send('Expense added successfully');
});


app.get('/members', (req, res) => {
    const data = readData();
    res.json(data.members);
});

app.post('/expenses', (req, res) => {
    const { paidBy, amount, description } = req.body;

    if (!paidBy || !amount) {
        return res.status(400).send('paidBy and amount are required');
    }

    const data = readData();

    if (!data.members.includes(paidBy)) {
        return res.status(400).send('Payer must be a valid member');
    }

    const expense = {
        paidBy,
        amount: Number(amount),
        description: description || ''
    };

    data.expenses.push(expense);
    writeData(data);

    res.send('Expense added successfully');
});

app.get('/expenses', (req, res) => {
    const data = readData();
    res.json(data.expenses);
});

function calculateDebts(data) {
    const members = data.members;
    const expenses = data.expenses;

    // Create balance sheet
    const balance = {};

    members.forEach(m => balance[m] = 0);

    expenses.forEach(exp => {
        const share = exp.amount / members.length;

        members.forEach(m => {
            if (m !== exp.paidBy) {
                balance[m] -= share;
                balance[exp.paidBy] += share;
            }
        });
    });

    // Convert balances into pair-wise debts
    const creditors = [];
    const debtors = [];

    for (let person in balance) {
        if (balance[person] > 0) creditors.push({ name: person, amount: balance[person] });
        if (balance[person] < 0) debtors.push({ name: person, amount: -balance[person] });
    }

    const settlements = [];

    let i = 0, j = 0;

    while (i < debtors.length && j < creditors.length) {
        const debt = Math.min(debtors[i].amount, creditors[j].amount);

        settlements.push({
            from: debtors[i].name,
            to: creditors[j].name,
            amount: Number(debt.toFixed(2))
        });

        debtors[i].amount -= debt;
        creditors[j].amount -= debt;

        if (debtors[i].amount === 0) i++;
        if (creditors[j].amount === 0) j++;
    }

    return settlements;
}

app.get('/debts', (req, res) => {
    const data = readData();
    const debts = calculateDebts(data);
    res.json(debts);
});

function calculateDebts(data) {
    const members = data.members;
    const expenses = data.expenses;

    const balance = {};

    // Initialize balances
    members.forEach(m => balance[m] = 0);

    // Process each expense
    expenses.forEach(exp => {
        const share = exp.amount / members.length;

        members.forEach(m => {
            if (m !== exp.paidBy) {
                balance[m] -= share;
                balance[exp.paidBy] += share;
            }
        });
    });

    // Separate creditors and debtors
    const creditors = [];
    const debtors = [];

    for (let person in balance) {
        if (balance[person] > 0) creditors.push({ name: person, amount: balance[person] });
        if (balance[person] < 0) debtors.push({ name: person, amount: -balance[person] });
    }

    // Settle debts pair-wise
    const settlements = [];
    let i = 0, j = 0;

    while (i < debtors.length && j < creditors.length) {
        const amt = Math.min(debtors[i].amount, creditors[j].amount);

        settlements.push({
            from: debtors[i].name,
            to: creditors[j].name,
            amount: Number(amt.toFixed(2))
        });

        debtors[i].amount -= amt;
        creditors[j].amount -= amt;

        if (debtors[i].amount === 0) i++;
        if (creditors[j].amount === 0) j++;
    }

    return settlements;
}

app.get('/debts', (req, res) => {
    const data = readData();
    const debts = calculateDebts(data);
    res.json(debts);
});

app.get('/transactions', (req, res) => {
    const data = readData();
    res.json(data.expenses);
});



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
