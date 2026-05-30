import React, { useState } from 'react';
import type { NetworkNode } from '../types/network';
import { Terminal, Shield, Cpu, RefreshCw, Radio } from 'lucide-react';

interface InspectorPanelProps {
  node: NetworkNode | null;
  allNodes: NetworkNode[];
  onPing: (fromId: string, toId: string) => void;
  pingLogs: string[];
  isPinging: boolean;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  node,
  allNodes,
  onPing,
  pingLogs,
  isPinging
}) => {
  const [pingTargetId, setPingTargetId] = useState<string>('');

  if (!node) {
    return (
      <div className="dashboard-inspector glass-card">
        <div className="card-title">
          <Shield size={18} />
          Node Inspector
        </div>
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100%', 
          color: 'var(--text-muted)', 
          textAlign: 'center',
          gap: '1rem',
          padding: '2rem 0'
        }}>
          <Radio size={32} style={{ opacity: 0.5, animation: 'pulse 2s infinite' }} />
          <p style={{ fontSize: '0.85rem' }}>Select a network node from the diagram to inspect its configuration, active services, and run diagnostic pings.</p>
        </div>
      </div>
    );
  }

  // Filter out self from ping options
  const pingTargets = allNodes.filter(n => n.id !== node.id && n.id !== 'ids' && n.id !== 'firewall' && n.id !== 'core-switch' && n.id !== 'dmz-switch' && n.id !== 'hr-switch' && n.id !== 'finance-switch' && n.id !== 'it-switch' && n.id !== 'guest-ap');

  const handlePingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pingTargetId) return;
    onPing(node.id, pingTargetId);
  };

  return (
    <div className="dashboard-inspector" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', padding: 0 }}>
      {/* Node Details */}
      <div className="glass-card">
        <div className="card-title">
          <Shield size={18} style={{ color: node.status === 'alert' ? 'var(--accent-red)' : 'var(--accent-cyan)' }} />
          Device Details
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Device Name:</span>
            <span style={{ fontWeight: 600 }}>{node.label}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>VLAN ID / Name:</span>
            <span style={{ color: 'var(--accent-cyan)' }}>VLAN {node.vlan} ({node.vlanName})</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>IP Address:</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{node.ip}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>MAC Address:</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{node.mac}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Department:</span>
            <span>{node.department}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Status:</span>
            <span style={{ 
              color: node.status === 'normal' ? 'var(--accent-green)' : 'var(--accent-red)',
              fontWeight: 600
            }}>
              {node.status.toUpperCase()}
            </span>
          </div>
        </div>

        <p style={{ 
          marginTop: '1rem', 
          paddingTop: '0.75rem', 
          borderTop: '1px solid var(--border-color)', 
          fontSize: '0.75rem', 
          color: 'var(--text-secondary)',
          lineHeight: '1.4'
        }}>
          {node.description}
        </p>
      </div>

      {/* Operating System & Services */}
      <div className="glass-card">
        <div className="card-title">
          <Cpu size={18} />
          Services & OS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
          {node.os && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>OS Platform:</span>
              <span style={{ fontWeight: 500 }}>{node.os}</span>
            </div>
          )}
          {node.services && node.services.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Running Services:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {node.services.map((svc, i) => (
                  <span 
                    key={i} 
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.7rem',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {svc}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Diagnostics (Ping Console) */}
      {pingTargets.length > 0 && (
        <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="card-title" style={{ marginBottom: '0.5rem' }}>
            <Terminal size={18} />
            Diagnostic Utility
          </div>
          <span className="card-subtitle">Test end-to-end routing and firewall policies</span>
          
          <form onSubmit={handlePingSubmit} style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}>
            <select
              className="form-select"
              value={pingTargetId}
              onChange={(e) => setPingTargetId(e.target.value)}
              disabled={isPinging}
              style={{ fontSize: '0.8rem', padding: '0.4rem' }}
            >
              <option value="">Select target...</option>
              {pingTargets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} ({t.ip})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!pingTargetId || isPinging}
              style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              {isPinging ? <RefreshCw size={14} className="spin" /> : 'Ping'}
            </button>
          </form>

          {/* Local Ping Log Terminal */}
          <div style={{
            flex: 1,
            background: '#040711',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '0.5rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            overflowY: 'auto',
            color: '#10b981',
            minHeight: '120px',
            maxHeight: '180px'
          }}>
            {pingLogs.length === 0 ? (
              <span style={{ color: 'var(--text-muted)' }}>Select target above and click Ping to start path diagnostics.</span>
            ) : (
              pingLogs.map((log, idx) => (
                <div 
                  key={idx} 
                  style={{
                    color: log.includes('Reply') 
                      ? '#10b981' 
                      : log.includes('timed out') || log.includes('Blocked') 
                        ? 'var(--accent-red)' 
                        : '#94a3b8',
                    marginBottom: '0.15rem',
                    lineHeight: 1.3
                  }}
                >
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
