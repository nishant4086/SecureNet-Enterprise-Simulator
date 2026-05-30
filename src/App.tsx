import { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Terminal, 
  LayoutDashboard, 
  Activity, 
  FileText, 
  RotateCcw
} from 'lucide-react';

import { NetworkTopology } from './components/NetworkTopology';
import { InspectorPanel } from './components/InspectorPanel';
import { AttackPanel } from './components/AttackPanel';
import { FirewallSettings } from './components/FirewallSettings';
import { ConsoleLogs } from './components/ConsoleLogs';
import { WiresharkConsole } from './components/WiresharkConsole';
import { SecurityDashboard } from './components/SecurityDashboard';
import { ReportGenerator } from './components/ReportGenerator';

import type { 
  NetworkNode, 
  NetworkLink, 
  SimulatedPacket, 
  ConsoleLog, 
  ACLRule, 
  SecurityScoreMetrics 
} from './types/network';

import { 
  INITIAL_NODES, 
  INITIAL_LINKS, 
  findPath 
} from './utils/networkUtils';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'topology' | 'wireshark' | 'firewall' | 'dashboard' | 'report'>('topology');

  // Network State
  const [nodes, setNodes] = useState<NetworkNode[]>(() => JSON.parse(JSON.stringify(INITIAL_NODES)));
  const [links, setLinks] = useState<NetworkLink[]>(() => JSON.parse(JSON.stringify(INITIAL_LINKS)));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Security Toggles
  const [firewallEnabled, setFirewallEnabled] = useState(true);
  const [tlsEnabled, setTlsEnabled] = useState(false);
  const [spamFilterLevel, setSpamFilterLevel] = useState<'Low' | 'Medium' | 'High'>('Low');

  // ACL Rules
  const [rules, setRules] = useState<ACLRule[]>([
    { id: 'r1', name: 'Block-Guest-Finance', srcSubnet: '192.168.40.0/24', destSubnet: '192.168.20.0/24', protocol: 'ANY', port: '*', action: 'deny', enabled: true },
    { id: 'r2', name: 'Block-Guest-HR', srcSubnet: '192.168.40.0/24', destSubnet: '192.168.10.0/24', protocol: 'ANY', port: '*', action: 'deny', enabled: true },
    { id: 'r3', name: 'Allow-HTTP-DMZ', srcSubnet: '*', destSubnet: '192.168.50.0/24', protocol: 'TCP', port: '80', action: 'permit', enabled: true },
    { id: 'r4', name: 'Allow-SMTP-Mail', srcSubnet: '*', destSubnet: '192.168.50.0/24', protocol: 'SMTP', port: '25', action: 'permit', enabled: true }
  ]);

  // Console Logs & Packet History (PCAP)
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [packets, setPackets] = useState<SimulatedPacket[]>([]);
  
  // Local Diagnostic (Ping) Logs
  const [pingLogs, setPingLogs] = useState<string[]>([]);
  const [isPinging, setIsPinging] = useState(false);

  // Attack State
  const [isAttackActive, setIsAttackActive] = useState(false);
  const [activeAttackType, setActiveAttackType] = useState<'port-scan' | 'ddos' | 'arp-spoof' | 'phishing' | null>(null);
  const [compromisedNodes, setCompromisedNodes] = useState<string[]>([]);
  const attackIntervalRef = useRef<number | null>(null);

  // SVG Active Packet Animations
  const [activeAnimations, setActiveAnimations] = useState<Array<{
    id: string;
    pathString: string;
    color: string;
    duration: number;
  }>>([]);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (attackIntervalRef.current) clearInterval(attackIntervalRef.current);
    };
  }, []);

  // Helper: Append console logs
  const addLog = (type: 'info' | 'warn' | 'error' | 'success', message: string) => {
    const timestamp = new Date().toISOString().split('T')[1].substring(0, 8);
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      timestamp,
      type,
      message
    }]);
  };

  // Helper: Match firewall ACL rules
  const evaluateFirewall = (
    srcIp: string, 
    destIp: string, 
    protocol: string, 
    port: string
  ): { action: 'permit' | 'deny'; ruleName?: string } => {
    if (!firewallEnabled) return { action: 'permit' };

    const ipInSubnet = (ip: string, subnet: string): boolean => {
      if (subnet === '*') return true;
      const baseSubnet = subnet.split('/')[0];
      const octets = baseSubnet.split('.');
      const ipOctets = ip.split('.');
      
      // Match first three octets for /24 subnets
      return ipOctets[0] === octets[0] && ipOctets[1] === octets[1] && ipOctets[2] === octets[2];
    };

    const portMatches = (rulePort: string, pktPort: string): boolean => {
      if (rulePort === '*') return true;
      return rulePort === pktPort;
    };

    for (const rule of rules) {
      if (!rule.enabled) continue;
      
      const srcMatch = ipInSubnet(srcIp, rule.srcSubnet);
      const destMatch = ipInSubnet(destIp, rule.destSubnet);
      const protoMatch = rule.protocol === 'ANY' || rule.protocol.toUpperCase() === protocol.toUpperCase();
      const portMatch = portMatches(rule.port, port);

      if (srcMatch && destMatch && protoMatch && portMatch) {
        return { action: rule.action, ruleName: rule.name };
      }
    }

    // Default policy: Allow traffic if no matching rule is found (unless inter-subnet, let's keep it simple)
    return { action: 'permit' };
  };

  // Helper: Trigger SVG Packet Travel Animation
  const animatePacket = (
    pathNodeIds: string[], 
    protocol: string, 
    status: 'delivered' | 'dropped' | 'compromised'
  ) => {
    if (pathNodeIds.length < 2) return;

    // Get nodes coordinates
    let coords = pathNodeIds.map(id => {
      const node = nodes.find(n => n.id === id);
      return node ? `${node.x},${node.y}` : null;
    }).filter(c => c !== null) as string[];

    if (coords.length < 2) return;

    // If dropped at firewall, truncate path coordinates up to firewall
    if (status === 'dropped') {
      const firewallIdx = pathNodeIds.indexOf('firewall');
      if (firewallIdx !== -1 && firewallIdx < coords.length) {
        coords = coords.slice(0, firewallIdx + 1);
      }
    }

    const pathString = 'M ' + coords.join(' L ');
    const animId = Math.random().toString();
    
    // Choose color
    const colors = {
      TCP: 'var(--accent-blue)',
      UDP: 'var(--accent-green)',
      SMTP: 'var(--accent-purple)',
      IMAP: 'var(--accent-orange)',
      TLS: 'var(--accent-cyan)',
      ARP: 'var(--accent-yellow)',
      ICMP: '#ec4899'
    };
    const color = colors[protocol as keyof typeof colors] || 'var(--accent-cyan)';
    const duration = Math.max(0.6, coords.length * 0.3); // 0.3s per hop

    setActiveAnimations(prev => [...prev, {
      id: animId,
      pathString,
      color,
      duration
    }]);

    setTimeout(() => {
      setActiveAnimations(prev => prev.filter(a => a.id !== animId));
    }, duration * 1000);
  };

  // Central Packet Injector
  const injectPacket = (packet: Omit<SimulatedPacket, 'id' | 'timestamp'>) => {
    const time = new Date().toISOString();
    const newPacket: SimulatedPacket = {
      ...packet,
      id: Math.random().toString(),
      timestamp: time
    };

    setPackets(prev => [...prev, newPacket]);
    animatePacket(packet.path, packet.protocol, packet.status);
    return newPacket;
  };

  // Node Selection Handler
  const handleSelectNode = (node: NetworkNode) => {
    setSelectedNodeId(node.id);
    setPingLogs([]);
  };

  // Master Firewall Controls
  const handleToggleFirewall = () => {
    setFirewallEnabled(prev => {
      const next = !prev;
      addLog('info', `Master firewall state toggled: ${next ? 'ENABLED' : 'DISABLED'}`);
      return next;
    });
  };

  const handleAddRule = (rule: Omit<ACLRule, 'id'>) => {
    const newRule: ACLRule = {
      ...rule,
      id: Math.random().toString()
    };
    setRules(prev => [...prev, newRule]);
    addLog('success', `Added firewall ACL rule: ${rule.name} [${rule.action.toUpperCase()}]`);
  };

  const handleDeleteRule = (id: string) => {
    setRules(prev => {
      const rule = prev.find(r => r.id === id);
      if (rule) addLog('warn', `Deleted firewall ACL rule: ${rule.name}`);
      return prev.filter(r => r.id !== id);
    });
  };

  // Interactive Diagnostics (Ping)
  const handlePing = (fromId: string, toId: string) => {
    setIsPinging(true);
    setPingLogs([`PING ${toId} from ${fromId}...`]);
    
    const srcNode = nodes.find(n => n.id === fromId)!;
    const destNode = nodes.find(n => n.id === toId)!;
    
    let hopIndex = 0;
    const path = findPath(fromId, toId);

    // Run programmatic ping sequences
    const interval = setInterval(() => {
      if (hopIndex >= 4) {
        clearInterval(interval);
        setIsPinging(false);
        return;
      }

      // Check firewall blocking
      const fwCheck = evaluateFirewall(srcNode.ip, destNode.ip, 'ICMP', '*');
      
      if (fwCheck.action === 'deny') {
        setPingLogs(prev => [...prev, `Request timed out. (Blocked by Firewall rule: ${fwCheck.ruleName || 'Default'})`]);
        injectPacket({
          fromNode: fromId,
          toNode: toId,
          path,
          protocol: 'ICMP',
          info: `Ping Request (Type 8)`,
          length: 64,
          status: 'dropped',
          srcIp: srcNode.ip,
          destIp: destNode.ip,
          payload: {
            title: 'ICMP Echo Request (Dropped)',
            details: { 'Src IP': srcNode.ip, 'Dst IP': destNode.ip, 'Type': '8', 'Status': 'Denied by Firewall rule' }
          }
        });
        addLog('error', `[FIREWALL] DROPPED ICMP from ${srcNode.ip} to ${destNode.ip} (Rule: ${fwCheck.ruleName})`);
        clearInterval(interval);
        setIsPinging(false);
      } else {
        setPingLogs(prev => [...prev, `Reply from ${destNode.ip}: bytes=64 time=${12 + hopIndex}ms TTL=64`]);
        injectPacket({
          fromNode: fromId,
          toNode: toId,
          path,
          protocol: 'ICMP',
          info: `Ping Request (Type 8)`,
          length: 64,
          status: 'delivered',
          srcIp: srcNode.ip,
          destIp: destNode.ip,
          payload: {
            title: 'ICMP Echo Request',
            details: { 'Src IP': srcNode.ip, 'Dst IP': destNode.ip, 'Type': '8', 'Sequence': (hopIndex + 1).toString() }
          }
        });
        
        // Render reciprocal reply packet
        setTimeout(() => {
          injectPacket({
            fromNode: toId,
            toNode: fromId,
            path: [...path].reverse(),
            protocol: 'ICMP',
            info: `Ping Reply (Type 0)`,
            length: 64,
            status: 'delivered',
            srcIp: destNode.ip,
            destIp: srcNode.ip,
            payload: {
              title: 'ICMP Echo Reply',
              details: { 'Src IP': destNode.ip, 'Dst IP': srcNode.ip, 'Type': '0', 'Sequence': (hopIndex + 1).toString() }
            }
          });
        }, 300);

        addLog('info', `Ping diagnostic successful: ${srcNode.ip} <-> ${destNode.ip}`);
      }

      hopIndex++;
    }, 500);
  };

  // Security Attack Simulation Core
  const handleTriggerAttack = (type: 'port-scan' | 'ddos' | 'arp-spoof' | 'phishing', details: any) => {
    setIsAttackActive(true);
    setActiveAttackType(type);
    addLog('warn', `ALERT: Initiating Attack Vector: ${type.toUpperCase()}`);

    if (attackIntervalRef.current) clearInterval(attackIntervalRef.current);

    if (type === 'port-scan') {
      const targetId = details.targetId as string;
      const targetNode = nodes.find(n => n.id === targetId)!;
      const attackerNode = nodes.find(n => n.id === 'guest-attacker')!;
      const scanPorts = ['21', '22', '80', '443', '1433'];
      let idx = 0;

      addLog('info', `Nmap scanning ${targetNode.label} (${targetNode.ip}) from Rogue Device...`);

      attackIntervalRef.current = window.setInterval(() => {
        if (idx >= scanPorts.length) {
          addLog('success', `Scan complete targeting ${targetNode.label}. Check logs and Wireshark for mitigation status.`);
          clearInterval(attackIntervalRef.current!);
          setIsAttackActive(false);
          setActiveAttackType(null);
          return;
        }

        const port = scanPorts[idx];
        const path = findPath(attackerNode.id, targetNode.id);
        const fwCheck = evaluateFirewall(attackerNode.ip, targetNode.ip, 'TCP', port);

        if (fwCheck.action === 'deny') {
          // Packet Dropped
          injectPacket({
            fromNode: attackerNode.id,
            toNode: targetNode.id,
            path,
            protocol: 'TCP',
            info: `TCP SYN [Port Scan] port ${port}`,
            length: 60,
            status: 'dropped',
            srcIp: attackerNode.ip,
            destIp: targetNode.ip,
            payload: {
              title: `Port Scan Probe - TCP Port ${port} (Dropped)`,
              details: { 'Src IP': attackerNode.ip, 'Dst IP': targetNode.ip, 'Src Port': '49152', 'Dest Port': port, 'Flags': 'SYN', 'Action': 'Dropped by Firewall' }
            }
          });
          addLog('error', `[FIREWALL] DROPPED port scan attempt from ${attackerNode.ip} to ${targetNode.ip} on port ${port} (Rule: ${fwCheck.ruleName})`);
          addLog('warn', `[IDS/IPS] ALERT: Port scan signature matched from ${attackerNode.ip} targeting port ${port}`);
        } else {
          // Packet permitted
          injectPacket({
            fromNode: attackerNode.id,
            toNode: targetNode.id,
            path,
            protocol: 'TCP',
            info: `TCP SYN [Port Scan] port ${port}`,
            length: 60,
            status: 'delivered',
            srcIp: attackerNode.ip,
            destIp: targetNode.ip,
            payload: {
              title: `Port Scan Probe - TCP Port ${port}`,
              details: { 'Src IP': attackerNode.ip, 'Dst IP': targetNode.ip, 'Src Port': '49152', 'Dest Port': port, 'Flags': 'SYN', 'Status': 'Open' }
            }
          });
          addLog('info', `[FIREWALL] PERMITTED traffic: ${attackerNode.ip} -> ${targetNode.ip}:${port}`);
          addLog('warn', `[IDS/IPS] WARNING: Rogue Guest Device scanning open port ${port} on ${targetNode.label}`);
        }

        idx++;
      }, 800);

    } else if (type === 'ddos') {
      const webServer = nodes.find(n => n.id === 'web-server')!;
      const extRouter = nodes.find(n => n.id === 'router')!;
      const spoofedIp = '203.0.113.88'; // External attacker IP
      let load = 10;

      // Pulse links as attacked
      setLinks(prev => prev.map(l => 
        l.id === 'l1' || l.id === 'l2' || l.id === 'l4' || l.id === 'l5' 
          ? { ...l, isAttacked: true } 
          : l
      ));

      addLog('error', `[IDS/IPS] CRITICAL: Massive TCP SYN Flood detected targeting DMZ Web Server (${webServer.ip})!`);

      attackIntervalRef.current = window.setInterval(() => {
        const path = findPath(extRouter.id, webServer.id);
        const fwCheck = evaluateFirewall(spoofedIp, webServer.ip, 'TCP', '443');

        if (fwCheck.action === 'deny') {
          // Attack Mitigated by firewall
          injectPacket({
            fromNode: extRouter.id,
            toNode: webServer.id,
            path,
            protocol: 'TCP',
            info: `TCP SYN [DDoS Flood] port 443`,
            length: 64,
            status: 'dropped',
            srcIp: spoofedIp,
            destIp: webServer.ip,
            payload: {
              title: 'SYN Flood - DDoS (Blocked)',
              details: { 'Src IP': spoofedIp, 'Dst IP': webServer.ip, 'Dest Port': '443', 'Flags': 'SYN', 'Status': 'Blocked by ACL Rule' }
            }
          });
          addLog('success', `[FIREWALL] BLOCKED DDoS packet from ${spoofedIp} to ${webServer.ip} (Rule: ${fwCheck.ruleName})`);
          
          // Decrease server load gradually
          load = Math.max(10, load - 15);
          setNodes(prev => prev.map(n => 
            n.id === 'web-server' 
              ? { ...n, status: load > 50 ? 'alert' : 'normal', description: `Web server load is normal: ${load}%` } 
              : n
          ));

          if (load === 10) {
            addLog('success', `DDoS attack mitigated. Web Server load stabilized. Aborting simulation.`);
            clearInterval(attackIntervalRef.current!);
            setIsAttackActive(false);
            setActiveAttackType(null);
            setLinks(prev => prev.map(l => ({ ...l, isAttacked: false })));
          }

        } else {
          // Attack active, server overwhelmed
          injectPacket({
            fromNode: extRouter.id,
            toNode: webServer.id,
            path,
            protocol: 'TCP',
            info: `TCP SYN [DDoS Flood] port 443`,
            length: 64,
            status: 'delivered',
            srcIp: spoofedIp,
            destIp: webServer.ip,
            payload: {
              title: 'SYN Flood - DDoS',
              details: { 'Src IP': spoofedIp, 'Dst IP': webServer.ip, 'Dest Port': '443', 'Flags': 'SYN', 'Status': 'Overwhelming' }
            }
          });
          
          load = Math.min(100, load + 20);
          setNodes(prev => prev.map(n => 
            n.id === 'web-server' 
              ? { ...n, status: 'alert', description: `CRITICAL: Web server CPU load is at ${load}%! Site is unresponsive.` } 
              : n
          ));
          addLog('error', `[IDS/IPS] ALERT: High Web Server CPU usage (${load}%). SYN flood active.`);
        }
      }, 500);

    } else if (type === 'arp-spoof') {
      const attacker = nodes.find(n => n.id === 'guest-attacker')!;
      const targetLaptop = nodes.find(n => n.id === 'guest-client-1')!;
      let count = 0;

      addLog('warn', `Rogue laptop broadcasting forged ARP packets on Guest VLAN...`);
      setLinks(prev => prev.map(l => l.id === 'l16' || l.id === 'l17' ? { ...l, isAttacked: true } : l));

      attackIntervalRef.current = window.setInterval(() => {
        if (count >= 4) {
          clearInterval(attackIntervalRef.current!);
          setIsAttackActive(false);
          setActiveAttackType(null);
          setLinks(prev => prev.map(l => ({ ...l, isAttacked: false })));
          return;
        }

        // Broadcast spoofed ARP reply: "192.168.40.1 is at 00:0A:95:9D:68:66" (APs IP belongs to attacker MAC)
        injectPacket({
          fromNode: attacker.id,
          toNode: targetLaptop.id,
          path: ['guest-attacker', 'guest-ap', 'guest-client-1'],
          protocol: 'ARP',
          info: `ARP Reply: 192.168.40.1 is at ${attacker.mac} (SPOOFED)`,
          length: 42,
          status: 'delivered',
          srcIp: attacker.ip,
          destIp: targetLaptop.ip,
          payload: {
            title: 'Spoofed ARP Reply Header',
            details: {
              'Sender MAC': attacker.mac,
              'Sender IP': '192.168.40.1 (Gateway IP)',
              'Target MAC': targetLaptop.mac,
              'Target IP': targetLaptop.ip,
              'Opcode': 'reply (2)'
            }
          }
        });

        addLog('error', `[IDS/IPS] ALERT: ARP spoof signature matched! IP Conflict. Host ${attacker.mac} claims default gateway IP 192.168.40.1`);
        count++;
      }, 1000);

    } else if (type === 'phishing') {
      const extRouter = nodes.find(n => n.id === 'router')!;
      const mailServer = nodes.find(n => n.id === 'mail-server')!;
      const hrClient = nodes.find(n => n.id === 'hr-client-1')!;

      // Step 1: Send phishing email from external to Mail Server
      addLog('info', 'Incoming SMTP email request from external mailer...');
      
      const path1 = findPath(extRouter.id, mailServer.id);
      
      // Wireshark payload details
      const emailPayload = {
        'From': 'update-payroll@corp-internal-system.com (Spoofed)',
        'To': 'hr-manager@enterprise.com',
        'Subject': 'URGENT: Verify Employee Invoices',
        'Attachment': 'invoice_form_2026.pdf.exe',
        'Encryption': tlsEnabled ? 'TLS 1.3 encrypted tunnel' : 'None (Plaintext SMTP)'
      };

      // Inject SMTP packet
      injectPacket({
        fromNode: extRouter.id,
        toNode: mailServer.id,
        path: path1,
        protocol: tlsEnabled ? 'TLS' : 'SMTP',
        info: tlsEnabled ? 'TLS Application Data' : 'SMTP: RCPT TO: <hr-manager@enterprise.com>',
        length: 180,
        status: 'delivered',
        srcIp: '203.0.113.50',
        destIp: mailServer.ip,
        payload: {
          title: tlsEnabled ? 'Encrypted TLS Transmission' : 'Plaintext SMTP Payload',
          details: emailPayload
        }
      });

      if (!tlsEnabled) {
        addLog('warn', '[SECURITY WARNING] Phishing email was transmitted in cleartext! Wireshark captured headers.');
      }

      // Step 2: Processing mail server security rules
      setTimeout(() => {
        if (spamFilterLevel === 'High') {
          addLog('success', `[MAIL SEC] SpamAssassin sandboxed attachment "invoice_form_2026.pdf.exe". Phishing mail QUARANTINED.`);
          setIsAttackActive(false);
          setActiveAttackType(null);
        } else {
          // Deliver to client
          addLog('warn', `[MAIL SEC] Phishing mail bypasses Spam Filter (${spamFilterLevel} level) - delivering to client inbox...`);
          
          const path2 = findPath(mailServer.id, hrClient.id);
          injectPacket({
            fromNode: mailServer.id,
            toNode: hrClient.id,
            path: path2,
            protocol: 'IMAP',
            info: 'IMAP Delivery: fetch invoice_form_2026.pdf.exe',
            length: 220,
            status: 'delivered',
            srcIp: mailServer.ip,
            destIp: hrClient.ip,
            payload: {
              title: 'IMAP Delivery payload',
              details: {
                'Mail Box': 'hr-manager@enterprise.com',
                'Download': 'invoice_form_2026.pdf.exe',
                'Size': '124 KB'
              }
            }
          });

          // Client opens and compromised!
          setTimeout(() => {
            addLog('error', `[IDS/IPS] CRITICAL: HR Manager PC executed malware! Retrograde reverse shell established.`);
            setCompromisedNodes(prev => [...prev, 'hr-client-1']);
            setNodes(prev => prev.map(n => 
              n.id === 'hr-client-1' 
                ? { ...n, status: 'alert', description: 'COMPROMISED: Active trojan reverse shell. Sending C2 beacons.' } 
                : n
            ));

            // Start sending C2 beacons
            let beacons = 0;
            attackIntervalRef.current = window.setInterval(() => {
              if (beacons >= 3) {
                clearInterval(attackIntervalRef.current!);
                setIsAttackActive(false);
                setActiveAttackType(null);
                return;
              }

              const pathC2 = findPath(hrClient.id, extRouter.id);
              injectPacket({
                fromNode: hrClient.id,
                toNode: extRouter.id,
                path: pathC2,
                protocol: 'TCP',
                info: 'TCP [C2 Beacon] PSH, ACK port 4444',
                length: 54,
                status: 'delivered',
                srcIp: hrClient.ip,
                destIp: '54.89.2.1', // Hacker command server IP
                payload: {
                  title: 'Trojan Reverse Shell Beacon',
                  details: {
                    'Source IP': hrClient.ip,
                    'Hacker IP': '54.89.2.1',
                    'Connection Port': '4444',
                    'Tunnel State': 'Active Shell Prompt (root)'
                  }
                }
              });
              addLog('error', `[IDS/IPS] CRITICAL: Active trojan beaconing to 54.89.2.1 from ${hrClient.ip}`);
              beacons++;
            }, 1200);

          }, 1000);
        }
      }, 1000);
    }
  };

  const handleStopAttack = () => {
    if (attackIntervalRef.current) clearInterval(attackIntervalRef.current);
    setIsAttackActive(false);
    setActiveAttackType(null);
    setLinks(prev => prev.map(l => ({ ...l, isAttacked: false })));
    addLog('info', 'Simulation attack execution aborted by administrator.');
  };

  const handleResetNetwork = () => {
    handleStopAttack();
    setNodes(JSON.parse(JSON.stringify(INITIAL_NODES)));
    setLinks(JSON.parse(JSON.stringify(INITIAL_LINKS)));
    setCompromisedNodes([]);
    setSelectedNodeId(null);
    setPackets([]);
    setPingLogs([]);
    setTlsEnabled(false);
    setSpamFilterLevel('Low');
    setLogs([]);
    addLog('success', 'Enterprise network simulation environment fully reset.');
  };

  // Compile Security Metrics
  const securityMetrics: SecurityScoreMetrics = {
    vlanSegmentation: true, // Always active
    firewallEnabled,
    aclHardenedCount: rules.filter(r => r.enabled && r.action === 'deny').length,
    tlsForEmail: tlsEnabled,
    spamFilterLevel,
    activeThreatCount: isAttackActive ? 1 : 0
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo">
          <Shield size={24} className="logo-icon" />
          <span className="logo-text">SecureNet Enterprise Simulator</span>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${activeTab === 'topology' ? 'active' : ''}`}
            onClick={() => setActiveTab('topology')}
          >
            <Activity size={16} />
            Topology & Control
          </button>
          <button 
            className={`nav-tab ${activeTab === 'wireshark' ? 'active' : ''}`}
            onClick={() => setActiveTab('wireshark')}
          >
            <Terminal size={16} />
            Wireshark {packets.length > 0 && <span style={{ fontSize: '0.65rem', background: 'var(--accent-cyan)', color: '#000', borderRadius: '9999px', padding: '0.1rem 0.35rem', marginLeft: '0.2rem', fontWeight: 700 }}>{packets.length}</span>}
          </button>
          <button 
            className={`nav-tab ${activeTab === 'firewall' ? 'active' : ''}`}
            onClick={() => setActiveTab('firewall')}
          >
            <Shield size={16} />
            Firewall Rules
          </button>
          <button 
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={16} />
            Security Scorecard
          </button>
          <button 
            className={`nav-tab ${activeTab === 'report' ? 'active' : ''}`}
            onClick={() => setActiveTab('report')}
          >
            <FileText size={16} />
            Audit Report & Guide
          </button>
        </nav>

        <div className="header-status">
          <button 
            className="btn btn-secondary" 
            onClick={handleResetNetwork}
            style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.75rem', gap: '0.35rem' }}
          >
            <RotateCcw size={12} />
            Reset Lab
          </button>
          <div className={`status-badge ${isAttackActive || compromisedNodes.length > 0 ? 'alerting' : ''}`}>
            {isAttackActive || compromisedNodes.length > 0 ? 'Intrusion Alerting' : 'Secure Operational'}
          </div>
        </div>
      </header>

      {/* Main Grid content depending on Tab */}
      {activeTab === 'topology' && (
        <main className="dashboard-grid">
          {/* Left panel: Attacks */}
          <div style={{ overflowY: 'auto' }}>
            <AttackPanel 
              onTriggerAttack={handleTriggerAttack}
              isAttackActive={isAttackActive}
              activeAttackType={activeAttackType}
              onStopAttack={handleStopAttack}
              spamFilterLevel={spamFilterLevel}
              setSpamFilterLevel={setSpamFilterLevel}
              tlsEnabled={tlsEnabled}
              setTlsEnabled={setTlsEnabled}
            />
          </div>

          {/* Middle: Canvas & Console */}
          <div className="dashboard-main">
            <NetworkTopology 
              nodes={nodes}
              links={links}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
              activeAnimations={activeAnimations}
            />
            <ConsoleLogs 
              logs={logs} 
              onClearLogs={() => setLogs([])} 
              rules={rules}
              nodes={nodes}
              onPing={handlePing}
            />
          </div>

          {/* Right: Inspector */}
          <div>
            <InspectorPanel 
              node={nodes.find(n => n.id === selectedNodeId) || null}
              allNodes={nodes}
              onPing={handlePing}
              pingLogs={pingLogs}
              isPinging={isPinging}
            />
          </div>
        </main>
      )}

      {activeTab === 'wireshark' && (
        <main style={{ height: 'calc(100vh - 60px)' }}>
          <WiresharkConsole packets={packets} />
        </main>
      )}

      {activeTab === 'firewall' && (
        <main style={{ height: 'calc(100vh - 60px)', overflowY: 'auto', background: 'rgba(8, 12, 20, 0.2)' }}>
          <FirewallSettings 
            rules={rules}
            onAddRule={handleAddRule}
            onDeleteRule={handleDeleteRule}
            firewallEnabled={firewallEnabled}
            onToggleFirewall={handleToggleFirewall}
          />
        </main>
      )}

      {activeTab === 'dashboard' && (
        <main style={{ height: 'calc(100vh - 60px)', overflowY: 'auto', background: 'rgba(8, 12, 20, 0.2)' }}>
          <SecurityDashboard 
            metrics={securityMetrics}
            compromisedNodes={compromisedNodes}
          />
        </main>
      )}

      {activeTab === 'report' && (
        <main style={{ height: 'calc(100vh - 60px)', overflowY: 'auto', background: 'rgba(8, 12, 20, 0.2)' }}>
          <ReportGenerator 
            rules={rules}
            logs={logs}
            metrics={securityMetrics}
            compromisedNodes={compromisedNodes}
          />
        </main>
      )}
    </div>
  );
}
