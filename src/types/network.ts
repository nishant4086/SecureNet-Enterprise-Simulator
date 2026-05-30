export type NodeType = 'router' | 'switch' | 'firewall' | 'server' | 'client' | 'ids';

export interface NetworkNode {
  id: string;
  label: string;
  type: NodeType;
  ip: string;
  mac: string;
  vlan: number;
  vlanName: string;
  department: string;
  status: 'normal' | 'alert';
  x: number;
  y: number;
  description: string;
  os?: string;
  services?: string[];
}

export interface NetworkLink {
  id: string;
  from: string;
  to: string;
  type: 'ethernet' | 'fiber' | 'wifi';
  active: boolean;
  isAttacked: boolean;
}

export interface SimulatedPacket {
  id: string;
  fromNode: string;
  toNode: string;
  path: string[]; // Node IDs in sequence
  protocol: 'TCP' | 'UDP' | 'SMTP' | 'IMAP' | 'TLS' | 'ARP' | 'ICMP';
  info: string;
  length: number;
  status: 'delivered' | 'dropped' | 'compromised';
  timestamp: string;
  srcIp: string;
  destIp: string;
  payload: {
    title: string;
    details: { [key: string]: string };
  };
}

export interface ConsoleLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

export interface ACLRule {
  id: string;
  name: string;
  srcSubnet: string; // e.g. '192.168.10.0/24' or '*'
  destSubnet: string;
  protocol: 'ANY' | 'TCP' | 'UDP' | 'ICMP' | 'SMTP';
  port: string; // e.g. '80', '25', '*'
  action: 'permit' | 'deny';
  enabled: boolean;
}

export interface SecurityScoreMetrics {
  vlanSegmentation: boolean;
  firewallEnabled: boolean;
  aclHardenedCount: number;
  tlsForEmail: boolean;
  spamFilterLevel: 'Low' | 'Medium' | 'High';
  activeThreatCount: number;
}
