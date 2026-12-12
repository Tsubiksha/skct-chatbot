import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReactFlow, {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Network,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import {
  adminLogout,
  getFullGraph,
  getGraphStats,
  getSystemStatus,
  isAdminAuthenticated,
} from "../lib/api";
import BrandLogo from "../components/common/BrandLogo";
import { EmptyState, ErrorState, LoadingSkeleton } from "../components/common/StateViews";

const CATEGORY_CONFIG = [
  {
    id: "all",
    label: "All Entities",
    icon: Network,
    color: "#133293",
  },
  {
    id: "department",
    label: "Departments",
    icon: Building2,
    color: "#133293",
    match: ["department", "dept", "college", "centre", "cell", "research"],
  },
  {
    id: "faculty",
    label: "Faculty",
    icon: Users,
    color: "#17214D",
    match: ["faculty", "person", "principal", "hod", "professor", "staff"],
  },
  {
    id: "course",
    label: "Courses",
    icon: GraduationCap,
    color: "#0440B7",
    match: ["course", "program", "programme", "degree", "subject", "regulation", "rule", "academiccalendar"],
  },
  {
    id: "company",
    label: "Companies",
    icon: BriefcaseBusiness,
    color: "#EA3323",
    match: ["company", "recruiter", "organization", "industry", "placement", "training"],
  },
  {
    id: "event",
    label: "Events",
    icon: Calendar,
    color: "#0F766E",
    match: ["event", "workshop", "seminar", "symposium", "activity"],
  },
  {
    id: "page",
    label: "Pages & Facts",
    icon: FileText,
    color: "#475569",
    match: ["page", "contact", "email", "phone", "address", "code"],
  },
];

// Explicitly labeled demonstration sample ONLY shown when admin clicks "Preview Demonstration Graph"
const DEMO_GRAPH = {
  entities: [
    { id: "demo-skct", name: "SKCT Institution (Demo)", entity_type: "College" },
    { id: "demo-cse", name: "CSE Department (Demo)", entity_type: "Department" },
    { id: "demo-aids", name: "AI & DS Department (Demo)", entity_type: "Department" },
    { id: "demo-ece", name: "ECE Department (Demo)", entity_type: "Department" },
    { id: "demo-be-cse", name: "B.E. CSE (Demo)", entity_type: "Course" },
    { id: "demo-btech-aids", name: "B.Tech AI & DS (Demo)", entity_type: "Course" },
    { id: "demo-faculty", name: "Faculty Coordinator (Demo)", entity_type: "Faculty" },
    { id: "demo-recruiter", name: "Campus Recruiter (Demo)", entity_type: "Recruiter" },
    { id: "demo-event", name: "Technical Symposium (Demo)", entity_type: "Event" },
  ],
  relationships: [
    { id: "de-1", source_entity_id: "demo-skct", target_entity_id: "demo-cse", relation_type: "HAS_DEPARTMENT" },
    { id: "de-2", source_entity_id: "demo-skct", target_entity_id: "demo-aids", relation_type: "HAS_DEPARTMENT" },
    { id: "de-3", source_entity_id: "demo-skct", target_entity_id: "demo-ece", relation_type: "HAS_DEPARTMENT" },
    { id: "de-4", source_entity_id: "demo-cse", target_entity_id: "demo-be-cse", relation_type: "OFFERS_COURSE" },
    { id: "de-5", source_entity_id: "demo-aids", target_entity_id: "demo-btech-aids", relation_type: "OFFERS_COURSE" },
    { id: "de-6", source_entity_id: "demo-cse", target_entity_id: "demo-faculty", relation_type: "HAS_FACULTY" },
    { id: "de-7", source_entity_id: "demo-skct", target_entity_id: "demo-recruiter", relation_type: "PLACES_AT" },
    { id: "de-8", source_entity_id: "demo-aids", target_entity_id: "demo-event", relation_type: "HOSTS_EVENT" },
  ],
};

function classifyEntity(entityType = "") {
  const lower = String(entityType).toLowerCase();
  for (const cat of CATEGORY_CONFIG) {
    if (cat.match && cat.match.some((kw) => lower.includes(kw))) {
      return cat;
    }
  }
  return {
    id: "page",
    label: entityType || "Entity",
    color: "#475569",
  };
}

function KnowledgeNode({ data, selected }) {
  return (
    <div
      className={`min-w-[160px] max-w-[230px] rounded-xl border bg-white px-3.5 py-2.5 text-left shadow-sm transition ${
        selected ? "ring-2 ring-skct-primary shadow-elevated" : "hover:shadow-md"
      }`}
      style={{ borderColor: selected ? "#133293" : "#e2e8f0" }}
    >
      <Handle type="target" position={Position.Top} className="!h-2 !w-2 !bg-slate-400" />
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: data.color }}
        />
        <span className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {data.entityType}
        </span>
      </div>
      <div className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-skct-navy">
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} className="!h-2 !w-2 !bg-slate-400" />
    </div>
  );
}

const MAX_VISIBLE_NODES = 60;

function layoutGraph(entities, relationships, activeCategory, searchQuery) {
  const q = searchQuery.trim().toLowerCase();

  const filteredEntities = entities.filter((ent) => {
    const cat = classifyEntity(ent.entity_type);
    const matchesCategory = activeCategory === "all" || cat.id === activeCategory;
    const matchesQuery =
      !q ||
      (ent.name || "").toLowerCase().includes(q) ||
      (ent.entity_type || "").toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const cappedEntities = filteredEntities.slice(0, MAX_VISIBLE_NODES);
  const visibleIds = new Set(cappedEntities.map((e) => String(e.id)));

  const cols = Math.max(3, Math.ceil(Math.sqrt(cappedEntities.length)));
  const nodes = cappedEntities.map((ent, idx) => {
    const cat = classifyEntity(ent.entity_type);
    let parsedMeta = null;
    if (ent.metadata_json) {
      try {
        parsedMeta = JSON.parse(ent.metadata_json);
      } catch {
        parsedMeta = null;
      }
    }
    return {
      id: String(ent.id),
      type: "knowledge",
      position: {
        x: 60 + (idx % cols) * 250,
        y: 60 + Math.floor(idx / cols) * 145,
      },
      data: {
        label: ent.name,
        entityType: ent.entity_type || "Entity",
        sourceType: ent.source_type || "",
        metadata: parsedMeta,
        color: cat.color,
      },
    };
  });

  const edges = relationships
    .filter(
      (rel) =>
        visibleIds.has(String(rel.source_entity_id)) &&
        visibleIds.has(String(rel.target_entity_id))
    )
    .slice(0, 120)
    .map((rel, idx) => ({
      id: `edge-${rel.id || idx}`,
      source: String(rel.source_entity_id),
      target: String(rel.target_entity_id),
      label: rel.relation_type || "related",
      animated: false,
      style: { stroke: "#94a3b8", strokeWidth: 1.5 },
      labelStyle: { fontSize: 10, fontWeight: 600, fill: "#17214D" },
      labelBgStyle: { fill: "#ffffff", fillOpacity: 0.9 },
    }));

  return { nodes, edges, totalMatching: filteredEntities.length };
}

function GraphCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  nodeTypes,
  isFullscreen,
  onToggleFullscreen,
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (nodes.length > 0) {
      const t = setTimeout(() => fitView({ padding: 0.18, duration: 250 }), 60);
      return () => clearTimeout(t);
    }
  }, [nodes, fitView]);

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.8}
      >
        <Background color="#e2e8f0" gap={20} size={1} />
        <Controls className="!border-slate-200 !bg-white !shadow-sm" />
        <MiniMap
          nodeColor={(node) => node.data?.color || "#133293"}
          maskColor="rgba(245, 247, 251, 0.78)"
        />
      </ReactFlow>

      <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => fitView({ padding: 0.18, duration: 250 })}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-skct-navy shadow-sm hover:bg-slate-50"
        >
          Fit View
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-skct-navy shadow-sm hover:bg-slate-50"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
    </div>
  );
}

export default function GraphVisualizer() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rawGraph, setRawGraph] = useState({
    entities: [],
    relationships: [],
    total_entities: 0,
    total_relationships: 0,
  });
  const [stats, setStats] = useState(null);
  const [sysStatus, setSysStatus] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const nodeTypes = useMemo(() => ({ knowledge: KnowledgeNode }), []);

  const loadGraphData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [graphRes, statsRes, statusRes] = await Promise.all([
        getFullGraph(150, 250),
        getGraphStats(),
        getSystemStatus(),
      ]);
      setRawGraph(graphRes || { entities: [], relationships: [] });
      setStats(statsRes || null);
      setSysStatus(statusRes || null);
      if ((graphRes?.entities || []).length > 0) {
        setIsDemoMode(false);
      }
    } catch (err) {
      setError(err.message || "Unable to reach the backend GraphRAG service.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate("/admin/login", { replace: true });
      return;
    }
    loadGraphData();
  }, [loadGraphData, navigate]);

  const activeSource = isDemoMode ? DEMO_GRAPH : rawGraph;

  const { totalMatching } = useMemo(() => {
    const layout = layoutGraph(
      activeSource.entities || [],
      activeSource.relationships || [],
      activeCategory,
      searchQuery
    );
    setNodes(layout.nodes);
    setEdges(layout.edges);
    return { totalMatching: layout.totalMatching };
  }, [activeSource, activeCategory, searchQuery, setNodes, setEdges]);

  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const selectedConnections = useMemo(() => {
    if (!selectedNode) return [];
    return edges
      .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
      .map((e) => {
        const isOutgoing = e.source === selectedNode.id;
        const otherId = isOutgoing ? e.target : e.source;
        const other = nodes.find((n) => n.id === otherId);
        return {
          direction: isOutgoing ? "outgoing" : "incoming",
          relation: e.label,
          otherLabel: other?.data?.label || otherId,
        };
      });
  }, [edges, nodes, selectedNode]);

  const hasBackendEntities = (rawGraph.entities || []).length > 0;
  const ingestionPending = Boolean(sysStatus?.ingestion_pending);

  return (
    <div className="min-h-screen bg-skct-surface text-slate-900">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-skct-navy"
              aria-label="Back to Admin Dashboard"
            >
              <ArrowLeft size={17} />
            </Link>
            <BrandLogo to="/" variant="light" compact subtitle="Admin · Knowledge Graph" />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadGraphData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-skct-navy transition hover:bg-slate-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/admin/dashboard"
              className="rounded-lg bg-skct-primary px-3.5 py-2 text-xs font-bold text-white transition hover:bg-skct-royal"
            >
              System Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                adminLogout();
                navigate("/admin/login");
              }}
              aria-label="Sign out admin"
              title="Sign out"
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-skct-crimson"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {/* Top Metrics & Filter Bar */}
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-xl font-bold text-skct-navy sm:text-2xl">
                SKCT Campus Knowledge Graph
              </h1>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Administrator &amp; academic demonstration view of extracted entities and
                relationships in SQLite.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-slate-200 bg-skct-surface px-3 py-1.5 font-semibold text-skct-navy">
                {stats?.entities ?? rawGraph.total_entities ?? 0} Entities
              </span>
              <span className="rounded-lg border border-slate-200 bg-skct-surface px-3 py-1.5 font-semibold text-skct-navy">
                {stats?.relationships ?? rawGraph.total_relationships ?? 0} Relationships
              </span>
              <span className="rounded-lg border border-slate-200 bg-skct-surface px-3 py-1.5 font-semibold text-skct-navy">
                {stats?.scraped_pages ?? 0} Indexed Pages
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_CONFIG.map((cat) => {
                const Icon = cat.icon;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setSelectedNode(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-skct-primary bg-skct-primary text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={13} />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter entities by name..."
                aria-label="Filter graph entities"
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
              />
            </div>
          </div>
        </section>

        {error && (
          <ErrorState
            title="Backend Graph Service Unavailable"
            message={error}
            onRetry={loadGraphData}
          />
        )}

        {ingestionPending && (
          <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-skct-navy">
            <Loader2 size={15} className="animate-spin text-skct-primary" />
            <span>
              Website scraping / graph extraction is currently in progress. Click Refresh
              once the job completes.
            </span>
          </div>
        )}

        {isDemoMode && (
          <div
            role="status"
            className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="shrink-0 text-amber-700" />
              <span>
                <strong>Demonstration Preview Mode:</strong> Displaying sample structural
                nodes for layout demonstration only — not live scraped college data.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsDemoMode(false)}
              className="self-start rounded-lg border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100 sm:self-auto"
            >
              Exit Demo Mode
            </button>
          </div>
        )}

        {/* Graph Canvas + Inspector */}
        <section
          ref={containerRef}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
        >
          {loading ? (
            <div className="p-8">
              <LoadingSkeleton lines={6} />
            </div>
          ) : error && !isDemoMode ? (
            <div className="p-8">
              <EmptyState
                icon={BookOpen}
                title="Unable to reach backend database"
                description="Start the FastAPI backend on port 8000 and click Refresh to inspect the knowledge graph."
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={loadGraphData}
                      className="rounded-lg bg-skct-primary px-4 py-2 text-xs font-bold text-white"
                    >
                      Retry Connection
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsDemoMode(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-skct-navy hover:bg-slate-50"
                    >
                      <Eye size={14} />
                      Preview Demonstration Graph
                    </button>
                  </div>
                }
              />
            </div>
          ) : !hasBackendEntities && !isDemoMode ? (
            <div className="p-8">
              <EmptyState
                icon={BookOpen}
                title="Knowledge graph database is currently empty"
                description={`SQLite database (${sysStatus?.db_path || "data/graph_rag.db"}) has 0 scraped pages and 0 extracted entities. Run "Scrape skct.edu.in" and "Build Knowledge Graph" in the Admin Dashboard to populate live SKCT entities.`}
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    <Link
                      to="/admin/dashboard"
                      className="rounded-lg bg-skct-primary px-4 py-2 text-xs font-bold text-white hover:bg-skct-royal"
                    >
                      Open Admin Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => setIsDemoMode(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-skct-navy hover:bg-slate-50"
                    >
                      <Eye size={14} />
                      Preview Demonstration Graph
                    </button>
                  </div>
                }
              />
            </div>
          ) : nodes.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Search}
                title="No matching entities"
                description="Try clearing your search filter or switching back to All Entities."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("all");
                      setSearchQuery("");
                    }}
                    className="rounded-lg bg-skct-primary px-4 py-2 text-xs font-bold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid min-h-[540px] lg:grid-cols-[minmax(0,1fr)_310px]">
              <div className="h-[460px] border-b border-slate-200 lg:h-[600px] lg:border-b-0 lg:border-r">
                <ReactFlowProvider>
                  <GraphCanvas
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onNodeClick={onNodeClick}
                    nodeTypes={nodeTypes}
                    isFullscreen={isFullscreen}
                    onToggleFullscreen={toggleFullscreen}
                  />
                </ReactFlowProvider>
              </div>

              {/* Inspector & Legend Sidebar */}
              <aside className="flex flex-col gap-5 p-5">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Visible Scope
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Showing <strong>{nodes.length}</strong> of{" "}
                    <strong>{totalMatching}</strong> matching entities (capped at{" "}
                    {MAX_VISIBLE_NODES} for smooth rendering).
                  </p>
                </div>

                <div>
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Entity Legend
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {CATEGORY_CONFIG.filter((c) => c.id !== "all").map((cat) => (
                      <div key={cat.id} className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-slate-700">{cat.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Selected Entity
                  </div>
                  {selectedNode ? (
                    <div className="rounded-xl border border-slate-200 bg-skct-surface/70 p-4">
                      <span className="inline-block rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-skct-primary ring-1 ring-slate-200">
                        {selectedNode.data.entityType}
                      </span>
                      <h3 className="mt-2 break-words text-sm font-bold text-skct-navy">
                        {selectedNode.data.label}
                      </h3>
                      {selectedNode.data.sourceType && (
                        <div className="mt-1 text-[11px] text-slate-500">
                          Source: {selectedNode.data.sourceType}
                        </div>
                      )}
                      {selectedNode.data.metadata?.url && (
                        <a
                          href={selectedNode.data.metadata.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 block truncate text-[11px] font-semibold text-skct-primary underline"
                        >
                          {selectedNode.data.metadata.url}
                        </a>
                      )}

                      <div className="mt-4">
                        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Relationships ({selectedConnections.length})
                        </div>
                        {selectedConnections.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No visible relationships in the current filter.
                          </p>
                        ) : (
                          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                            {selectedConnections.map((conn, i) => (
                              <div
                                key={`${conn.relation}-${conn.otherLabel}-${i}`}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                              >
                                <span className="font-semibold text-skct-primary">
                                  {conn.relation}
                                </span>{" "}
                                <span className="text-slate-400">
                                  {conn.direction === "outgoing" ? "→" : "←"}
                                </span>{" "}
                                <span className="font-medium text-skct-navy">
                                  {conn.otherLabel}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-skct-surface/40 p-4 text-xs leading-relaxed text-slate-500">
                      Click any entity node in the graph canvas to inspect its type,
                      source metadata, and connected relationships.
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
