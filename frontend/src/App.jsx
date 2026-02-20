import { useEffect, useState } from 'react';

function App() {
  const [members, setMembers] = useState([]);
  const [name, setName] = useState('');

  const [paidBy, setPaidBy] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const [debts, setDebts] = useState([]);

  // Fetch Members
  const fetchMembers = async () => {
    const res = await fetch('http://localhost:3000/members');
    const data = await res.json();
    setMembers(data);
  };

  // Fetch Debts
  const fetchDebts = async () => {
    const res = await fetch('http://localhost:3000/debts');
    const data = await res.json();
    setDebts(data);
  };

  useEffect(() => {
    fetchMembers();
    fetchDebts();
  }, []);

  // Add Member
  const addMember = async () => {
    if (!name) return;

    await fetch('http://localhost:3000/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });

    setName('');
    fetchMembers();
  };

  // Add Expense
  const addExpense = async () => {
    if (!paidBy || !amount) return;

    await fetch('http://localhost:3000/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paidBy,
        amount,
        description
      })
    });

    setAmount('');
    setDescription('');
    fetchDebts();
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Expense Sharing System</h1>

      {/* Add Member */}
      <h2>Add Member</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter name"
      />
      <button onClick={addMember}>Add</button>

      {/* Members List */}
      <h2>Members</h2>
      <ul>
        {members.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>

      {/* Add Expense */}
      <h2>Add Expense</h2>

      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        <option value="">Select Payer</option>
        {members.map((m, i) => (
          <option key={i} value={m}>{m}</option>
        ))}
      </select>

      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <input
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button onClick={addExpense}>Add Expense</button>

      {/* Debts Dashboard */}
      <h2>Debts</h2>

      {debts.length === 0 ? (
        <p>All settled 🎉</p>
      ) : (
        <ul>
          {debts.map((d, i) => (
            <li key={i}>
              <span style={{ color: 'red' }}>{d.from}</span>
              {" owes "}
              <span style={{ color: 'green' }}>{d.to}</span>
              {" ₹"}{d.amount}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
