import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { PageHeader, Card, Stat, Badge, Empty, feeRows, formatDate, money } from '../components/ui.jsx';

export default function Fees() {
  const { user } = useApp();
  return user.role === 'admin' ? <AllFees /> : <MyFees />;
}

const total = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
const overall = (rows) =>
  !total(rows, 'balance') ? 'Paid' : rows.some((r) => r.status === 'Overdue') ? 'Overdue' : rows.some((r) => r.status === 'Partial') ? 'Partial' : 'Due';

function TermTable({ rows, onPay }) {
  return (
    <div className="table-responsive">
      <table className="table">
        <thead><tr><th>Term</th><th>Due date</th><th>Fee</th><th>Paid</th><th>Balance</th><th>Status</th>{onPay && <th />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td><td className="text-nowrap">{formatDate(r.due)}</td><td>{money(r.fee)}</td><td>{money(r.paid)}</td><td>{money(r.balance)}</td>
              <td><Badge value={r.status} /></td>
              {onPay && <td>{r.balance > 0 && <button className="btn btn-sm btn-primary text-nowrap" onClick={() => onPay(r)}>Record payment</button>}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaymentForm({ term, onSubmit, onCancel }) {
  const [amount, setAmount] = useState(term.balance);
  const ok = Number(amount) > 0 && Number(amount) <= term.balance;
  return (
    <form className="alert alert-light border d-flex flex-wrap align-items-center gap-2 mt-3 mb-0" noValidate
      onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit(Number(amount)); }}>
      <label htmlFor="amount" className="fw-semibold">Amount for {term.name}</label>
      <input id="amount" type="number" className={`form-control w-auto ${ok ? '' : 'is-invalid'}`} value={amount} onChange={(e) => setAmount(e.target.value)} />
      <button className="btn btn-primary" disabled={!ok}>Save payment</button>
      <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>
    </form>
  );
}

function AllFees() {
  const { students, classes, payments, recordPayment, notify } = useApp();
  const [q, setQ] = useState('');
  const [classId, setClassId] = useState('');
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState(null);
  const [term, setTerm] = useState(null);

  const all = students.map((s) => {
    const rows = feeRows(s, payments);
    return { ...s, rows, paid: total(rows, 'paid'), balance: total(rows, 'balance'), status: overall(rows) };
  });
  const list = all.filter(
    (s) => (!classId || s.classId === classId) && (!status || s.status === status) && `${s.name} ${s.id}`.toLowerCase().includes(q.toLowerCase())
  );
  const overdue = all.reduce((a, s) => a + total(s.rows.filter((r) => r.status === 'Overdue'), 'balance'), 0);

  return (
    <>
      <PageHeader title="Fee management" subtitle="Payment status and pending fees" />
      <div className="row g-3">
        <Stat icon="wallet2" label="Collected" value={money(total(all, 'paid'))} tone="success" />
        <Stat icon="hourglass" label="Pending" value={money(total(all, 'balance'))} tone="warning" />
        <Stat icon="exclamation-triangle" label="Overdue" value={money(overdue)} tone="danger" />
        <Stat icon="people" label="Students with balance" value={all.filter((s) => s.balance).length} />
        <div className="col-12">
          <Card>
            <div className="row g-2 mb-3">
              <div className="col-md-6"><input type="search" className="form-control" aria-label="Search" placeholder="Search by name or ID" value={q} onChange={(e) => setQ(e.target.value)} /></div>
              <div className="col-6 col-md-3">
                <select className="form-select" aria-label="Class" value={classId} onChange={(e) => setClassId(e.target.value)}>
                  <option value="">All classes</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select className="form-select" aria-label="Payment status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">All statuses</option>{['Paid', 'Due', 'Partial', 'Overdue'].map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
            </div>
            <ul className="list-group list-group-flush">
              {list.map((s) => (
                <li key={s.id} className="list-group-item px-0">
                  <button className="btn w-100 text-start px-0 d-flex align-items-center gap-2 border-0" aria-expanded={openId === s.id}
                    onClick={() => { setOpenId(openId === s.id ? null : s.id); setTerm(null); }}>
                    <i className={`bi bi-chevron-${openId === s.id ? 'down' : 'right'}`} />
                    <span className="flex-grow-1 min-w-0"><strong>{s.name}</strong> <span className="small text-secondary">{s.id} · {s.classId}-{s.section}</span></span>
                    <span className="small text-nowrap">{money(s.balance)}</span>
                    <Badge value={s.status} />
                  </button>
                  {openId === s.id && (
                    <>
                      <TermTable rows={s.rows} onPay={setTerm} />
                      {term && (
                        <PaymentForm key={term.id} term={term} onCancel={() => setTerm(null)}
                          onSubmit={(amount) => { recordPayment(s.id, term.id, amount); setTerm(null); notify(`Payment of ${money(amount)} recorded`); }} />
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
            {!list.length && <Empty>No records match.</Empty>}
          </Card>
        </div>
      </div>
    </>
  );
}

function MyFees() {
  const { user, students, payments } = useApp();
  const me = students.find((s) => s.id === user.refId);
  if (!me) return <Empty />;
  const rows = feeRows(me, payments);
  return (
    <>
      <PageHeader title="My fees">
        <button className="btn btn-primary no-print" onClick={() => window.print()}><i className="bi bi-printer me-1" />Print statement</button>
      </PageHeader>
      <div className="row g-3">
        <Stat icon="receipt" label="Annual fee" value={money(total(rows, 'fee'))} />
        <Stat icon="wallet2" label="Paid" value={money(total(rows, 'paid'))} tone="success" />
        <Stat icon="hourglass" label="Pending" value={money(total(rows, 'balance'))} tone="danger" />
        <Stat icon="info-circle" label="Status" value={<Badge value={overall(rows)} />} tone="warning" />
        <div className="col-12"><Card title="Term-wise details"><TermTable rows={rows} /></Card></div>
      </div>
    </>
  );
}
