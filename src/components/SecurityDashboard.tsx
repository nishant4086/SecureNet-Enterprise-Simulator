import React from 'react';
import { Shield, Activity, ShieldAlert, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import type { SecurityScoreMetrics } from '../types/network';

interface SecurityDashboardProps {
  metrics: SecurityScoreMetrics;
  compromisedNodes: string[];
}

export const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ metrics, compromisedNodes }) => {
  
  // Calculate security score
  const calculateScore = () => {
    let score = 30; // Base score for VLAN segmentation (always active)
    
    if (metrics.firewallEnabled) score += 20;
    
    // Check for hardening rules
    // Rule for blocking Guest to Finance or Guest to HR
    if (metrics.aclHardenedCount > 0) {
      score += Math.min(20, metrics.aclHardenedCount * 10);
    }
    
    if (metrics.tlsForEmail) score += 15;
    
    if (metrics.spamFilterLevel === 'High') {
      score += 15;
    } else if (metrics.spamFilterLevel === 'Medium') {
      score += 10;
    }
    
    // Penalize for compromises
    score -= compromisedNodes.length * 15;
    if (metrics.activeThreatCount > 0) {
      score -= metrics.activeThreatCount * 10;
    }
    
    return Math.max(0, Math.min(100, score));
  };

  const score = calculateScore();

  const getScoreColorClass = (val: number) => {
    if (val >= 80) return '';
    if (val >= 50) return 'score-medium';
    return 'score-low';
  };

  const getScoreStatusLabel = (val: number) => {
    if (val >= 80) return 'SECURE';
    if (val >= 50) return 'WARNING';
    return 'CRITICAL';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.25rem', overflowY: 'auto', height: '100%' }}>
      
      {/* Top Cards (Stats Overview) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        
        {/* Radial Score Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div className="card-title" style={{ width: '100%' }}>
            <Shield size={16} />
            Security Score
          </div>
          <div className="security-score-container">
            <div className={`security-score-circle ${getScoreColorClass(score)}`}>
              {score}%
            </div>
            <div style={{ 
              marginTop: '0.75rem', 
              fontWeight: 700, 
              fontSize: '0.85rem',
              color: score >= 80 ? 'var(--accent-green)' : score >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)'
            }}>
              {getScoreStatusLabel(score)}
            </div>
          </div>
        </div>

        {/* Security Events Overview */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-title">
            <Activity size={16} />
            Network Vital Stats
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Network Status:</span>
              <span style={{ 
                color: compromisedNodes.length > 0 || metrics.activeThreatCount > 0 ? 'var(--accent-red)' : 'var(--accent-green)',
                fontWeight: 600
              }}>
                {compromisedNodes.length > 0 || metrics.activeThreatCount > 0 ? 'Threat Alerting' : 'Secure Operational'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Department VLANs:</span>
              <span style={{ fontWeight: 600 }}>5 Segments</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Connected Hosts:</span>
              <span>18 Interfaces</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>IDS/IPS Sniffer:</span>
              <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>MONITORING</span>
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', alignItems: 'start' }}>
        
        {/* Threat Alert Panel */}
        <div className="glass-card">
          <div className="card-title" style={{ color: compromisedNodes.length > 0 ? 'var(--accent-red)' : 'inherit' }}>
            <ShieldAlert size={16} />
            Active Threats & Incidents
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minHeight: '150px' }}>
            {metrics.activeThreatCount === 0 && compromisedNodes.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '150px', color: 'var(--text-muted)', fontSize: '0.8rem', gap: '0.5rem' }}>
                <CheckCircle2 size={24} style={{ color: 'var(--accent-green)', opacity: 0.8 }} />
                <span>Zero active security incidents detected.</span>
              </div>
            ) : (
              <>
                {/* Active Threat Alerts */}
                {metrics.activeThreatCount > 0 && (
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '8px',
                    padding: '0.6rem',
                    fontSize: '0.75rem',
                    color: 'var(--accent-red)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem'
                  }}>
                    <span style={{ fontWeight: 700 }}>Ongoing Cyber Attack Simulation</span>
                    <span>An attacker is actively injecting packets into the enterprise perimeter. Audit firewalls and block source addresses.</span>
                  </div>
                )}

                {/* Compromised Hosts */}
                {compromisedNodes.map((nodeId) => (
                  <div 
                    key={nodeId}
                    style={{
                      background: 'rgba(249, 115, 22, 0.1)',
                      border: '1px solid rgba(249, 115, 22, 0.3)',
                      borderRadius: '8px',
                      padding: '0.6rem',
                      fontSize: '0.75rem',
                      color: 'var(--accent-orange)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <AlertTriangle size={16} />
                    <div>
                      <strong style={{ display: 'block' }}>HOST INFECTED: {nodeId === 'hr-client-1' ? 'HR Manager PC' : nodeId}</strong>
                      <span>Malware beacon active. Phishing campaign succeeded. Set spam filters and patch.</span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Security Hardening Checklist */}
        <div className="glass-card">
          <div className="card-title">
            <CheckCircle2 size={16} />
            Security Hardening Checklist
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600 }}>VLAN Department Segmentation</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Department LANs isolated onto separate broadcast domains.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {metrics.firewallEnabled ? (
                <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
              ) : (
                <XCircle size={16} style={{ color: 'var(--accent-red)' }} />
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, color: metrics.firewallEnabled ? 'inherit' : 'var(--accent-red)' }}>Firewall Shield Protection</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Stateful packet inspection firewall active at perimeter.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {metrics.aclHardenedCount > 0 ? (
                <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
              ) : (
                <XCircle size={16} style={{ color: 'var(--accent-red)' }} />
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, color: metrics.aclHardenedCount > 0 ? 'inherit' : 'var(--accent-red)' }}>VLAN Access Control Lists (ACLs)</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Restrict untrusted subnets (VLAN 40 Guest) from core subnets.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {metrics.tlsForEmail ? (
                <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
              ) : (
                <XCircle size={16} style={{ color: 'var(--accent-red)' }} />
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, color: metrics.tlsForEmail ? 'inherit' : 'var(--accent-red)' }}>Secure Mail Flow Encryption (TLS)</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Encrypt credentials and bodies traversing the mail gateway.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {metrics.spamFilterLevel === 'High' ? (
                <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
              ) : (
                <XCircle size={16} style={{ color: 'var(--accent-orange)' }} />
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600 }}>Strict Email Spam Filtering</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Block social engineering attachments at mail gateway sandbox.</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
