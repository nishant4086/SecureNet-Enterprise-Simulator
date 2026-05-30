import { FileText, Printer, BookOpen, ShieldCheck } from 'lucide-react';
import type { ACLRule, ConsoleLog, SecurityScoreMetrics } from '../types/network';

interface ReportGeneratorProps {
  rules: ACLRule[];
  logs: ConsoleLog[];
  metrics: SecurityScoreMetrics;
  compromisedNodes: string[];
}

export const ReportGenerator = ({
  rules,
  logs,
  metrics,
  compromisedNodes
}: ReportGeneratorProps) => {
  
  const handlePrint = () => {
    window.print();
  };

  // Compile recommendations
  const getRecommendations = () => {
    const recs = [];
    if (!metrics.firewallEnabled) {
      recs.push({
        title: 'Enable Perimeter Firewall',
        desc: 'The Enterprise Next-Gen Firewall is currently disabled. Active traffic from the Internet and untrusted subnets has full access. Enable it immediately.',
        severity: 'Critical'
      });
    }
    
    // Check if there is an ACL blocking guest subnet (192.168.40.0/24) to sensitive subnets
    const blocksGuestToFinance = rules.some(r => r.action === 'deny' && r.srcSubnet === '192.168.40.0/24' && (r.destSubnet === '192.168.20.0/24' || r.destSubnet === '*'));
    const blocksGuestToHR = rules.some(r => r.action === 'deny' && r.srcSubnet === '192.168.40.0/24' && (r.destSubnet === '192.168.10.0/24' || r.destSubnet === '*'));

    if (!blocksGuestToFinance) {
      recs.push({
        title: 'Restrict Guest Subnet access to Finance Subnet',
        desc: 'No ACL rule exists blocking VLAN 40 (Guest Wi-Fi) from reaching VLAN 20 (Finance Subnet). Guests could scan or spoof finance terminals. Add a Deny rule.',
        severity: 'High'
      });
    }

    if (!blocksGuestToHR) {
      recs.push({
        title: 'Restrict Guest Subnet access to HR Database',
        desc: 'No ACL rule exists blocking VLAN 40 (Guest Wi-Fi) from reaching VLAN 10 (HR Subnet). Sensitive employee SQL databases are exposed to guest devices.',
        severity: 'High'
      });
    }

    if (!metrics.tlsForEmail) {
      recs.push({
        title: 'Enable Mail Server TLS Encryption',
        desc: 'SMTP and IMAP interfaces are operating in plaintext mode. Email content, attachments, and credentials can be sniffed via packet capture. Enable SSL/TLS.',
        severity: 'Medium'
      });
    }

    if (metrics.spamFilterLevel !== 'High') {
      recs.push({
        title: 'Harden Email Spam Filtering',
        desc: 'Mail Server spam scanning is set below Strict. Social engineering emails containing executable attachments or phishing links can reach users. Set Spam Filter to High.',
        severity: 'Medium'
      });
    }

    if (compromisedNodes.length > 0) {
      recs.push({
        title: 'Remediate Compromised Hosts',
        desc: `Active compromise detected on: ${compromisedNodes.join(', ')}. Disconnect infected hosts, perform malware sandboxing, and reset user credentials.`,
        severity: 'Critical'
      });
    }

    return recs;
  };

  const recommendations = getRecommendations();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '1.5rem', padding: '1.5rem', overflowY: 'auto', height: '100%', alignItems: 'start' }}>
      
      {/* Tutorial/Guide Side Panel */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: 0 }}>
        <div className="card-title">
          <BookOpen size={16} style={{ color: 'var(--accent-cyan)' }} />
          Portfolio Walkthrough Guide
        </div>
        
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.8rem', lineHeight: '1.45' }}>
          <p>
            Welcome to the <strong>Secure Enterprise Network Simulator</strong>. This interactive environment simulates security controls, attacks, logs, and mitigation steps. Use this step-by-step roadmap to explore and harden the network:
          </p>

          <div style={{ borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '0.65rem' }}>
            <strong style={{ color: '#fff', display: 'block', fontSize: '0.8rem' }}>Step 1: Test the Vulnerable Path</strong>
            Go to the <strong>Attack Simulation</strong> tab. Select target <strong>Finance PC</strong> and click <strong>Execute Port Scan</strong>. Watch the scanning packet circles. Since the firewall has no blocking rules, the scan succeeds, listing open ports. Note the IDS warnings.
          </div>

          <div style={{ borderLeft: '2px solid var(--accent-blue)', paddingLeft: '0.65rem' }}>
            <strong style={{ color: '#fff', display: 'block', fontSize: '0.8rem' }}>Step 2: Hardening the Perimeter</strong>
            Go to <strong>Firewall Settings</strong>. Make sure next-gen firewall is <strong>Enabled</strong>. Create a rule: Name it <em>Block-Guest-Fin</em>, Src Subnet: <em>Guest Wi-Fi</em>, Dst Subnet: <em>Finance Subnet</em>, Action: <strong>DENY</strong>. Click Add ACL Rule.
          </div>

          <div style={{ borderLeft: '2px solid var(--accent-green)', paddingLeft: '0.65rem' }}>
            <strong style={{ color: '#fff', display: 'block', fontSize: '0.8rem' }}>Step 3: Verify Firewall Blocking</strong>
            Re-run the <strong>Port Scan</strong> from the Attack tab. You will see packets block at the NGFW Firewall. Open the <strong>Wireshark Console</strong>, type <code>tcp</code> in the filter, and select a packet. You will see <code>[DROPPED BY FW]</code>.
          </div>

          <div style={{ borderLeft: '2px solid var(--accent-yellow)', paddingLeft: '0.65rem' }}>
            <strong style={{ color: '#fff', display: 'block', fontSize: '0.8rem' }}>Step 4: Audit Phishing & Sniffing</strong>
            Disable TLS on the Mail Server and trigger a <strong>Phishing Campaign</strong>. The email reaches the client and infects it (the host turns red). Go to <strong>Wireshark</strong>, filter <code>smtp</code>. Read the decrypted SMTP payload in cleartext.
          </div>

          <div style={{ borderLeft: '2px solid var(--accent-purple)', paddingLeft: '0.65rem' }}>
            <strong style={{ color: '#fff', display: 'block', fontSize: '0.8rem' }}>Step 5: MITM & DDoS Mitigation</strong>
            Trigger a <strong>DDoS SYN Flood</strong> on the web server. The web server goes to alert mode. Mitigate by adding a firewall rule to deny <strong>External Internet</strong> to <strong>DMZ Zone</strong>, or reset the server.
          </div>

          <p style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
            Once the checklist is complete, click <strong>Print Security Report</strong> to export a clean audit report of your configuration.
          </p>
        </div>
      </div>

      {/* Report Canvas */}
      <div className="glass-card" style={{ padding: '2rem', background: '#0a0f1d' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={22} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Security Evaluation Report</h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Enterprise Network Hardening Audit</span>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={handlePrint} style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
            <Printer size={14} />
            Print Report
          </button>
        </div>

        {/* Report Content (Printable area) */}
        <div className="report-content" style={{ padding: 0, margin: 0, height: 'auto', overflowY: 'visible' }}>
          
          <div className="report-section">
            <h3>1. Network Overview & Security Posture</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '1rem' }}>
              This document registers the active security configurations, access rules, and vulnerability evaluations for the Secure Enterprise Network simulation. The network consists of segmented department VLANs (HR, Finance, IT, Guest Wi-Fi) routed via a L3 Core Switch and protected at the WAN edge by a Stateful NGFW Firewall.
            </p>
            <table className="report-table">
              <thead>
                <tr>
                  <th>VLAN ID</th>
                  <th>Subnet Zone</th>
                  <th>IP Range</th>
                  <th>Access Scope</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>VLAN 10</td>
                  <td>HR Department</td>
                  <td>192.168.10.0/24</td>
                  <td>Restrusted (PII Database)</td>
                </tr>
                <tr>
                  <td>VLAN 20</td>
                  <td>Finance & Accounting</td>
                  <td>192.168.20.0/24</td>
                  <td>Restrusted (ERP Gateways)</td>
                </tr>
                <tr>
                  <td>VLAN 30</td>
                  <td>IT Operations</td>
                  <td>192.168.30.0/24</td>
                  <td>Administrative Control</td>
                </tr>
                <tr>
                  <td>VLAN 40</td>
                  <td>Guest Wi-Fi</td>
                  <td>192.168.40.0/24</td>
                  <td>Untrusted Public SSID</td>
                </tr>
                <tr>
                  <td>VLAN 50</td>
                  <td>DMZ Public Zone</td>
                  <td>192.168.50.0/24</td>
                  <td>Web / Email Public access</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="report-section">
            <h3>2. Firewall Policy Rules (Active ACLs)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Perimeter Firewall Status: <strong style={{ color: metrics.firewallEnabled ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {metrics.firewallEnabled ? 'ACTIVE (FILTERING)' : 'INACTIVE (BYPASS)'}
              </strong>
            </p>
            {rules.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--accent-yellow)', fontStyle: 'italic' }}>
                No custom Access Control rules are configured. Inter-subnet traffic is wide open.
              </p>
            ) : (
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Rule Order</th>
                    <th>Name</th>
                    <th>Source IP/Range</th>
                    <th>Destination IP/Range</th>
                    <th>Protocol</th>
                    <th>Port</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule, idx) => (
                    <tr key={rule.id}>
                      <td>{idx + 1}</td>
                      <td>{rule.name}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{rule.srcSubnet}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{rule.destSubnet}</td>
                      <td>{rule.protocol}</td>
                      <td>{rule.port}</td>
                      <td style={{ 
                        fontWeight: 600, 
                        color: rule.action === 'permit' ? 'var(--accent-green)' : 'var(--accent-red)' 
                      }}>
                        {rule.action.toUpperCase()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="report-section">
            <h3>3. Vulnerability & Hardening Recommendations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recommendations.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--accent-green)' }}>
                  <ShieldCheck size={18} />
                  <span>Perfect Score! The network is hardened against simulated vectors. Perimeter blockades, TLS, and strict sandboxing are active.</span>
                </div>
              ) : (
                recommendations.map((rec, i) => (
                  <div 
                    key={i} 
                    className="alert-item" 
                    style={{ 
                      borderColor: rec.severity === 'Critical' ? 'var(--accent-red)' : rec.severity === 'High' ? 'var(--accent-orange)' : 'var(--accent-yellow)',
                      background: rec.severity === 'Critical' ? 'rgba(239, 68, 68, 0.03)' : 'rgba(255, 255, 255, 0.01)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="alert-title" style={{ 
                        color: rec.severity === 'Critical' ? 'var(--accent-red)' : rec.severity === 'High' ? 'var(--accent-orange)' : 'var(--accent-yellow)'
                      }}>{rec.title}</span>
                      <span style={{ 
                        fontSize: '0.65rem', 
                        padding: '0.1rem 0.35rem', 
                        borderRadius: '3px',
                        fontWeight: 700,
                        background: rec.severity === 'Critical' ? 'var(--accent-red)' : rec.severity === 'High' ? 'var(--accent-orange)' : 'var(--accent-yellow)',
                        color: '#000'
                      }}>{rec.severity.toUpperCase()}</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{rec.desc}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="report-section">
            <h3>4. Active Security Logs & IDS History</h3>
            <div style={{ 
              background: '#040711', 
              border: '1px solid var(--border-color)', 
              borderRadius: '6px', 
              padding: '0.75rem', 
              fontFamily: 'var(--font-mono)', 
              fontSize: '0.7rem',
              maxHeight: '180px',
              overflowY: 'auto'
            }}>
              {logs.length === 0 ? (
                <span style={{ color: 'var(--text-muted)' }}>No audit events logged during this session.</span>
              ) : (
                logs.slice(-15).map((log, idx) => (
                  <div key={idx} style={{ marginBottom: '0.15rem', color: '#94a3b8' }}>
                    [{log.timestamp}] - {log.message}
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>
      </div>

    </div>
  );
};
