import React, { useState } from 'react';
import type { ACLRule } from '../types/network';
import { Shield, Plus, Trash2, ShieldAlert } from 'lucide-react';

interface FirewallSettingsProps {
  rules: ACLRule[];
  onAddRule: (rule: Omit<ACLRule, 'id'>) => void;
  onDeleteRule: (id: string) => void;
  firewallEnabled: boolean;
  onToggleFirewall: () => void;
}

const SUBNETS = [
  { label: 'ANY Network (*)', value: '*' },
  { label: 'HR Subnet (192.168.10.0/24)', value: '192.168.10.0/24' },
  { label: 'Finance Subnet (192.168.20.0/24)', value: '192.168.20.0/24' },
  { label: 'IT Subnet (192.168.30.0/24)', value: '192.168.30.0/24' },
  { label: 'Guest Wi-Fi (192.168.40.0/24)', value: '192.168.40.0/24' },
  { label: 'DMZ Zone (192.168.50.0/24)', value: '192.168.50.0/24' },
  { label: 'External Internet (203.0.113.0/24)', value: '203.0.113.0/24' }
];

export const FirewallSettings: React.FC<FirewallSettingsProps> = ({
  rules,
  onAddRule,
  onDeleteRule,
  firewallEnabled,
  onToggleFirewall
}) => {
  const [name, setName] = useState('');
  const [srcSubnet, setSrcSubnet] = useState('*');
  const [destSubnet, setDestSubnet] = useState('*');
  const [protocol, setProtocol] = useState<'ANY' | 'TCP' | 'UDP' | 'ICMP' | 'SMTP'>('ANY');
  const [port, setPort] = useState('*');
  const [action, setAction] = useState<'permit' | 'deny'>('permit');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddRule({
      name,
      srcSubnet,
      destSubnet,
      protocol,
      port: port.trim() || '*',
      action,
      enabled: true
    });

    // Reset inputs
    setName('');
    setPort('*');
  };

  const getSubnetLabel = (val: string) => {
    const found = SUBNETS.find(s => s.value === val);
    return found ? found.label.split(' ')[0] : val;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.25rem', overflowY: 'auto', height: '100%' }}>
      {/* Firewall Master Control */}
      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            background: firewallEnabled ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            padding: '0.5rem',
            borderRadius: '8px',
            color: firewallEnabled ? 'var(--accent-green)' : 'var(--accent-red)'
          }}>
            <Shield size={22} />
          </div>
          <div>
            <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Next-Gen Stateful Firewall</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {firewallEnabled ? 'Shield ACTIVE: Enforcing security policies' : 'Shield BYPASSED: Traffic is wide open'}
            </span>
          </div>
        </div>
        <div>
          <button 
            className={`btn ${firewallEnabled ? 'btn-danger' : 'btn-primary'}`}
            onClick={onToggleFirewall}
            style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            {firewallEnabled ? 'Disable' : 'Enable'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Add New Rule Form */}
        <div className="glass-card">
          <div className="card-title">
            <Plus size={16} />
            Create Access Control Rule
          </div>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Rule Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Block-Guest-Finance"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Source Network</label>
              <select
                className="form-select"
                value={srcSubnet}
                onChange={(e) => setSrcSubnet(e.target.value)}
              >
                {SUBNETS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Destination Network</label>
              <select
                className="form-select"
                value={destSubnet}
                onChange={(e) => setDestSubnet(e.target.value)}
              >
                {SUBNETS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div className="form-group">
                <label className="form-label">Protocol</label>
                <select
                  className="form-select"
                  value={protocol}
                  onChange={(e) => setProtocol(e.target.value as any)}
                >
                  <option value="ANY">ANY</option>
                  <option value="TCP">TCP</option>
                  <option value="UDP">UDP</option>
                  <option value="ICMP">ICMP</option>
                  <option value="SMTP">SMTP</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Dest Port</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="* or 80, 22..."
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Action Policy</label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.2rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="action"
                    value="permit"
                    checked={action === 'permit'}
                    onChange={() => setAction('permit')}
                    style={{ accentColor: 'var(--accent-green)' }}
                  />
                  <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>PERMIT</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="action"
                    value="deny"
                    checked={action === 'deny'}
                    onChange={() => setAction('deny')}
                    style={{ accentColor: 'var(--accent-red)' }}
                  />
                  <span style={{ color: 'var(--accent-red)', fontWeight: 600 }}>DENY</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Add ACL Rule
            </button>
          </form>
        </div>

        {/* Existing Rules List */}
        <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div className="card-title">
            <ShieldAlert size={16} />
            Access Control Lists (Ordered Rule Table)
          </div>
          <span className="card-subtitle" style={{ marginTop: '-0.5rem' }}>
            Rules are evaluated sequentially from top to bottom (First Match Wins)
          </span>

          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '420px', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {rules.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No ACL rules configured. Firewall is allowing all traffic.
              </div>
            ) : (
              rules.map((rule, idx) => (
                <div 
                  key={rule.id} 
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '0.65rem 0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    opacity: firewallEnabled ? 1 : 0.65
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div 
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        background: 'var(--bg-tertiary)',
                        borderRadius: '4px',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{rule.name}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        src: <span style={{ color: 'var(--text-primary)' }}>{getSubnetLabel(rule.srcSubnet)}</span> → 
                        dst: <span style={{ color: 'var(--text-primary)' }}>{getSubnetLabel(rule.destSubnet)}</span>
                      </span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        proto: <span style={{ color: 'var(--accent-cyan)' }}>{rule.protocol}</span>, 
                        port: <span style={{ color: 'var(--accent-cyan)' }}>{rule.port}</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className={`acl-badge ${rule.action === 'permit' ? 'acl-permit' : 'acl-deny'}`}>
                      {rule.action}
                    </span>
                    <button 
                      className="acl-delete"
                      onClick={() => onDeleteRule(rule.id)}
                      title="Delete Rule"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}

            <div 
              style={{
                background: 'rgba(255, 255, 255, 0.01)',
                border: '1px dashed var(--border-color)',
                borderRadius: '8px',
                padding: '0.5rem 0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-muted)'
              }}
            >
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>*</span>
                <span>Implicit default policy (No rules match)</span>
              </div>
              <span className="acl-badge acl-permit" style={{ opacity: 0.8 }}>
                permit
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
