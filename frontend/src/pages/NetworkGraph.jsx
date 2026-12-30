import React, { useState, useEffect, useMemo } from 'react';
import {
  Network,
  Globe,
  Smartphone,
  User,
  RefreshCw,
  ShieldAlert,
  Eye
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { api } from '../services/api';

export default function NetworkGraph({ onSelectTransaction }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('HIGH_CRITICAL');
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  useEffect(() => {
    loadNetwork();
  }, [riskFilter]);

  const loadNetwork = async () => {
    try {
      setLoading(true);
      const res = await api.getEntityNetwork({ risk_level: riskFilter, limit: 36 });
      setData(res);
      if (res.nodes?.length > 0) {
        const firstHub = res.nodes.find((n) => n.type === 'IP') || res.nodes[0];
        setSelectedNodeId(firstHub.id);
      }
    } catch (err) {
      console.error('Failed to load entity network:', err);
    } finally {
      setLoading(false);
    }
  };

  // Compute deterministic 3-column / layered coordinates for SVG graph
  const layout = useMemo(() => {
    if (!data?.nodes) return { positionedNodes: [], nodeMap: new Map() };

    const customers = data.nodes.filter((n) => n.type === 'CUSTOMER').slice(0, 14);
    const ips = data.nodes.filter((n) => n.type === 'IP').slice(0, 10);
    const devices = data.nodes.filter((n) => n.type === 'DEVICE').slice(0, 8);

    const width = 760;
    const height = 460;

    const placeColumn = (items, x) => {
      const gap = height / (items.length + 1);
      return items.map((item, idx) => ({
        ...item,
        x,
        y: Math.round(gap * (idx + 1))
      }));
    };

    const positioned = [
      ...placeColumn(customers, 130),
      ...placeColumn(ips, 380),
      ...placeColumn(devices, 630)
    ];

    const map = new Map(positioned.map((n) => [n.id, n]));
    return { positionedNodes: positioned, nodeMap: map, width, height };
  }, [data]);

  const selectedNode = layout.nodeMap.get(selectedNodeId) || null;

  const connectedEdges = useMemo(() => {
    if (!data?.edges || !selectedNodeId) return [];
    return data.edges.filter(
      (e) => e.source === selectedNodeId || e.target === selectedNodeId
    );
  }, [data, selectedNodeId]);

  const connectedTxnIds = new Set(connectedEdges.map((e) => e.txn_id));
  const connectedTxns = (data?.transactions || []).filter((t) => connectedTxnIds.has(t.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-gray-950 border border-indigo-500/25 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Network className="w-4 h-4" />
            Fraud Syndicate &amp; Link Forensics
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Entity Link &amp; Anomaly Cluster Graph
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-2xl">
            Visualizes hidden connections across flagged Customer IDs, shared Proxy/IP addresses, and compromised Device Fingerprints. Click any node to isolate linked transactions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['HIGH_CRITICAL', 'CRITICAL', 'ALL'].map((f) => (
            <button
              key={f}
              onClick={() => setRiskFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                riskFilter === f
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {f === 'HIGH_CRITICAL' ? 'High + Critical' : f}
            </button>
          ))}
          <button
            onClick={loadNetwork}
            className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white cursor-pointer"
            title="Refresh graph"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Graph + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Graph Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-gray-950 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-xs">
            <div className="flex items-center gap-4 text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Customers
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> IP Addresses
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Devices
              </span>
            </div>
            <span className="font-mono text-gray-400">
              {layout.positionedNodes.length} active entities
            </span>
          </div>

          {loading ? (
            <div className="h-[440px] flex items-center justify-center text-xs text-gray-400">
              Mapping entity link relationships...
            </div>
          ) : (
            <div className="w-full overflow-x-auto bg-gray-900/40 border border-gray-800/80 rounded-xl">
              <svg viewBox="0 0 760 460" className="w-full min-w-[620px] h-[440px]">
                {/* Column Labels */}
                <text x="130" y="22" textAnchor="middle" fill="#9CA3AF" fontSize="11" fontWeight="600">
                  CUSTOMERS
                </text>
                <text x="380" y="22" textAnchor="middle" fill="#9CA3AF" fontSize="11" fontWeight="600">
                  ORIGIN IP NODES
                </text>
                <text x="630" y="22" textAnchor="middle" fill="#9CA3AF" fontSize="11" fontWeight="600">
                  DEVICE SIGNATURES
                </text>

                {/* Edges */}
                {(data?.edges || []).map((e, idx) => {
                  const src = layout.nodeMap.get(e.source);
                  const tgt = layout.nodeMap.get(e.target);
                  if (!src || !tgt) return null;
                  const isHighlighted =
                    !selectedNodeId ||
                    e.source === selectedNodeId ||
                    e.target === selectedNodeId;

                  return (
                    <line
                      key={idx}
                      x1={src.x}
                      y1={src.y}
                      x2={tgt.x}
                      y2={tgt.y}
                      stroke={e.risk_level === 'CRITICAL' ? '#EF4444' : '#6366F1'}
                      strokeWidth={isHighlighted ? 2 : 1}
                      strokeOpacity={isHighlighted ? 0.65 : 0.12}
                    />
                  );
                })}

                {/* Nodes */}
                {layout.positionedNodes.map((node) => {
                  const isSelected = node.id === selectedNodeId;
                  const fill =
                    node.type === 'CUSTOMER'
                      ? '#3B82F6'
                      : node.type === 'IP'
                        ? '#EF4444'
                        : '#F59E0B';

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={18}
                          fill={fill}
                          fillOpacity={0.22}
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? 10 : 7}
                        fill={fill}
                        stroke="#030712"
                        strokeWidth={2}
                      />
                      <text
                        x={node.type === 'DEVICE' ? node.x - 14 : node.x + 13}
                        y={node.y + 4}
                        textAnchor={node.type === 'DEVICE' ? 'end' : 'start'}
                        fill={isSelected ? '#FFFFFF' : '#D1D5DB'}
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight={isSelected ? '700' : '400'}
                      >
                        {node.label.length > 22 ? `${node.label.slice(0, 20)}..` : node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Entity Inspector Panel (4 cols) */}
        <div className="lg:col-span-4 bg-gray-950 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Selected Entity Dossier
            </h3>

            {!selectedNode ? (
              <p className="text-xs text-gray-400">Select a node in the graph to inspect linked fraud activity.</p>
            ) : (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-gray-900/70 border border-gray-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      {selectedNode.type} ENTITY
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">
                      {connectedTxns.length} linked txns
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white font-mono break-all">
                    {selectedNode.label}
                  </div>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {connectedTxns.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => onSelectTransaction && onSelectTransaction(t)}
                      className="p-3 rounded-xl bg-gray-900/50 hover:bg-gray-900 border border-gray-800 cursor-pointer transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-blue-400">{t.id}</span>
                        <RiskBadge level={t.risk_level} score={t.risk_score} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-300">
                        <span className="font-mono">{t.customer_id}</span>
                        <span className="font-bold text-white">₹{Number(t.amount).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 flex items-center justify-between">
                        <span className="truncate max-w-[160px]">{t.device_type}</span>
                        <span className="inline-flex items-center gap-1 text-blue-400">
                          <Eye className="w-3 h-3" /> Inspect
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Hotspot Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-rose-400" />
            Top Flagged IP Clusters
          </h3>
          <div className="space-y-2">
            {(data?.ip_hotspots || []).map((ip, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedNodeId(`IP:${ip.ip_address}`)}
                className="p-3 rounded-xl bg-gray-900/60 hover:bg-gray-900 border border-gray-800 flex items-center justify-between text-xs cursor-pointer transition"
              >
                <div>
                  <div className="font-mono font-semibold text-white">{ip.ip_address}</div>
                  <div className="text-[11px] text-gray-400">
                    {ip.unique_customers} unique customer(s) &bull; {ip.txn_count} flagged txns
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-rose-400">₹{Number(ip.total_exposure).toLocaleString('en-IN')}</div>
                  <div className="text-[10px] font-mono text-gray-400">Max Risk: {ip.max_risk}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <Smartphone className="w-4 h-4 text-amber-400" />
            Compromised Device Signatures
          </h3>
          <div className="space-y-2">
            {(data?.device_hotspots || []).map((dev, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedNodeId(`DEV:${dev.device_type}`)}
                className="p-3 rounded-xl bg-gray-900/60 hover:bg-gray-900 border border-gray-800 flex items-center justify-between text-xs cursor-pointer transition"
              >
                <div>
                  <div className="font-semibold text-white">{dev.device_type}</div>
                  <div className="text-[11px] text-gray-400">
                    {dev.unique_customers} customer(s) &bull; {dev.txn_count} flagged txns
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-400">₹{Number(dev.total_exposure).toLocaleString('en-IN')}</div>
                  <div className="text-[10px] font-mono text-gray-400">Avg Risk: {dev.avg_risk}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
