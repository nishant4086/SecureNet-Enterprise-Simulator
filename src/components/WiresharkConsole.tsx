import React, { useState } from 'react';
import type { SimulatedPacket } from '../types/network';
import { Eye, Filter, Info, ChevronDown, ChevronRight } from 'lucide-react';

interface WiresharkConsoleProps {
  packets: SimulatedPacket[];
}

export const WiresharkConsole: React.FC<WiresharkConsoleProps> = ({ packets }) => {
  const [filterText, setFilterText] = useState('');
  const [selectedPacketId, setSelectedPacketId] = useState<string | null>(null);
  
  // Detail tree expansion states
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
    frame: true,
    eth: true,
    ip: true,
    proto: true,
    app: true
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterText(e.target.value);
  };

  const getFilteredPackets = () => {
    if (!filterText.trim()) return packets;

    const term = filterText.toLowerCase().trim();

    // Check for IP address filters (e.g. "ip.addr == 192.168.10.15" or "ip.src == ...")
    if (term.includes('ip.addr')) {
      const match = term.match(/ip\.addr\s*==\s*([\d\.]+)/);
      if (match) {
        const ip = match[1];
        return packets.filter(p => p.srcIp === ip || p.destIp === ip);
      }
    }
    if (term.includes('ip.src')) {
      const match = term.match(/ip\.src\s*==\s*([\d\.]+)/);
      if (match) {
        const ip = match[1];
        return packets.filter(p => p.srcIp === ip);
      }
    }
    if (term.includes('ip.dst')) {
      const match = term.match(/ip\.dst\s*==\s*([\d\.]+)/);
      if (match) {
        const ip = match[1];
        return packets.filter(p => p.destIp === ip);
      }
    }

    // Protocol filters (e.g. "tcp", "udp", "arp", "smtp", "icmp")
    if (['tcp', 'udp', 'arp', 'smtp', 'imap', 'tls', 'icmp'].includes(term)) {
      return packets.filter(p => p.protocol.toLowerCase() === term);
    }

    // Fallback general text search
    return packets.filter(p => 
      p.protocol.toLowerCase().includes(term) ||
      p.srcIp.includes(term) ||
      p.destIp.includes(term) ||
      p.info.toLowerCase().includes(term)
    );
  };

  const filteredPackets = getFilteredPackets();
  const selectedPacket = packets.find(p => p.id === selectedPacketId);

  const getProtoColorClass = (proto: string) => {
    switch (proto.toLowerCase()) {
      case 'tcp': return 'proto-tcp';
      case 'udp': return 'proto-udp';
      case 'smtp': return 'proto-smtp';
      case 'imap': return 'proto-imap';
      case 'tls': return 'proto-tls';
      case 'arp': return 'proto-arp';
      case 'icmp': return 'proto-icmp';
      default: return '';
    }
  };

  return (
    <div className="wireshark-container" style={{ height: '100%' }}>
      {/* Filter Bar */}
      <div className="wireshark-toolbar">
        <Filter size={14} style={{ color: '#38bdf8' }} />
        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Filter:</span>
        <input
          type="text"
          className="wireshark-filter-input"
          placeholder="e.g. tcp, arp, smtp, ip.addr == 192.168.10.15..."
          value={filterText}
          onChange={handleFilterChange}
        />
        {filterText && (
          <button 
            onClick={() => setFilterText('')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              fontSize: '0.75rem'
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Packet List Pane */}
      <div className="wireshark-packet-list">
        {filteredPackets.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
            No captured packets match filter or network is idle.
          </div>
        ) : (
          <table className="wireshark-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>No.</th>
                <th style={{ width: '70px' }}>Time</th>
                <th style={{ width: '120px' }}>Source IP</th>
                <th style={{ width: '120px' }}>Destination IP</th>
                <th style={{ width: '70px' }}>Protocol</th>
                <th style={{ width: '50px' }}>Length</th>
                <th>Info</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackets.map((p, idx) => (
                <tr 
                  key={p.id}
                  onClick={() => setSelectedPacketId(p.id)}
                  className={selectedPacketId === p.id ? 'selected' : ''}
                >
                  <td>{idx + 1}</td>
                  <td>{p.timestamp.split('T')[1]?.substring(0, 8) || p.timestamp}</td>
                  <td>{p.srcIp}</td>
                  <td>{p.destIp}</td>
                  <td>
                    <span 
                      className={`acl-badge ${getProtoColorClass(p.protocol)}`}
                      style={{ padding: '0.1rem 0.35rem', borderRadius: '3px', fontWeight: 700 }}
                    >
                      {p.protocol}
                    </span>
                  </td>
                  <td>{p.length}</td>
                  <td style={{ 
                    color: p.status === 'dropped' ? '#f87171' : 'inherit',
                    fontStyle: p.status === 'dropped' ? 'italic' : 'normal'
                  }}>
                    {p.status === 'dropped' ? `[DROPPED BY FW] ${p.info}` : p.info}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Packet Details Pane */}
      <div className="wireshark-packet-details">
        {!selectedPacket ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.75rem', height: '100%', justifyContent: 'center' }}>
            <Eye size={14} />
            Select a packet from the list above to view frame details and decrypted headers.
          </div>
        ) : (
          <>
            {/* Frame Layer */}
            <div className="wireshark-detail-node">
              <div className="wireshark-detail-title" onClick={() => toggleSection('frame')}>
                {expandedSections.frame ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {' '}Frame {packets.indexOf(selectedPacket) + 1}: {selectedPacket.length} bytes on wire
              </div>
              {expandedSections.frame && (
                <div className="wireshark-detail-body">
                  <span>Interface: VLAN {selectedPacket.protocol === 'ARP' ? 'Local' : 'Routing Interface'}</span>
                  <span>Encapsulation type: Ethernet (1)</span>
                  <span>Arrival Time: {selectedPacket.timestamp}</span>
                  <span>Frame Number: {packets.indexOf(selectedPacket) + 1}</span>
                  <span>Frame Length: {selectedPacket.length} bytes ({selectedPacket.length * 8} bits)</span>
                  <span>Capture Status: {selectedPacket.status.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Ethernet II Layer */}
            <div className="wireshark-detail-node">
              <div className="wireshark-detail-title" onClick={() => toggleSection('eth')}>
                {expandedSections.eth ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {' '}Ethernet II, Src: {selectedPacket.protocol === 'ARP' ? '00:0A:95:9D:68:66' : 'Dynamic MAC'}, Dst: Broadcast/Gateway
              </div>
              {expandedSections.eth && (
                <div className="wireshark-detail-body">
                  <span>Destination: Broadcast (ff:ff:ff:ff:ff:ff)</span>
                  <span>Source: MAC interface ({selectedPacket.protocol === 'ARP' ? '00:0A:95:9D:68:66' : '00:0A:95:...'})</span>
                  <span>Type: IPv4 (0x0800)</span>
                </div>
              )}
            </div>

            {/* Internet Protocol (IP) Layer */}
            <div className="wireshark-detail-node">
              <div className="wireshark-detail-title" onClick={() => toggleSection('ip')}>
                {expandedSections.ip ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {' '}Internet Protocol Version 4, Src: {selectedPacket.srcIp}, Dst: {selectedPacket.destIp}
              </div>
              {expandedSections.ip && (
                <div className="wireshark-detail-body">
                  <span>Version: 4</span>
                  <span>Header Length: 20 bytes (5)</span>
                  <span>Differentiated Services Field: 0x00 (DSCP: CS0, ECN: Not-ECT)</span>
                  <span>Total Length: {selectedPacket.length} bytes</span>
                  <span>Identification: 0x4f12 (20242)</span>
                  <span>Flags: 0x4000, Don't fragment</span>
                  <span>Time to Live: 64</span>
                  <span>Protocol: {selectedPacket.protocol} (0x{selectedPacket.protocol === 'TCP' ? '06' : selectedPacket.protocol === 'UDP' ? '11' : '01'})</span>
                  <span>Header Checksum: 0x7c4f [validation disabled]</span>
                  <span>Source Address: {selectedPacket.srcIp}</span>
                  <span>Destination Address: {selectedPacket.destIp}</span>
                </div>
              )}
            </div>

            {/* Transport Layer (TCP/UDP/ICMP) */}
            <div className="wireshark-detail-node">
              <div className="wireshark-detail-title" onClick={() => toggleSection('proto')}>
                {expandedSections.proto ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {' '}{selectedPacket.protocol} Layer Details
              </div>
              {expandedSections.proto && (
                <div className="wireshark-detail-body">
                  {selectedPacket.protocol === 'TCP' || selectedPacket.protocol === 'SMTP' || selectedPacket.protocol === 'IMAP' || selectedPacket.protocol === 'TLS' ? (
                    <>
                      <span>Source Port: {selectedPacket.payload.details['Src Port'] || '49152'}</span>
                      <span>Destination Port: {selectedPacket.payload.details['Dest Port'] || '80'}</span>
                      <span>Sequence Number: 1 (relative sequence number)</span>
                      <span>Acknowledgment Number: 1 (relative ack number)</span>
                      <span>Header Length: 32 bytes (8)</span>
                      <span>Flags: {selectedPacket.info.includes('SYN') ? '0x002 (SYN)' : selectedPacket.info.includes('ACK') ? '0x018 (PSH, ACK)' : '0x010 (ACK)'}</span>
                      <span>Window Size: 64240</span>
                      <span>Checksum: 0x9b31 [validation disabled]</span>
                    </>
                  ) : selectedPacket.protocol === 'UDP' ? (
                    <>
                      <span>Source Port: 5353</span>
                      <span>Destination Port: 5353</span>
                      <span>Length: {selectedPacket.length - 20}</span>
                      <span>Checksum: 0x3d2f [validation disabled]</span>
                    </>
                  ) : selectedPacket.protocol === 'ICMP' ? (
                    <>
                      <span>Type: {selectedPacket.info.includes('reply') ? '0 (Echo reply)' : '8 (Echo request)'}</span>
                      <span>Code: 0</span>
                      <span>Checksum: 0xf221 [correct]</span>
                      <span>Identifier: 0x0001</span>
                      <span>Sequence Number: {selectedPacket.payload.details['Sequence'] || '1'}</span>
                    </>
                  ) : (
                    <>
                      <span>Hardware type: Ethernet (1)</span>
                      <span>Protocol type: IPv4 (0x0800)</span>
                      <span>Hardware size: 6</span>
                      <span>Protocol size: 4</span>
                      <span>Opcode: {selectedPacket.info.includes('reply') ? 'reply (2)' : 'request (1)'}</span>
                      <span>Sender MAC: {selectedPacket.payload.details['Sender MAC'] || '00:0A:95:9D:68:66'}</span>
                      <span>Sender IP: {selectedPacket.srcIp}</span>
                      <span>Target IP: {selectedPacket.destIp}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Application Data Layer (decrypted payload) */}
            {selectedPacket.payload && (
              <div className="wireshark-detail-node">
                <div className="wireshark-detail-title" onClick={() => toggleSection('app')}>
                  {expandedSections.app ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  {' '}Application Payload: {selectedPacket.payload.title}
                </div>
                {expandedSections.app && (
                  <div className="wireshark-detail-body" style={{ background: '#0a0a0f', padding: '0.4rem', border: '1px solid #1a2233', borderRadius: '4px', marginTop: '0.2rem' }}>
                    {Object.entries(selectedPacket.payload.details).map(([key, val]) => (
                      <span key={key} style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                        <strong style={{ color: '#06b6d4' }}>{key}:</strong> {val}
                      </span>
                    ))}
                    
                    {/* Clear text warning if TLS was disabled on an email */}
                    {(selectedPacket.protocol === 'SMTP' || selectedPacket.protocol === 'IMAP') && 
                     !selectedPacket.payload.details['Encryption']?.includes('TLS') && (
                      <div style={{
                        marginTop: '0.4rem',
                        background: 'rgba(234, 179, 8, 0.1)',
                        border: '1px solid rgba(234, 179, 8, 0.3)',
                        borderRadius: '4px',
                        padding: '0.3rem',
                        fontSize: '0.65rem',
                        color: 'var(--accent-yellow)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <Info size={12} />
                        SECURITY WARNING: Plaintext SMTP/IMAP protocol detected. Credentials and email headers are fully exposed to network sniffers!
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
