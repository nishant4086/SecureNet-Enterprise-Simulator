import type { NetworkNode, NetworkLink } from '../types/network';

export const INITIAL_NODES: NetworkNode[] = [
  {
    id: 'router',
    label: 'Edge Router',
    type: 'router',
    ip: '203.0.113.1',
    mac: '00:0A:95:9D:68:16',
    vlan: 0,
    vlanName: 'WAN',
    department: 'WAN',
    status: 'normal',
    x: 400,
    y: 50,
    description: 'ISP Gateway routing traffic to the Internet (WAN) and managing external routing tables.',
    os: 'Cisco IOS-XE 17.9',
    services: ['NAT', 'BGP Routing', 'DHCP Server']
  },
  {
    id: 'firewall',
    label: 'NGFW Firewall',
    type: 'firewall',
    ip: '192.168.1.1',
    mac: '00:0A:95:9D:68:17',
    vlan: 1,
    vlanName: 'Management',
    department: 'Security',
    status: 'normal',
    x: 400,
    y: 130,
    description: 'Next-Generation Firewall checking ACL rules, inspection headers, and VPN handshakes.',
    os: 'FortiOS 7.2',
    services: ['Stateful Filtering', 'IPS Shield', 'SSL VPN']
  },
  {
    id: 'core-switch',
    label: 'Core L3 Switch',
    type: 'switch',
    ip: '192.168.1.2',
    mac: '00:0A:95:9D:68:18',
    vlan: 1,
    vlanName: 'Management',
    department: 'IT Operations',
    status: 'normal',
    x: 400,
    y: 230,
    description: 'Layer 3 central switch. Distributes inter-VLAN routing across departments.',
    os: 'Cisco NX-OS 9.3',
    services: ['Inter-VLAN Routing', 'Spanning Tree (RSTP)']
  },
  {
    id: 'ids',
    label: 'IDS/IPS Sniffer',
    type: 'ids',
    ip: '192.168.1.3',
    mac: '00:0A:95:9D:68:19',
    vlan: 1,
    vlanName: 'Management',
    department: 'Security',
    status: 'normal',
    x: 230,
    y: 180,
    description: 'Intrusion Detection/Prevention sensor running signature logs on traffic from Core Switch SPAN port.',
    os: 'Suricata / Snort 3',
    services: ['Deep Packet Inspection', 'Threat Alerts']
  },
  {
    id: 'dmz-switch',
    label: 'DMZ Switch',
    type: 'switch',
    ip: '192.168.50.1',
    mac: '00:0A:95:9D:68:20',
    vlan: 50,
    vlanName: 'DMZ Zone',
    department: 'Public Facing Services',
    status: 'normal',
    x: 580,
    y: 180,
    description: 'Access Switch for public-facing servers. Kept isolated from internal networks.',
    os: 'Cisco Catalyst 9300',
    services: ['VLAN 50 Trunking']
  },
  {
    id: 'web-server',
    label: 'Web Server',
    type: 'server',
    ip: '192.168.50.10',
    mac: '00:0A:95:9D:68:21',
    vlan: 50,
    vlanName: 'DMZ Zone',
    department: 'DMZ Infrastructure',
    status: 'normal',
    x: 720,
    y: 130,
    description: 'Public-facing corporate site. Vulnerable to SYN floods and resource depletion.',
    os: 'Ubuntu Server 22.04 LTS',
    services: ['HTTP (Port 80)', 'HTTPS (Port 443)', 'Nginx 1.24']
  },
  {
    id: 'mail-server',
    label: 'Secure Mail Server',
    type: 'server',
    ip: '192.168.50.25',
    mac: '00:0A:95:9D:68:22',
    vlan: 50,
    vlanName: 'DMZ Zone',
    department: 'DMZ Infrastructure',
    status: 'normal',
    x: 720,
    y: 230,
    description: 'Processes SMTP and IMAP connections. Secured with TLS configuration toggles.',
    os: 'Debian Enterprise 12',
    services: ['SMTP (Port 25)', 'IMAP (Port 143)', 'Postfix/Dovecot']
  },
  {
    id: 'hr-switch',
    label: 'HR Access Switch',
    type: 'switch',
    ip: '192.168.10.1',
    mac: '00:0A:95:9D:68:23',
    vlan: 10,
    vlanName: 'HR Subnet',
    department: 'Human Resources',
    status: 'normal',
    x: 180,
    y: 350,
    description: 'Local switch grouping HR employees, separated into secure VLAN 10.',
    os: 'Cisco Catalyst 2960',
    services: ['802.1Q tagging', 'VLAN 10 Access']
  },
  {
    id: 'hr-client-1',
    label: 'HR Manager PC',
    type: 'client',
    ip: '192.168.10.15',
    mac: '00:0A:95:9D:68:24',
    vlan: 10,
    vlanName: 'HR Subnet',
    department: 'Human Resources',
    status: 'normal',
    x: 100,
    y: 450,
    description: 'Workstation processing recruitment and salary reviews.',
    os: 'Windows 11 Pro',
    services: ['DHCP Client', 'Outlook Web Access']
  },
  {
    id: 'hr-client-2',
    label: 'HR DB Server',
    type: 'server',
    ip: '192.168.10.100',
    mac: '00:0A:95:9D:68:25',
    vlan: 10,
    vlanName: 'HR Subnet',
    department: 'Human Resources',
    status: 'normal',
    x: 230,
    y: 450,
    description: 'Private SQL Database containing employee contracts, PII, and payroll details.',
    os: 'Windows Server 2022',
    services: ['SQL Server (Port 1433)']
  },
  {
    id: 'finance-switch',
    label: 'Finance Access Switch',
    type: 'switch',
    ip: '192.168.20.1',
    mac: '00:0A:95:9D:68:26',
    vlan: 20,
    vlanName: 'Finance Subnet',
    department: 'Finance & Accounts',
    status: 'normal',
    x: 340,
    y: 350,
    description: 'Departmental switch for financial auditing systems and bank gateways.',
    os: 'Cisco Catalyst 2960',
    services: ['VLAN 20 Access', 'DHCP Snooping']
  },
  {
    id: 'finance-client-1',
    label: 'Finance PC',
    type: 'client',
    ip: '192.168.20.50',
    mac: '00:0A:95:9D:68:27',
    vlan: 20,
    vlanName: 'Finance Subnet',
    department: 'Finance & Accounts',
    status: 'normal',
    x: 340,
    y: 450,
    description: 'ERP access workstation handling purchase invoicing.',
    os: 'Windows 11 Pro',
    services: ['DHCP Client', 'SaaS ERP portal']
  },
  {
    id: 'it-switch',
    label: 'IT Access Switch',
    type: 'switch',
    ip: '192.168.30.1',
    mac: '00:0A:95:9D:68:28',
    vlan: 30,
    vlanName: 'IT Operations',
    department: 'IT Operations',
    status: 'normal',
    x: 500,
    y: 350,
    description: 'VLAN 30 distribution node for management, monitoring tools, and terminal shells.',
    os: 'Cisco Catalyst 9200',
    services: ['VLAN 30 Access', 'SSH Hardened']
  },
  {
    id: 'it-client-1',
    label: 'IT Admin Laptop',
    type: 'client',
    ip: '192.168.30.10',
    mac: '00:0A:95:9D:68:29',
    vlan: 30,
    vlanName: 'IT Operations',
    department: 'IT Operations',
    status: 'normal',
    x: 460,
    y: 450,
    description: 'Administrator Laptop with authorized console keyrings and network access.',
    os: 'macOS Sonoma',
    services: ['Terminal SSH', 'Ansible Server', 'Wireshark App']
  },
  {
    id: 'it-client-2',
    label: 'Syslog Monitor',
    type: 'server',
    ip: '192.168.30.100',
    mac: '00:0A:95:9D:68:30',
    vlan: 30,
    vlanName: 'IT Operations',
    department: 'IT Operations',
    status: 'normal',
    x: 560,
    y: 450,
    description: 'Collects security logs, router messages, and IDS logs for active auditing.',
    os: 'Rocky Linux 9 (SELinux)',
    services: ['rsyslog (Port 514)', 'Elastic Stack']
  },
  {
    id: 'guest-ap',
    label: 'Guest AP',
    type: 'switch',
    ip: '192.168.40.1',
    mac: '00:0A:95:9D:68:31',
    vlan: 40,
    vlanName: 'Guest Wi-Fi',
    department: 'Guests & Public',
    status: 'normal',
    x: 680,
    y: 350,
    description: 'Wireless Access Point. Isolates devices into untrusted VLAN 40.',
    os: 'Cisco Meraki MR46',
    services: ['SSID Broadcast', 'WPA2-PSK Isolation']
  },
  {
    id: 'guest-client-1',
    label: 'Guest Mobile',
    type: 'client',
    ip: '192.168.40.15',
    mac: '00:0A:95:9D:68:32',
    vlan: 40,
    vlanName: 'Guest Wi-Fi',
    department: 'Guests & Public',
    status: 'normal',
    x: 660,
    y: 450,
    description: 'Visitor mobile phone connected to public SSID to browse websites.',
    os: 'iOS 17.5',
    services: ['DHCP Client', 'HTTPS Browsing']
  },
  {
    id: 'guest-attacker',
    label: 'Rogue Device',
    type: 'client',
    ip: '192.168.40.66',
    mac: '00:0A:95:9D:68:66',
    vlan: 40,
    vlanName: 'Guest Wi-Fi',
    department: 'Guests & Public',
    status: 'normal',
    x: 760,
    y: 450,
    description: 'Compromised host or rogue laptop scanning ports, spoofing ARP, or flooding targets.',
    os: 'Kali Linux 2024.2',
    services: ['nmap scanner', 'macchanger', 'arp-spoof']
  }
];

export const INITIAL_LINKS: NetworkLink[] = [
  { id: 'l1', from: 'router', to: 'firewall', type: 'fiber', active: true, isAttacked: false },
  { id: 'l2', from: 'firewall', to: 'core-switch', type: 'fiber', active: true, isAttacked: false },
  { id: 'l3', from: 'core-switch', to: 'ids', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l4', from: 'core-switch', to: 'dmz-switch', type: 'fiber', active: true, isAttacked: false },
  { id: 'l5', from: 'dmz-switch', to: 'web-server', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l6', from: 'dmz-switch', to: 'mail-server', type: 'ethernet', active: true, isAttacked: false },
  
  { id: 'l7', from: 'core-switch', to: 'hr-switch', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l8', from: 'hr-switch', to: 'hr-client-1', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l9', from: 'hr-switch', to: 'hr-client-2', type: 'ethernet', active: true, isAttacked: false },
  
  { id: 'l10', from: 'core-switch', to: 'finance-switch', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l11', from: 'finance-switch', to: 'finance-client-1', type: 'ethernet', active: true, isAttacked: false },
  
  { id: 'l12', from: 'core-switch', to: 'it-switch', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l13', from: 'it-switch', to: 'it-client-1', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l14', from: 'it-switch', to: 'it-client-2', type: 'ethernet', active: true, isAttacked: false },
  
  { id: 'l15', from: 'core-switch', to: 'guest-ap', type: 'ethernet', active: true, isAttacked: false },
  { id: 'l16', from: 'guest-ap', to: 'guest-client-1', type: 'wifi', active: true, isAttacked: false },
  { id: 'l17', from: 'guest-ap', to: 'guest-attacker', type: 'wifi', active: true, isAttacked: false }
];

export const PARENTS: { [key: string]: string } = {
  'hr-client-1': 'hr-switch',
  'hr-client-2': 'hr-switch',
  'hr-switch': 'core-switch',
  
  'finance-client-1': 'finance-switch',
  'finance-switch': 'core-switch',
  
  'it-client-1': 'it-switch',
  'it-client-2': 'it-switch',
  'it-switch': 'core-switch',
  
  'guest-client-1': 'guest-ap',
  'guest-attacker': 'guest-ap',
  'guest-ap': 'core-switch',
  
  'web-server': 'dmz-switch',
  'mail-server': 'dmz-switch',
  'dmz-switch': 'core-switch',
  
  'ids': 'core-switch',
  'core-switch': 'firewall',
  'firewall': 'router'
};

export function findPath(fromId: string, toId: string): string[] {
  if (fromId === toId) return [fromId];

  const getAncestors = (id: string): string[] => {
    const list = [id];
    let curr = id;
    while (PARENTS[curr]) {
      list.push(PARENTS[curr]);
      curr = PARENTS[curr];
    }
    return list;
  };

  const pathA = getAncestors(fromId);
  const pathB = getAncestors(toId);

  // Find lowest common ancestor
  let lca = '';
  for (const node of pathA) {
    if (pathB.includes(node)) {
      lca = node;
      break;
    }
  }

  if (!lca) return [];

  // Build path from fromId to lca
  const fromToLca: string[] = [];
  for (const node of pathA) {
    fromToLca.push(node);
    if (node === lca) break;
  }

  // Build path from lca to toId (reverse of pathB segment)
  const lcaToTo: string[] = [];
  const lcaIdx = pathB.indexOf(lca);
  for (let i = lcaIdx - 1; i >= 0; i--) {
    lcaToTo.push(pathB[i]);
  }

  return [...fromToLca, ...lcaToTo];
}
