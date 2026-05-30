import React from 'react';
import type { NetworkNode, NetworkLink } from '../types/network';

interface NetworkTopologyProps {
  nodes: NetworkNode[];
  links: NetworkLink[];
  selectedNodeId: string | null;
  onSelectNode: (node: NetworkNode) => void;
  activeAnimations: Array<{
    id: string;
    pathString: string;
    color: string;
    duration: number;
  }>;
}

export const NetworkTopology: React.FC<NetworkTopologyProps> = ({
  nodes,
  links,
  selectedNodeId,
  onSelectNode,
  activeAnimations
}) => {

  const getNodeStyles = (node: NetworkNode) => {
    let strokeColor = 'var(--border-color)';
    if (node.id === selectedNodeId) {
      strokeColor = 'var(--accent-cyan)';
    } else if (node.status === 'alert') {
      strokeColor = 'var(--accent-red)';
    } else if (node.id === 'guest-attacker') {
      strokeColor = 'var(--accent-purple)';
    }
    return { strokeColor };
  };

  // Render Cisco-like SVG shapes dynamically
  const renderCiscoSymbol = (node: NetworkNode, strokeColor: string) => {
    const isAlert = node.status === 'alert';
    const accentColor = isAlert 
      ? 'var(--accent-red)' 
      : node.id === 'guest-attacker' 
        ? 'var(--accent-purple)' 
        : 'var(--accent-cyan)';

    // 1. Router Symbol (Cylindrical Disk with cross arrows)
    if (node.type === 'router') {
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          <ellipse cx="0" cy="-6" rx="20" ry="7" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          <ellipse cx="0" cy="6" rx="20" ry="7" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          <rect x="-20" y="-6" width="40" height="12" className="cisco-icon-bg" style={{ stroke: 'none' }} />
          <line x1="-20" y1="-6" x2="-20" y2="6" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="20" y1="-6" x2="20" y2="6" stroke={strokeColor} strokeWidth="1.5" />
          <ellipse cx="0" cy="-6" rx="20" ry="7" fill="none" stroke={strokeColor} strokeWidth="1.5" />
          
          {/* Inner routing arrows */}
          <path d="M-10,-6 L10,-6 M0,-11 L0,-1" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-12,-6 L-9,-9 M-12,-6 L-9,-3 M12,-6 L9,-9 M12,-6 L9,-3 M0,-11 L-3,-8 M0,-11 L3,-8 M0,-1 L-3,-4 M0,-1 L3,-4" stroke={accentColor} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    }

    // 2. Firewall Symbol (Brick Wall in security block)
    if (node.type === 'firewall') {
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          <rect x="-18" y="-18" width="36" height="36" rx="4" className="cisco-icon-bg" style={{ fill: isAlert ? 'rgba(239,68,68,0.15)' : 'rgba(249,115,22,0.1)', stroke: strokeColor, strokeWidth: 1.5 }} />
          {/* Brick Wall details */}
          <line x1="-18" y1="-6" x2="18" y2="-6" stroke={accentColor} strokeWidth="1" />
          <line x1="-18" y1="6" x2="18" y2="6" stroke={accentColor} strokeWidth="1" />
          <line x1="-9" y1="-18" x2="-9" y2="-6" stroke={accentColor} strokeWidth="1" />
          <line x1="9" y1="-18" x2="9" y2="-6" stroke={accentColor} strokeWidth="1" />
          <line x1="0" y1="-6" x2="0" y2="6" stroke={accentColor} strokeWidth="1" />
          <line x1="-12" y1="6" x2="-12" y2="18" stroke={accentColor} strokeWidth="1" />
          <line x1="12" y1="6" x2="12" y2="18" stroke={accentColor} strokeWidth="1" />
        </g>
      );
    }

    // 3. Switch Symbols
    if (node.type === 'switch') {
      // 3.1 Guest AP (Dome-shaped transceiver with waves)
      if (node.id === 'guest-ap') {
        return (
          <g transform={`translate(${node.x}, ${node.y})`}>
            <ellipse cx="0" cy="8" rx="20" ry="10" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
            <path d="M-12,8 C-12,-4 12,-4 12,8" fill="none" stroke={strokeColor} strokeWidth="1.5" />
            {/* AP status beacon */}
            <circle cx="0" cy="2" r="2.5" fill={accentColor} className={isAlert ? 'pulse' : ''} />
            {/* Radiating RF waves */}
            <path d="M-18,0 C-18,-12 18,-12 18,0" fill="none" stroke={accentColor} strokeWidth="1" strokeDasharray="3,3" />
            <path d="M-24,-4 C-24,-20 24,-20 24,-4" fill="none" stroke={accentColor} strokeWidth="1" strokeDasharray="4,4" />
          </g>
        );
      }
      
      // 3.2 L2/L3 Switches (Flat chassis with port matrices & switching vectors)
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          <rect x="-22" y="-12" width="44" height="24" rx="3" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          {/* Ports slots */}
          <rect x="-17" y="-7" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="-8" y="-7" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="1" y="-7" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="10" y="-7" width="6" height="5" fill="#1f2937" rx="0.5" />
          
          <rect x="-17" y="2" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="-8" y="2" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="1" y="2" width="6" height="5" fill="#1f2937" rx="0.5" />
          <rect x="10" y="2" width="6" height="5" fill="#1f2937" rx="0.5" />
          
          {/* Dynamic activity link dots */}
          <circle cx="-14" cy="-4.5" r="1" fill={isAlert ? 'var(--accent-red)' : 'var(--accent-green)'} />
          <circle cx="4" cy="4.5" r="1" fill={isAlert ? 'var(--accent-red)' : 'var(--accent-green)'} />
          
          {/* Cross switching lines */}
          <path d="M-15,-10 L15,10" stroke={accentColor} strokeWidth="0.8" opacity="0.4" />
          <path d="M-15,10 L15,-10" stroke={accentColor} strokeWidth="0.8" opacity="0.4" />
        </g>
      );
    }

    // 4. Server Symbols (Multiple UCS rack servers with bays & status LEDs)
    if (node.type === 'server' || node.id === 'hr-client-2' || node.id === 'it-client-2') {
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          <rect x="-18" y="-18" width="36" height="36" rx="3" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          {/* Chassis units dividers */}
          <line x1="-18" y1="-6" x2="18" y2="-6" stroke={strokeColor} strokeWidth="1" />
          <line x1="-18" y1="6" x2="18" y2="6" stroke={strokeColor} strokeWidth="1" />
          {/* Drive slots */}
          <rect x="-10" y="-14" width="22" height="4" fill="#030712" rx="0.5" />
          <rect x="-10" y="-2" width="22" height="4" fill="#030712" rx="0.5" />
          <rect x="-10" y="10" width="22" height="4" fill="#030712" rx="0.5" />
          {/* Status LEDs */}
          <circle cx="-14" cy="-12" r="1" fill={isAlert ? 'var(--accent-red)' : 'var(--accent-green)'} />
          <circle cx="-14" cy="0" r="1" fill={isAlert ? 'var(--accent-red)' : 'var(--accent-green)'} />
          <circle cx="-14" cy="12" r="1" fill={isAlert ? 'var(--accent-red)' : 'var(--accent-green)'} />
        </g>
      );
    }

    // 5. Client Symbols (Desktop Monitor console + keyboard)
    if (node.type === 'client') {
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          {/* Monitor frame */}
          <rect x="-20" y="-15" width="40" height="25" rx="2" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          {/* Monitor Screen */}
          <rect x="-17" y="-12" width="34" height="19" fill="#030712" />
          {/* Screen GUI representation (charts/lines) */}
          <line x1="-14" y1="-6" x2="-6" y2="-10" stroke={accentColor} strokeWidth="1" />
          <line x1="-6" y1="-10" x2="4" y2="-4" stroke={accentColor} strokeWidth="1" />
          <line x1="4" y1="-4" x2="14" y2="-8" stroke={accentColor} strokeWidth="1" />
          
          {/* Stand */}
          <path d="M-5,10 L5,10 L8,17 L-8,17 Z" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          {/* Keyboard base */}
          <rect x="-15" y="16" width="30" height="2" fill="#4b5563" rx="0.5" />
        </g>
      );
    }

    // 6. IDS/IPS Sensor (Audit Eye Radar)
    if (node.type === 'ids') {
      return (
        <g transform={`translate(${node.x}, ${node.y})`}>
          <circle cx="0" cy="0" r="18" className="cisco-icon-bg" style={{ stroke: strokeColor }} />
          {/* Radar target grids */}
          <circle cx="0" cy="0" r="12" fill="none" stroke={strokeColor} strokeWidth="0.5" strokeDasharray="2,2" />
          <circle cx="0" cy="0" r="6" fill="none" stroke={strokeColor} strokeWidth="0.5" />
          <line x1="-18" y1="0" x2="18" y2="0" stroke={strokeColor} strokeWidth="0.5" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke={strokeColor} strokeWidth="0.5" />
          {/* Scanning Sweep Vector */}
          <path d="M0,0 L12,-12" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="-12" r="2.5" fill={accentColor} className={isAlert ? 'pulse' : ''} />
        </g>
      );
    }

    return null;
  };

  return (
    <div className="network-canvas-container">
      <svg className="network-svg" viewBox="0 0 850 520" width="100%" height="100%">
        {/* Glow Filters for active state highlight overlays */}
        <defs>
          <filter id="glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-red" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-packet" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* VLAN Boundary Highlights */}
        {/* HR Subnet */}
        <rect x="50" y="325" width="220" height="180" rx="10" fill="rgba(6, 182, 212, 0.015)" stroke="rgba(6, 182, 212, 0.08)" strokeDasharray="3,3" />
        <text x="60" y="342" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-main)" letterSpacing="0.05em">VLAN 10 - HR</text>

        {/* Finance Subnet */}
        <rect x="285" y="325" width="110" height="180" rx="10" fill="rgba(249, 115, 22, 0.015)" stroke="rgba(249, 115, 22, 0.08)" strokeDasharray="3,3" />
        <text x="295" y="342" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-main)" letterSpacing="0.05em">VLAN 20 - FIN</text>

        {/* IT Subnet */}
        <rect x="410" y="325" width="210" height="180" rx="10" fill="rgba(168, 85, 247, 0.015)" stroke="rgba(168, 85, 247, 0.08)" strokeDasharray="3,3" />
        <text x="420" y="342" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-main)" letterSpacing="0.05em">VLAN 30 - IT</text>

        {/* Guest Subnet */}
        <rect x="635" y="325" width="190" height="180" rx="10" fill="rgba(黄, 179, 8, 0.01)" stroke="rgba(234, 179, 8, 0.08)" strokeDasharray="3,3" />
        <text x="645" y="342" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-main)" letterSpacing="0.05em">VLAN 40 - GUEST</text>

        {/* DMZ Zone */}
        <rect x="540" y="95" width="265" height="185" rx="10" fill="rgba(16, 185, 129, 0.015)" stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="3,3" />
        <text x="550" y="112" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-main)" letterSpacing="0.05em">VLAN 50 - DMZ</text>

        {/* Links (Lines) */}
        {links.map((link) => {
          const fromNode = nodes.find(n => n.id === link.from);
          const toNode = nodes.find(n => n.id === link.to);
          if (!fromNode || !toNode) return null;

          const isLinkAttacked = link.isAttacked;
          
          return (
            <line
              key={link.id}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              className={`network-link ${isLinkAttacked ? 'attack-traffic' : link.active ? 'active-traffic' : 'disabled'}`}
              strokeWidth={isLinkAttacked ? 2.5 : 1.5}
              style={{
                stroke: isLinkAttacked 
                  ? 'var(--accent-red)' 
                  : link.type === 'wifi' 
                    ? 'rgba(234, 179, 8, 0.35)' 
                    : 'var(--bg-tertiary)',
                strokeDasharray: link.type === 'wifi' ? '3, 4' : undefined
              }}
            />
          );
        })}

        {/* Animated Packets */}
        {activeAnimations.map((anim) => (
          <circle
            key={anim.id}
            r="4.5"
            fill={anim.color}
            filter="url(#glow-packet)"
          >
            <animateMotion
              path={anim.pathString}
              dur={`${anim.duration}s`}
              repeatCount="1"
              fill="freeze"
              calcMode="linear"
            />
          </circle>
        ))}

        {/* Nodes (Groups) */}
        {nodes.map((node) => {
          const isSelected = node.id === selectedNodeId;
          const isAlert = node.status === 'alert';
          const { strokeColor } = getNodeStyles(node);
          
          return (
            <g
              key={node.id}
              className={`node-group ${isSelected ? 'selected' : ''} ${isAlert ? 'state-alert' : ''}`}
              onClick={() => onSelectNode(node)}
            >
              {/* Bounding Dotted Selection Ring */}
              {(isSelected || isAlert) && (
                <rect
                  x={node.x - 26}
                  y={node.y - 26}
                  width="52"
                  height="52"
                  rx="6"
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.2"
                  strokeDasharray="3,2"
                  filter={isAlert ? 'url(#glow-red)' : 'url(#glow-cyan)'}
                />
              )}

              {/* Render Cisco symbol */}
              {renderCiscoSymbol(node, strokeColor)}

              {/* Labels */}
              <text
                x={node.x}
                y={node.y + 36}
                className="node-label"
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y={node.y + 46}
                className="node-sublabel"
              >
                {node.ip}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
