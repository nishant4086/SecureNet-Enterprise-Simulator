import React, { useState } from 'react';
import { Skull, AlertTriangle, ShieldAlert, Play, Mail, ShieldCheck } from 'lucide-react';

interface AttackPanelProps {
  onTriggerAttack: (
    type: 'port-scan' | 'ddos' | 'arp-spoof' | 'phishing',
    details: any
  ) => void;
  isAttackActive: boolean;
  activeAttackType: string | null;
  onStopAttack: () => void;
  spamFilterLevel: 'Low' | 'Medium' | 'High';
  setSpamFilterLevel: (level: 'Low' | 'Medium' | 'High') => void;
  tlsEnabled: boolean;
  setTlsEnabled: (enabled: boolean) => void;
}

export const AttackPanel: React.FC<AttackPanelProps> = ({
  onTriggerAttack,
  isAttackActive,
  activeAttackType,
  onStopAttack,
  spamFilterLevel,
  setSpamFilterLevel,
  tlsEnabled,
  setTlsEnabled
}) => {
  const [scanTarget, setScanTarget] = useState<'finance-client-1' | 'hr-client-2'>('finance-client-1');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', padding: '1.25rem', overflowY: 'auto', height: '100%' }}>
      
      {/* Active Attack Status Banner */}
      {isAttackActive && (
        <div className="glass-card" style={{ 
          background: 'rgba(239, 68, 68, 0.1)', 
          borderColor: 'rgba(239, 68, 68, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-red)', fontWeight: 700, fontSize: '0.9rem' }}>
            <ShieldAlert size={18} className="pulse" />
            ATTACK CAMPAIGN RUNNING
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Simulation is executing a <strong>{activeAttackType?.toUpperCase()}</strong> vector. Check live logs and the Wireshark capture to audit packets.
          </span>
          <button className="btn btn-danger" onClick={onStopAttack} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
            Abort Attack Simulation
          </button>
        </div>
      )}

      {/* Attack 1: Port Scan */}
      <div className="glass-card">
        <div className="card-title">
          <Skull size={16} style={{ color: 'var(--accent-purple)' }} />
          1. Port Scan (Reconnaissance)
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', lineHeight: '1.35' }}>
          Simulates an attacker on Guest Wi-Fi (`192.168.40.66`) running an Nmap TCP SYN scan targeting sensitive subnets to locate open services.
        </p>
        
        <div className="form-group">
          <label className="form-label">Scan Target Host</label>
          <select 
            className="form-select" 
            value={scanTarget}
            onChange={(e) => setScanTarget(e.target.value as any)}
            disabled={isAttackActive}
            style={{ fontSize: '0.8rem', padding: '0.4rem' }}
          >
            <option value="finance-client-1">Finance PC (192.168.20.50)</option>
            <option value="hr-client-2">HR Database (192.168.10.100)</option>
          </select>
        </div>

        <button 
          className="btn btn-secondary"
          onClick={() => onTriggerAttack('port-scan', { targetId: scanTarget })}
          disabled={isAttackActive}
          style={{ 
            borderColor: 'rgba(168, 85, 247, 0.4)',
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            padding: '0.5rem'
          }}
        >
          <Play size={12} />
          Execute Port Scan
        </button>
      </div>

      {/* Attack 2: DDoS SYN Flood */}
      <div className="glass-card">
        <div className="card-title">
          <AlertTriangle size={16} style={{ color: 'var(--accent-red)' }} />
          2. DDoS SYN Flood (Exhaustion)
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', lineHeight: '1.35' }}>
          Launches an external botnet flood from the WAN Router to the DMZ Web Server (`192.168.50.10`), spoofing handshake requests to exhaust resources and take the server offline.
        </p>

        <button 
          className="btn btn-secondary"
          onClick={() => onTriggerAttack('ddos', {})}
          disabled={isAttackActive}
          style={{ 
            borderColor: 'rgba(239, 68, 68, 0.4)',
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            padding: '0.5rem'
          }}
        >
          <Play size={12} />
          Launch DDoS Attack
        </button>
      </div>

      {/* Attack 3: ARP Spoofing */}
      <div className="glass-card">
        <div className="card-title">
          <Skull size={16} style={{ color: 'var(--accent-orange)' }} />
          3. ARP Spoofing (MITM)
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', lineHeight: '1.35' }}>
          Simulates a rogue guest laptop broadcasting fraudulent ARP replies claiming that the default gateway MAC is its own, attempting to sniff local LAN packets.
        </p>

        <button 
          className="btn btn-secondary"
          onClick={() => onTriggerAttack('arp-spoof', {})}
          disabled={isAttackActive}
          style={{ 
            borderColor: 'rgba(249, 115, 22, 0.4)',
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            padding: '0.5rem'
          }}
        >
          <Play size={12} />
          Inject ARP Spoof Payload
        </button>
      </div>

      {/* Attack 4: Phishing Email Campaign */}
      <div className="glass-card">
        <div className="card-title">
          <Mail size={16} style={{ color: 'var(--accent-yellow)' }} />
          4. Phishing Email Campaign
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', lineHeight: '1.35' }}>
          Sends a fake email with malicious PDF attachment to the HR Manager (`192.168.10.15`). If opened, it establishes a reverse shell command beacon to an external hacker server.
        </p>

        {/* Configurations affecting this attack */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '0.6rem',
          fontSize: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          marginBottom: '0.8rem'
        }}>
          <div style={{ fontWeight: 600, color: 'var(--accent-cyan)', fontSize: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>
            DMZ Mail Server Security
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>SSL/TLS Encryption</span>
            <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
              <input 
                type="checkbox"
                checked={tlsEnabled}
                onChange={(e) => setTlsEnabled(e.target.checked)}
                disabled={isAttackActive}
                style={{ cursor: 'pointer' }}
              />
              <span style={{ marginLeft: '0.35rem', fontSize: '0.7rem', color: tlsEnabled ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {tlsEnabled ? 'TLS Enabled' : 'Disabled (Plaintext)'}
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Spam Filter Level</span>
            <select
              value={spamFilterLevel}
              onChange={(e) => setSpamFilterLevel(e.target.value as any)}
              disabled={isAttackActive}
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#fff', fontSize: '0.7rem', padding: '0.15rem' }}
            >
              <option value="Low">Low (No Filter)</option>
              <option value="Medium">Medium (Bayesian)</option>
              <option value="High">High (Strict Sandbox)</option>
            </select>
          </div>
        </div>

        <button 
          className="btn btn-secondary"
          onClick={() => onTriggerAttack('phishing', {})}
          disabled={isAttackActive}
          style={{ 
            borderColor: 'rgba(234, 179, 8, 0.4)',
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            padding: '0.5rem'
          }}
        >
          <Play size={12} />
          Send Phishing Campaign
        </button>
      </div>

      {/* Educational Note */}
      <div style={{ 
        background: 'rgba(6, 182, 212, 0.05)',
        border: '1px solid rgba(6, 182, 212, 0.15)',
        borderRadius: '8px',
        padding: '0.75rem',
        fontSize: '0.75rem',
        color: 'var(--text-secondary)',
        lineHeight: '1.4'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.25rem' }}>
          <ShieldCheck size={14} />
          Audit & Mitigation Workflow
        </div>
        To mitigate these threats:
        <ol style={{ paddingLeft: '1.1rem', marginTop: '0.2rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <li>Go to <strong>Firewall Settings</strong> to edit network access policy rules.</li>
          <li>Go to <strong>Wireshark Capture</strong> to isolate ports, protocols, and payloads.</li>
          <li>Patch compromised servers, toggle TLS, and monitor syslog files.</li>
        </ol>
      </div>

    </div>
  );
};
