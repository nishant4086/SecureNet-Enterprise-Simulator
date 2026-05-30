import React, { useState, useEffect, useRef } from 'react';
import type { ConsoleLog, ACLRule, NetworkNode } from '../types/network';
import { Terminal, Trash2, ShieldAlert } from 'lucide-react';

interface ConsoleLogsProps {
  logs: ConsoleLog[];
  onClearLogs: () => void;
  rules: ACLRule[];
  nodes: NetworkNode[];
  onPing: (fromId: string, toId: string) => void;
}

const CISCO_BANNER = `Cisco IOS Software, Catalyst L3 Switch Software (CAT3K_CAA-UNIVERSALK9-M), Version 16.9.3, RELEASE SOFTWARE (fc2)
Technical Support: http://www.cisco.com/techsupport
Copyright (c) 1986-2026 by Cisco Systems, Inc.
Compiled Wed 13-Mar-26 12:44 by administrator`;

export const ConsoleLogs: React.FC<ConsoleLogsProps> = ({
  logs,
  onClearLogs,
  rules,
  nodes,
  onPing
}) => {
  const [activeTab, setActiveTab] = useState<'syslog' | 'cli'>('syslog');
  
  // CLI States
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<string[]>([
    CISCO_BANNER,
    'Core-Switch-L3# '
  ]);

  const syslogContainerRef = useRef<HTMLDivElement>(null);
  const cliContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (activeTab === 'syslog' && syslogContainerRef.current) {
      syslogContainerRef.current.scrollTop = syslogContainerRef.current.scrollHeight;
    }
  }, [logs, activeTab]);

  // Auto-scroll CLI
  useEffect(() => {
    if (activeTab === 'cli' && cliContainerRef.current) {
      cliContainerRef.current.scrollTop = cliContainerRef.current.scrollHeight;
    }
  }, [cliHistory, activeTab]);

  const getLogClass = (type: string) => {
    switch (type) {
      case 'info': return 'console-line info';
      case 'warn': return 'console-line warn';
      case 'error': return 'console-line error';
      case 'success': return 'console-line success';
      default: return 'console-line';
    }
  };

  // Cisco CLI Command Parser
  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cliInput.trim();
    if (!cmd) return;

    const newHistory = [...cliHistory];
    
    // Replace the last input prompt line with the entered command
    if (newHistory.length > 0 && newHistory[newHistory.length - 1] === 'Core-Switch-L3# ') {
      newHistory[newHistory.length - 1] = `Core-Switch-L3# ${cmd}`;
    } else {
      newHistory.push(`Core-Switch-L3# ${cmd}`);
    }

    const commandLower = cmd.toLowerCase();

    if (commandLower === 'help') {
      newHistory.push(
        'Cisco IOS Emulated Shell Commands:\n' +
        '  show ip route            - Display IP routing table\n' +
        '  show ip interface brief  - SVI VLAN interface status table\n' +
        '  show access-lists        - Display active Access Control Lists\n' +
        '  ping <IP_ADDRESS>        - Trigger ICMP path diagnostics\n' +
        '  clear                    - Clear terminal screen\n' +
        '  help                     - Show this menu'
      );
    } else if (commandLower === 'clear') {
      setCliHistory(['Core-Switch-L3# ']);
      setCliInput('');
      return;
    } else if (commandLower === 'show ip route' || commandLower === 'show ip rot' || commandLower === 'sh ip ro') {
      newHistory.push(
        'Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP\n' +
        '       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area\n\n' +
        'Gateway of last resort is 192.168.1.1 to network 0.0.0.0\n\n' +
        'S*    0.0.0.0/0 [1/0] via 192.168.1.1\n' +
        'C     192.168.1.0/24 is directly connected, Vlan1\n' +
        'L     192.168.1.2/32 is directly connected, Vlan1\n' +
        'C     192.168.10.0/24 is directly connected, Vlan10\n' +
        'C     192.168.20.0/24 is directly connected, Vlan20\n' +
        'C     192.168.30.0/24 is directly connected, Vlan30\n' +
        'C     192.168.40.0/24 is directly connected, Vlan40\n' +
        'C     192.168.50.0/24 is directly connected, Vlan50'
      );
    } else if (commandLower === 'show ip interface brief' || commandLower === 'show ip int brief' || commandLower === 'sh ip int br') {
      newHistory.push(
        'Interface              IP-Address      OK? Method Status                Protocol\n' +
        'Vlan1                  192.168.1.2     YES manual up                    up      \n' +
        'Vlan10                 192.168.10.1    YES manual up                    up      \n' +
        'Vlan20                 192.168.20.1    YES manual up                    up      \n' +
        'Vlan30                 192.168.30.1    YES manual up                    up      \n' +
        'Vlan40                 192.168.40.1    YES manual up                    up      \n' +
        'Vlan50                 192.168.50.1    YES manual up                    up      '
      );
    } else if (commandLower === 'show access-lists' || commandLower === 'show acl' || commandLower === 'sh acl') {
      let aclOutput = 'Extended IP access list FW_PERIMETER_POLICY\n';
      rules.forEach((r, i) => {
        const order = (i + 1) * 10;
        aclOutput += `    ${order} ${r.action} ${r.protocol.toLowerCase()} ${r.srcSubnet} ${r.destSubnet} eq ${r.port === '*' ? 'any' : r.port} (${r.enabled ? 'active' : 'inactive'})\n`;
      });
      newHistory.push(aclOutput.trim());
    } else if (commandLower.startsWith('ping ')) {
      const parts = cmd.split(' ');
      const ip = parts[1];
      
      if (!ip) {
        newHistory.push('% Incomplete command.');
      } else {
        // Resolve target node by IP
        const targetNode = nodes.find(n => n.ip === ip);
        
        if (!targetNode) {
          newHistory.push(
            `Type escape sequence to abort.\n` +
            `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n` +
            `.....\n` +
            `Success rate is 0 percent (0/5)`
          );
        } else {
          // Trigger SVI ping in core app
          onPing('core-switch', targetNode.id);
          
          // Estimate outcome based on active firewall
          // We can evaluate ping from core-switch to target
          const hasDenyRule = rules.some(r => r.enabled && r.action === 'deny' && 
            (r.srcSubnet === '*' || r.srcSubnet.startsWith('192.168.1.')) && 
            (r.destSubnet === '*' || targetNode.ip.startsWith(r.destSubnet.substring(0, 11)))
          );

          if (hasDenyRule) {
            newHistory.push(
              `Type escape sequence to abort.\n` +
              `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n` +
              `.....\n` +
              `Success rate is 0 percent (0/5) (Traffic blocked by Extended ACL)`
            );
          } else {
            newHistory.push(
              `Type escape sequence to abort.\n` +
              `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n` +
              `!!!!!\n` +
              `Success rate is 100 percent (5/5), round-trip min/avg/max = 2/4/9 ms`
            );
          }
        }
      }
    } else {
      newHistory.push(`% Invalid command: '${cmd}'. Type 'help' for options.`);
    }

    newHistory.push('Core-Switch-L3# ');
    setCliHistory(newHistory);
    setCliInput('');
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '220px', padding: 0, overflow: 'hidden' }}>
      
      {/* Console Tab Header */}
      <div className="console-tabs-header">
        <div className="console-tab-buttons">
          <button 
            className={`console-tab-btn ${activeTab === 'syslog' ? 'active' : ''}`}
            onClick={() => setActiveTab('syslog')}
          >
            <ShieldAlert size={12} />
            Syslog Stream Alarms
          </button>
          <button 
            className={`console-tab-btn ${activeTab === 'cli' ? 'active' : ''}`}
            onClick={() => setActiveTab('cli')}
          >
            <Terminal size={12} />
            Cisco IOS CLI Terminal
          </button>
        </div>

        {activeTab === 'syslog' && (
          <button 
            onClick={onClearLogs} 
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.7rem'
            }}
            title="Clear Logs"
          >
            <Trash2 size={12} />
            Clear
          </button>
        )}
      </div>

      {/* Tab 1: Syslog Event Console */}
      {activeTab === 'syslog' && (
        <div 
          ref={syslogContainerRef}
          className="console-container" 
          style={{ flex: 1, height: 'auto', background: '#020617' }}
        >
          {logs.length === 0 ? (
            <div className="console-line info" style={{ opacity: 0.4, fontStyle: 'italic' }}>
              System online. Waiting for traffic syslogs...
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className={getLogClass(log.type)}>
                <span className="console-line time">[{log.timestamp}]</span>{' '}
                {log.message}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Cisco IOS CLI Emulator */}
      {activeTab === 'cli' && (
        <div 
          ref={cliContainerRef}
          className="cli-container"
          style={{ flex: 1 }}
          onClick={() => {
            const inputEl = document.getElementById('cisco-cli-input');
            if (inputEl) inputEl.focus();
          }}
        >
          <div className="cli-history">
            {cliHistory.map((line, idx) => (
              <div key={idx} style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>{line}</div>
            ))}
          </div>
          
          <form onSubmit={handleCliSubmit} className="cli-input-line">
            <input
              id="cisco-cli-input"
              type="text"
              className="cli-input"
              value={cliInput}
              onChange={(e) => setCliInput(e.target.value)}
              placeholder="Type command (e.g. show ip route, show ip int brief)..."
              autoComplete="off"
              autoFocus
            />
          </form>
        </div>
      )}
    </div>
  );
};
