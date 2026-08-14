import { useState } from 'react';
import { CheckCircle, AlertCircle, Settings, RefreshCw, ExternalLink } from 'lucide-react';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, Toggle, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { CreditCard, TrendingUp, Zap } from 'lucide-react';

/* ─── Gateway definitions ─────────────────────────────────────────── */
const INIT_GATEWAYS = [
  {
    id: 'stripe',
    name: 'Stripe',
    status: 'Connected',
    transactions: 142,
    volume: 98400,
    lastSync: '2026-08-13T09:00:00',
    icon: '💳',
    color: '#635BFF',
    apiKey: 'sk_live_••••••••••••••••',
    keySecret: '',
    webhookUrl: 'https://vyanx.com/webhooks/stripe',
    mode: 'live',
    currency: 'USD',
    description: 'Cards, bank transfers, SEPA, BACS',
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    status: 'Connected',
    transactions: 56,
    volume: 34200,
    lastSync: '2026-08-13T08:15:00',
    icon: '₹',
    color: '#072654',
    apiKey: 'rzp_live_••••••••••',       // Key ID
    keySecret: '••••••••••••••••',        // Key Secret
    webhookUrl: 'https://vyanx.com/webhooks/razorpay',
    mode: 'live',
    currency: 'INR',
    description: 'UPI, cards, netbanking, wallets',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    status: 'Connected',
    transactions: 38,
    volume: 22800,
    lastSync: '2026-08-12T18:30:00',
    icon: '🅿️',
    color: '#003087',
    apiKey: 'AZ••••••••••••••••',
    keySecret: '',
    webhookUrl: 'https://vyanx.com/webhooks/paypal',
    mode: 'live',
    currency: 'USD',
    description: 'PayPal balance, cards, Pay Later',
  },
  {
    id: 'square',
    name: 'Square',
    status: 'Disconnected',
    transactions: 0,
    volume: 0,
    lastSync: null,
    icon: '⬛',
    color: '#3E4348',
    apiKey: '',
    keySecret: '',
    webhookUrl: '',
    mode: 'sandbox',
    currency: 'USD',
    description: 'POS & online card payments',
  },
];

/* ─── Transaction log ─────────────────────────────────────────────── */
const INIT_TXN_LOG = [
  { id: 'TXN-8801', athlete: 'Marcus Chen',        amount: 1100, method: 'Stripe',    date: '2026-08-01', status: 'Paid',    gateway: 'stripe' },
  { id: 'TXN-8802', athlete: 'Ethan Brooks',        amount: 1100, method: 'Razorpay', date: '2026-08-02', status: 'Paid',    gateway: 'razorpay' },
  { id: 'TXN-8803', athlete: 'Fatima Al-Rashid',    amount: 1100, method: 'Stripe',   date: '2026-08-01', status: 'Paid',    gateway: 'stripe' },
  { id: 'TXN-8804', athlete: 'Priya Patel',         amount: 320,  method: 'Razorpay', date: '2026-08-05', status: 'Paid',    gateway: 'razorpay' },
  { id: 'TXN-8805', athlete: 'Noah Williams',       amount: 320,  method: 'Razorpay', date: '2026-08-06', status: 'Paid',    gateway: 'razorpay' },
  { id: 'TXN-8806', athlete: 'Zara Hassan',         amount: 320,  method: 'Credit Card', date: '2026-08-08', status: 'Failed', gateway: 'stripe' },
  { id: 'TXN-8807', athlete: 'Diego Ramirez',       amount: 120,  method: 'Razorpay – UPI', date: '2026-08-09', status: 'Paid', gateway: 'razorpay' },
  { id: 'TXN-8808', athlete: 'Aisha Okonkwo',       amount: 120,  method: 'PayPal',   date: '2026-08-10', status: 'Paid',    gateway: 'paypal' },
  { id: 'TXN-8809', athlete: 'Carlos Vega',         amount: 120,  method: 'Razorpay – Netbanking', date: '2026-08-11', status: 'Paid', gateway: 'razorpay' },
  { id: 'TXN-8810', athlete: 'Tyler Johnson',       amount: 320,  method: null,       date: null,         status: 'Due',     gateway: null },
];

/* ─── Razorpay-specific modal fields ────────────────────────────────── */
const RazorpayFields = ({ form, setForm }) => {
  const f = (k) => ({ value: form[k] || '', onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });
  return (
    <>
      <div style={{ padding: 'var(--space-3)', background: 'rgba(7,38,84,0.12)', border: '1px solid rgba(7,38,84,0.35)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <span style={{ fontSize: '1.25rem' }}>₹</span>
        <div>
          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>Razorpay Integration</div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            UPI · Cards · Netbanking · Wallets · EMI · Pay Later
          </div>
        </div>
        <a
          href="https://dashboard.razorpay.com/app/keys"
          target="_blank"
          rel="noopener noreferrer"
          style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-xs)', color: 'var(--red-primary)', fontWeight: 600, textDecoration: 'none' }}
        >
          <ExternalLink size={12} /> Get Keys
        </a>
      </div>

      <FormRow>
        <InputField
          label="Key ID"
          name="rzp_key_id"
          placeholder="rzp_live_xxxxxxxxxxxx"
          hint="Found in Razorpay Dashboard → Settings → API Keys"
          {...f('apiKey')}
        />
        <InputField
          label="Key Secret"
          name="rzp_key_secret"
          type="password"
          placeholder="••••••••••••••••••••••••"
          hint="Generated alongside your Key ID — never share this"
          {...f('keySecret')}
        />
      </FormRow>

      <InputField
        label="Webhook URL"
        name="rzp_webhook"
        placeholder="https://vyanx.com/webhooks/razorpay"
        hint="Add this in Razorpay Dashboard → Settings → Webhooks"
        {...f('webhookUrl')}
      />

      <FormRow>
        <SelectField
          label="Mode"
          name="rzp_mode"
          options={[{ value: 'live', label: 'Live (Production)' }, { value: 'test', label: 'Test (Sandbox)' }]}
          value={form.mode || 'live'}
          onChange={e => setForm(p => ({ ...p, mode: e.target.value }))}
          hint="Use Test mode for development only"
        />
        <SelectField
          label="Settlement Currency"
          name="rzp_currency"
          options={['INR', 'USD', 'EUR', 'GBP', 'SGD', 'AED']}
          value={form.currency || 'INR'}
          onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}
        />
      </FormRow>

      <div style={{ padding: 'var(--space-3)', background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        <strong style={{ color: 'var(--text-primary)' }}>Supported payment methods:</strong><br />
        UPI (Google Pay, PhonePe, Paytm) · Debit / Credit Cards · Netbanking (50+ banks) · Wallets · EMI · Pay Later
      </div>
    </>
  );
};

/* ─── Generic gateway modal fields ─────────────────────────────────── */
const GenericFields = ({ gateway, form, setForm }) => {
  const f = (k) => ({ value: form[k] || '', onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });
  return (
    <>
      <InputField
        label="API Key / Secret Key"
        name="apiKey"
        type="password"
        placeholder="Enter your API key..."
        hint="Your secret key from the payment provider dashboard"
        {...f('apiKey')}
      />
      <InputField
        label="Webhook URL"
        name="webhookUrl"
        placeholder="https://vyanx.com/webhooks/..."
        hint="Register this URL in your payment provider settings"
        {...f('webhookUrl')}
      />
    </>
  );
};

/* ─── Gateway status icon ─────────────────────────────────────────── */
const GatewayStatusIcon = ({ status }) =>
  status === 'Connected'
    ? <CheckCircle size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
    : <AlertCircle size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />;

/* ─── Page component ──────────────────────────────────────────────── */
const PaymentGatewayPage = () => {
  const toast = useToast();
  const [gateways, setGateways] = useState(INIT_GATEWAYS);
  const [txnLog]                = useState(INIT_TXN_LOG);
  const [configGateway, setConfigGateway] = useState(null);
  const [configForm, setConfigForm]       = useState({});
  const [txnFilter, setTxnFilter]         = useState('All');

  /* Open configure modal */
  const openConfigure = (gw) => {
    setConfigGateway(gw);
    setConfigForm({
      apiKey:     gw.apiKey,
      keySecret:  gw.keySecret,
      webhookUrl: gw.webhookUrl,
      mode:       gw.mode,
      currency:   gw.currency,
      enabled:    gw.status === 'Connected',
    });
  };

  /* Save configuration */
  const saveConfigure = () => {
    if (!configForm.apiKey?.trim()) {
      toast('API key is required', 'error');
      return;
    }
    setGateways(prev => prev.map(gw =>
      gw.id === configGateway.id
        ? {
            ...gw,
            apiKey:     configForm.apiKey,
            keySecret:  configForm.keySecret,
            webhookUrl: configForm.webhookUrl,
            mode:       configForm.mode,
            currency:   configForm.currency,
            status:     configForm.enabled ? 'Connected' : 'Disconnected',
            lastSync:   configForm.enabled ? new Date().toISOString() : gw.lastSync,
          }
        : gw
    ));
    toast(`${configGateway.name} configuration saved`, 'success');
    setConfigGateway(null);
  };

  /* Summary stats */
  const connectedCount  = gateways.filter(g => g.status === 'Connected').length;
  const totalVolume     = gateways.reduce((s, g) => s + g.volume, 0);
  const totalTxns       = gateways.reduce((s, g) => s + g.transactions, 0);

  /* Filtered transactions */
  const filteredTxns = txnFilter === 'All'
    ? txnLog
    : txnLog.filter(t => t.gateway === txnFilter);

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', width: '100%' }}>

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Payment Gateway</h1>
          <p className="page-subtitle">Manage payment integrations and transaction log</p>
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard label="Active Gateways"    value={connectedCount}          icon={<Zap size={18}/>}        iconColor="green" />
        <StatCard label="Total Transactions" value={totalTxns}               icon={<CreditCard size={18}/>} iconColor="blue" />
        <StatCard label="Total Volume"       value={formatCurrency(totalVolume)} icon={<TrendingUp size={18}/>} iconColor="red" delta="Aug 2026" />
      </div>

      {/* ── Gateway cards ── */}
      <div>
        <h2 className="section-title">Configured Payment Methods</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
          {gateways.map(gw => (
            <Card key={gw.id} hoverable>
              {/* Header row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 'var(--radius-lg)',
                    background: `${gw.color}22`,
                    border: `1px solid ${gw.color}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.25rem', flexShrink: 0,
                  }}>
                    {gw.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{gw.name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 1 }}>{gw.description}</div>
                  </div>
                </div>
                <GatewayStatusIcon status={gw.status} />
              </div>

              {/* Mode badge (only if not disconnected) */}
              {gw.status === 'Connected' && (
                <div style={{ marginBottom: 'var(--space-3)' }}>
                  <span style={{
                    fontSize: 'var(--text-xs)', fontWeight: 700,
                    padding: '2px 8px', borderRadius: 'var(--radius-full)',
                    background: gw.mode === 'live' ? 'var(--success-bg)' : 'var(--warning-bg)',
                    color: gw.mode === 'live' ? 'var(--success)' : 'var(--warning)',
                    border: `1px solid ${gw.mode === 'live' ? 'var(--success-border)' : 'var(--warning-border)'}`,
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>
                    {gw.mode === 'live' ? '● Live' : '● Test'}
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginLeft: 'var(--space-2)' }}>
                    {gw.currency}
                  </span>
                </div>
              )}

              {/* Stats */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
                {[
                  ['Status',       <StatusBadge status={gw.status} size="sm" />],
                  ['Transactions', gw.transactions],
                  ['Volume',       gw.volume > 0 ? formatCurrency(gw.volume) : '—'],
                  ['Last Sync',    gw.lastSync ? formatDateTime(gw.lastSync) : 'Never'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{k}</span>
                    {typeof v === 'object' ? v : (
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>{v}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Configure button */}
              <Button
                variant="secondary"
                size="sm"
                style={{ width: '100%' }}
                onClick={() => openConfigure(gw)}
              >
                <Settings size={13} />Configure
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Razorpay detail card ── */}
      {gateways.find(g => g.id === 'razorpay')?.status === 'Connected' && (
        <Card>
          <CardHeader
            title="Razorpay — Supported Payment Methods"
            subtitle="All active payment modes for Indian customers"
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-3)' }}>
            {[
              { label: 'UPI',         sub: 'GPay · PhonePe · Paytm', icon: '🔄', active: true },
              { label: 'Cards',       sub: 'Visa · Mastercard · Amex · Rupay', icon: '💳', active: true },
              { label: 'Netbanking',  sub: '50+ banks supported', icon: '🏦', active: true },
              { label: 'Wallets',     sub: 'Paytm · Mobikwik · FreeCharge', icon: '👛', active: true },
              { label: 'EMI',         sub: 'No-cost & standard EMI', icon: '📅', active: true },
              { label: 'Pay Later',   sub: 'LazyPay · Simpl · ICICI PayLater', icon: '⏳', active: true },
              { label: 'International', sub: 'USD · EUR · GBP and more', icon: '🌐', active: false },
              { label: 'Payout',      sub: 'Instant settlement', icon: '⚡', active: true },
            ].map(m => (
              <div key={m.label} style={{
                padding: 'var(--space-3)',
                background: m.active ? 'var(--bg-elevated)' : 'var(--bg-card)',
                border: `1px solid ${m.active ? 'var(--border-primary)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-md)',
                opacity: m.active ? 1 : 0.5,
                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
              }}>
                <span style={{ fontSize: '1.25rem' }}>{m.icon}</span>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {m.label}
                    {m.active && (
                      <span style={{ marginLeft: 4, color: 'var(--success)', fontSize: '0.6rem' }}>✓</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 1 }}>{m.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Transaction log ── */}
      <Card>
        <CardHeader
          title="Transaction Log"
          subtitle="Recent payment transactions across all gateways"
          action={
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              {['All', 'stripe', 'razorpay', 'paypal'].map(f => (
                <button
                  key={f}
                  className={`filter-pill ${txnFilter === f ? 'filter-pill--active' : ''}`}
                  onClick={() => setTxnFilter(f)}
                  style={{ textTransform: f === 'All' ? 'none' : 'capitalize' }}
                >
                  {f === 'All' ? 'All' : gateways.find(g => g.id === f)?.name || f}
                </button>
              ))}
            </div>
          }
        />
        <Table>
          <thead>
            <tr>
              <Th>Transaction ID</Th>
              <Th>Athlete</Th>
              <Th>Amount</Th>
              <Th>Payment Method</Th>
              <Th>Gateway</Th>
              <Th>Date</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {filteredTxns.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No transactions found.</td></tr>
            ) : filteredTxns.map(t => {
              const gw = gateways.find(g => g.id === t.gateway);
              return (
                <tr key={t.id}>
                  <Td>
                    <span style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      {t.id}
                    </span>
                  </Td>
                  <Td><AthleteCell name={t.athlete} /></Td>
                  <Td><span style={{ fontWeight: 700 }}>{formatCurrency(t.amount)}</span></Td>
                  <Td muted>{t.method || '—'}</Td>
                  <Td>
                    {gw ? (
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        fontSize: 'var(--text-xs)', fontWeight: 600,
                        padding: '2px 8px', borderRadius: 'var(--radius-full)',
                        background: `${gw.color}18`,
                        border: `1px solid ${gw.color}33`,
                        color: 'var(--text-primary)',
                      }}>
                        <span style={{ fontSize: '0.75rem' }}>{gw.icon}</span>
                        {gw.name}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>—</span>
                    )}
                  </Td>
                  <Td muted>{t.date || '—'}</Td>
                  <Td><StatusBadge status={t.status} showDot /></Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>

      {/* ── Configure Modal ── */}
      {configGateway && (
        <Modal
          isOpen={!!configGateway}
          onClose={() => setConfigGateway(null)}
          title={`Configure ${configGateway.name}`}
          size="lg"
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfigGateway(null)}>Cancel</Button>
              <Button onClick={saveConfigure}><RefreshCw size={13} />Save Configuration</Button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Enable / Disable toggle */}
            <Toggle
              name="gwEnabled"
              label={`${configGateway.name} integration enabled`}
              checked={!!configForm.enabled}
              onChange={e => setConfigForm(p => ({ ...p, enabled: e.target.checked }))}
            />

            {/* Razorpay gets its own tailored fields; everyone else gets generic */}
            {configGateway.id === 'razorpay' ? (
              <RazorpayFields form={configForm} setForm={setConfigForm} />
            ) : (
              <GenericFields gateway={configGateway} form={configForm} setForm={setConfigForm} />
            )}

            {/* Disabled warning */}
            {!configForm.enabled && (
              <div style={{
                padding: 'var(--space-3)',
                background: 'var(--warning-bg)',
                border: '1px solid var(--warning-border)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-xs)',
                color: 'var(--warning)',
              }}>
                ⚠ Disabling {configGateway.name} will stop all new payments through this gateway.
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PaymentGatewayPage;
