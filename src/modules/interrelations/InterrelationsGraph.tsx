import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { T } from '../../data/discData';
import {
  InterrelationCategory,
  InterrelationPair,
} from './types';
import {
  classificarInterrelacao,
  getPairKey,
  INTERRELATION_CATEGORIES,
  computeSquadStatus,
  SquadStatusResult,
  FunctionalDomain,
  FUNCTIONAL_DOMAINS,
  classifyDepartmentDomain,
} from './interrelationsLogic';
import { CollaboratorExtraTests } from './multiTestEnricher';
import { memoryStore } from '../database/memoryCloudStore';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sparkles,
  Info,
  Users,
  Unlink,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  ShieldCheck,
  Flame,
  Layers,
  Crown,
  Plus,
  Trash2,
  Star,
  Compass,
  Copy,
  Check,
} from 'lucide-react';

export interface SquadData {
  id: string;
  name: string;
  color: string;
  badge: string;
  memberIds: string[];
  leaderId: string | null;
  targetArea?: FunctionalDomain | null;
  objective?: string;
  deadline?: string;
}

const DEFAULT_SQUADS: SquadData[] = [
  { id: 'squad-1', name: 'Time 1', color: '#6366F1', badge: 'T1', memberIds: [], leaderId: null, targetArea: null },
  { id: 'squad-2', name: 'Time 2', color: '#10B981', badge: 'T2', memberIds: [], leaderId: null, targetArea: null },
];

function buildSquadStorageKey(rawKey?: string): string {
  const safe = String(rawKey || 'global')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .slice(0, 64);
  return `comet_squads_v1:${safe || 'global'}`;
}

function loadSavedSquads(storageKey: string): { squads: SquadData[]; activeSquadId: string } {
  try {
    const raw = memoryStore.getItem(storageKey);
    if (!raw) return { squads: DEFAULT_SQUADS, activeSquadId: DEFAULT_SQUADS[0].id };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.squads) && parsed.squads.length > 0) {
      const sanitized: SquadData[] = parsed.squads
        .filter((s: any) => s && typeof s.id === 'string' && typeof s.name === 'string')
        .map((s: any, idx: number) => ({
          id: s.id,
          name: s.name,
          color: typeof s.color === 'string' ? s.color : SQUAD_PALETTE[idx % SQUAD_PALETTE.length].color,
          badge: typeof s.badge === 'string' ? s.badge : `T${idx + 1}`,
          memberIds: Array.isArray(s.memberIds) ? s.memberIds.filter((id: any) => typeof id === 'string') : [],
          leaderId: typeof s.leaderId === 'string' ? s.leaderId : null,
          targetArea: s.targetArea || null,
          objective: typeof s.objective === 'string' ? s.objective : '',
          deadline: typeof s.deadline === 'string' ? s.deadline : '',
        }));
      if (sanitized.length > 0) {
        const nextActive = sanitized.some((s) => s.id === parsed.activeSquadId)
          ? parsed.activeSquadId
          : sanitized[0].id;
        return { squads: sanitized, activeSquadId: nextActive };
      }
    }
  } catch {
    // ignore malformed cache
  }
  return { squads: DEFAULT_SQUADS, activeSquadId: DEFAULT_SQUADS[0].id };
}

const SQUAD_PALETTE = [
  { color: '#6366F1', badge: 'T1' },
  { color: '#10B981', badge: 'T2' },
  { color: '#F59E0B', badge: 'T3' },
  { color: '#EC4899', badge: 'T4' },
  { color: '#06B6D4', badge: 'T5' },
  { color: '#8B5CF6', badge: 'T6' },
  { color: '#F97316', badge: 'T7' },
  { color: '#14B8A6', badge: 'T8' },
  { color: '#E11D48', badge: 'T9' },
  { color: '#3B82F6', badge: 'T10' },
];

interface NodePosition {
  id: string;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
}

interface InterrelationsGraphProps {
  members: CompletedTestRecord[];
  selectedMemberId: string | null;
  selectedPair: InterrelationPair | null;
  styleFilter: string; // 'all' | 'D' | 'I' | 'S' | 'C'
  categoryFilter: string; // 'all' | InterrelationCategory
  connectionViewMode: 'all' | 'selected_only';
  bundleMap?: Map<string, CollaboratorExtraTests>;
  focusLeaderId?: string | null;
  squadStorageKey?: string;
  onSelectMember: (member: CompletedTestRecord | null) => void;
  onSelectPair: (pair: InterrelationPair | null) => void;
}

export const InterrelationsGraph: React.FC<InterrelationsGraphProps> = ({
  members,
  selectedMemberId,
  selectedPair,
  styleFilter,
  categoryFilter,
  connectionViewMode,
  bundleMap,
  focusLeaderId = null,
  squadStorageKey,
  onSelectMember,
  onSelectPair,
}) => {
  const resolvedSquadKey = useMemo(() => buildSquadStorageKey(squadStorageKey), [squadStorageKey]);
  const initialSquadState = useMemo(() => loadSavedSquads(resolvedSquadKey), [resolvedSquadKey]);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [nodePositions, setNodePositions] = useState<Record<string, NodePosition>>({});
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Distinção entre clique e arrasto no nó
  const hasMovedRef = useRef<boolean>(false);
  const dragStartClientPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Modo Livre: "Deixar todos soltos, sem linhas para montar times"
  const [isFreeMode, setIsFreeMode] = useState<boolean>(false);

  // Lista dinâmica de times (persistida automaticamente no memoryStore/nuvem por empresa)
  const [squads, setSquads] = useState<SquadData[]>(() => initialSquadState.squads);
  const [activeSquadId, setActiveSquadId] = useState<string>(() => initialSquadState.activeSquadId);
  const [squadsSavedAt, setSquadsSavedAt] = useState<string | null>(null);
  const didMountSquadKeyRef = useRef<string>(resolvedSquadKey);
  const skipNextSaveRef = useRef<boolean>(true);
  const [isSquadCardMinimized, setIsSquadCardMinimized] = useState<boolean>(false);
  const [isAreaDropdownOpen, setIsAreaDropdownOpen] = useState(false);
  const areaDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (didMountSquadKeyRef.current !== resolvedSquadKey) {
      didMountSquadKeyRef.current = resolvedSquadKey;
      const loaded = loadSavedSquads(resolvedSquadKey);
      skipNextSaveRef.current = true;
      setSquads(loaded.squads);
      setActiveSquadId(loaded.activeSquadId);
    }
  }, [resolvedSquadKey]);

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    try {
      memoryStore.setItem(
        resolvedSquadKey,
        JSON.stringify({ squads, activeSquadId, updatedAt: new Date().toISOString() })
      );
      setSquadsSavedAt(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    } catch {
      // ignore storage failure
    }
  }, [squads, activeSquadId, resolvedSquadKey]);

  useEffect(() => {
    const handleExternalSquadsUpdate = () => {
      const loaded = loadSavedSquads(resolvedSquadKey);
      skipNextSaveRef.current = true;
      setSquads(loaded.squads);
      setActiveSquadId(loaded.activeSquadId);
      setSquadsSavedAt(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    };
    window.addEventListener('comet-squads-updated', handleExternalSquadsUpdate);
    return () => window.removeEventListener('comet-squads-updated', handleExternalSquadsUpdate);
  }, [resolvedSquadKey]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (areaDropdownRef.current && !areaDropdownRef.current.contains(e.target as Node)) {
        setIsAreaDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Zoom e Pan
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Hover state para linha de conexão (tooltip)
  const [hoveredPair, setHoveredPair] = useState<{
    pair: InterrelationPair;
    screenX: number;
    screenY: number;
  } | null>(null);

  // Modo tela inteira para facilitar a montagem e organização dos times
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // Monitora dimensões do contêiner com ResizeObserver
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        if (clientWidth > 0 && clientHeight > 0) {
          setDimensions({
            width: clientWidth,
            height: clientHeight,
          });
        }
      }
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      ro = new ResizeObserver(() => {
        updateSize();
      });
      ro.observe(containerRef.current);
    }

    window.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      if (ro) ro.disconnect();
    };
  }, []);

  // Inicializa posições dos nós em distribuição circular/elíptica balanceada
  const initializePositions = () => {
    const count = members.length;
    if (count === 0) return;

    const cx = dimensions.width / 2;
    const cy = dimensions.height / 2;
    // Otimizado para tela total: distribui os nós aproveitando a largura e altura totais com margem segura
    const radiusX = Math.max(260, Math.min(cx - 100, cx * 0.74));
    const radiusY = Math.max(200, Math.min(cy - 90, cy * 0.72));

    const newPos: Record<string, NodePosition> = {};

    members.forEach((member, i) => {
      // Disposição circular uniforme evitando sobreposição
      const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
      newPos[member.id] = {
        id: member.id,
        x: cx + radiusX * Math.cos(angle),
        y: cy + radiusY * Math.sin(angle),
      };
    });

    setNodePositions(newPos);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (members.length > 0) {
      initializePositions();
    }
  }, [members.length, dimensions.width, dimensions.height]);

  // Lista de todos os pares possíveis com sua respectiva classificação
  const allPairs: InterrelationPair[] = useMemo(() => {
    const list: InterrelationPair[] = [];
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const mA = members[i];
        const mB = members[j];
        const cls = classificarInterrelacao(mA, mB);
        list.push({
          pairId: getPairKey(mA.id, mB.id),
          memberA: mA,
          memberB: mB,
          category: cls.category,
          categoryReason: cls.reason,
          synergyScore: cls.synergyScore,
          tensionScore: cls.tensionScore,
        });
      }
    }
    return list;
  }, [members]);

  // Filtra as conexões visíveis com base nos filtros ativos
  const visiblePairs = useMemo(() => {
    return allPairs.filter((pair) => {
      // Filtro por estilo DISC dos participantes
      if (styleFilter !== 'all') {
        const matchesA = pair.memberA.primaryStyle === styleFilter;
        const matchesB = pair.memberB.primaryStyle === styleFilter;
        if (!matchesA && !matchesB) return false;
      }

      // Filtro por classificação da conexão (suporta canonical e aliases)
      if (categoryFilter !== 'all') {
        const matchesCategory =
          pair.category === categoryFilter ||
          (categoryFilter === 'convergente' && pair.category === 'similaridade') ||
          (categoryFilter === 'similaridade' && pair.category === 'convergente') ||
          (categoryFilter === 'cooperativa' && pair.category === 'complementaridade') ||
          (categoryFilter === 'complementaridade' && pair.category === 'cooperativa') ||
          (categoryFilter === 'contrastante' && pair.category === 'contraste') ||
          (categoryFilter === 'contraste' && pair.category === 'contrastante') ||
          (categoryFilter === 'confrontativo' && pair.category === 'atencao') ||
          (categoryFilter === 'atencao' && pair.category === 'confrontativo');
        if (!matchesCategory) return false;
      }

      // Modo de exibição: Apenas conexões do colaborador selecionado
      if (connectionViewMode === 'selected_only' && selectedMemberId) {
        if (pair.memberA.id !== selectedMemberId && pair.memberB.id !== selectedMemberId) {
          return false;
        }
      }

      return true;
    });
  }, [allPairs, styleFilter, categoryFilter, connectionViewMode, selectedMemberId]);

  // IDs de membros conectados ao membro atualmente selecionado
  const connectedMemberIds = useMemo(() => {
    if (!selectedMemberId) return new Set<string>();
    const ids = new Set<string>();
    ids.add(selectedMemberId);
    visiblePairs.forEach((p) => {
      if (p.memberA.id === selectedMemberId) ids.add(p.memberB.id);
      if (p.memberB.id === selectedMemberId) ids.add(p.memberA.id);
    });
    return ids;
  }, [selectedMemberId, visiblePairs]);

  // Time ativo selecionado
  const activeSquad = useMemo(() => {
    return squads.find((s) => s.id === activeSquadId) || squads[0];
  }, [squads, activeSquadId]);

  // Colaboradores alocados no time ativo
  const activeSquadMembers = useMemo(() => {
    if (!activeSquad) return [];
    const set = new Set(activeSquad.memberIds);
    return members.filter((m) => set.has(m.id));
  }, [members, activeSquad]);

  // Líder do time ativo (pode ser qualquer colaborador da empresa ou do time)
  const activeSquadLeader = useMemo(() => {
    if (!activeSquad?.leaderId) return null;
    return members.find((m) => m.id === activeSquad.leaderId) || null;
  }, [members, activeSquad]);

  // Status de equilíbrio do time ativo considerando a área funcional
  const activeSquadStatus = useMemo(() => {
    return computeSquadStatus(activeSquadMembers, activeSquad?.targetArea);
  }, [activeSquadMembers, activeSquad?.targetArea]);

  // Camadas extras compartilhadas pelo time montado (TKI, SCARF, IE, DERS, Perfil Mental, PERMA)
  const squadExtraInsights = useMemo(() => {
    if (!bundleMap || activeSquadMembers.length < 2) return [];
    const bundles = activeSquadMembers
      .map((m) => bundleMap.get(m.id))
      .filter((b): b is CollaboratorExtraTests => Boolean(b));
    const items: { label: string; value: string; tone: 'emerald' | 'amber' | 'sky' }[] = [];

    const tkiList = bundles.map((b) => b.tki).filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (tkiList.length >= 2) {
      const counts: Record<string, number> = {};
      tkiList.forEach((t) => {
        counts[t.dominantMode] = (counts[t.dominantMode] || 0) + 1;
      });
      const topMode = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const pt: Record<string, string> = {
        competing: 'Competição',
        collaborating: 'Colaboração',
        compromising: 'Compromisso',
        avoiding: 'Abstenção',
        accommodating: 'Acomodação',
      };
      items.push({
        label: `Conflito TKI (${tkiList.length}/${activeSquadMembers.length})`,
        value: `Predomina ${pt[topMode] || topMode}`,
        tone: topMode === 'collaborating' ? 'emerald' : topMode === 'competing' ? 'amber' : 'sky',
      });
    }

    const ieList = bundles.map((b) => b.ie).filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (ieList.length >= 2) {
      const avgIe = Math.round(ieList.reduce((acc, i) => acc + i.avgPct, 0) / ieList.length);
      items.push({
        label: `IE Média (${ieList.length}/${activeSquadMembers.length})`,
        value: `${avgIe}% (${avgIe >= 74 ? 'Amortecedor alto' : avgIe >= 58 ? 'Moderado' : 'Atenção'})`,
        tone: avgIe >= 74 ? 'emerald' : avgIe >= 58 ? 'sky' : 'amber',
      });
    }

    const scarfList = bundles.map((b) => b.scarf).filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (scarfList.length >= 2) {
      const counts: Record<string, number> = {};
      scarfList.forEach((s) => {
        counts[s.top1] = (counts[s.top1] || 0) + 1;
      });
      const topDom = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const pt: Record<string, string> = {
        status: 'Status',
        certeza: 'Certeza',
        autonomia: 'Autonomia',
        relacionamento: 'Relacionamento',
        justica: 'Justiça',
      };
      items.push({
        label: `SCARF Social (${scarfList.length}/${activeSquadMembers.length})`,
        value: `Foco em ${pt[topDom] || topDom}`,
        tone: 'sky',
      });
    }

    const permaList = bundles.map((b) => b.perma).filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (permaList.length >= 2) {
      const avgP = (permaList.reduce((acc, p) => acc + p.overall, 0) / permaList.length).toFixed(1);
      items.push({
        label: `Bem-estar PERMA (${permaList.length})`,
        value: `${avgP}/10`,
        tone: Number(avgP) >= 7 ? 'emerald' : 'amber',
      });
    }

    return items;
  }, [bundleMap, activeSquadMembers]);

  // Mapeamento de quais times cada colaborador lidera (pode liderar múltiplos times!)
  const memberLeaderSquadsMap = useMemo(() => {
    const map = new Map<string, SquadData[]>();
    squads.forEach((sq) => {
      if (sq.leaderId) {
        const list = map.get(sq.leaderId) || [];
        list.push(sq);
        map.set(sq.leaderId, list);
      }
    });
    return map;
  }, [squads]);

  // Mapeamento de cada membro para seu time
  const memberSquadMap = useMemo(() => {
    const map = new Map<
      string,
      { squad: SquadData; isLeader: boolean; isActiveSquad: boolean }
    >();
    squads.forEach((sq) => {
      sq.memberIds.forEach((mId) => {
        const leadingSquads = memberLeaderSquadsMap.get(mId) || [];
        map.set(mId, {
          squad: sq,
          isLeader: leadingSquads.length > 0,
          isActiveSquad: sq.id === activeSquadId,
        });
      });
    });
    return map;
  }, [squads, activeSquadId, memberLeaderSquadsMap]);

  // Conexões de malha entre membros de cada time no Modo Livre
  const allSquadLinks = useMemo(() => {
    const links: { squad: SquadData; from: CompletedTestRecord; to: CompletedTestRecord }[] = [];
    squads.forEach((sq) => {
      const sqMembers = members.filter((m) => sq.memberIds.includes(m.id));
      for (let i = 0; i < sqMembers.length; i++) {
        for (let j = i + 1; j < sqMembers.length; j++) {
          links.push({ squad: sq, from: sqMembers[i], to: sqMembers[j] });
        }
      }
    });
    return links;
  }, [squads, members]);

  // Ações de gerenciamento de times
  const handleAddSquad = () => {
    setSquads((prev) => {
      const nextIndex = prev.length + 1;
      const palette = SQUAD_PALETTE[(nextIndex - 1) % SQUAD_PALETTE.length];
      const newSquad: SquadData = {
        id: `squad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `Time ${nextIndex}`,
        color: palette.color,
        badge: `T${nextIndex}`,
        memberIds: [],
        leaderId: null,
        targetArea: null,
      };
      setActiveSquadId(newSquad.id);
      return [...prev, newSquad];
    });
  };

  const handleDeleteSquad = (squadId: string) => {
    if (squads.length <= 1) return;

    setSquads((prev) => {
      const filtered = prev.filter((s) => s.id !== squadId);
      // Preserva nomes personalizados; só renumera os padrões "Time N"
      return filtered.map((sq, idx) => {
        const num = idx + 1;
        const palette = SQUAD_PALETTE[(num - 1) % SQUAD_PALETTE.length];
        const isDefaultName = /^Time \d+$/.test(sq.name.trim());
        return {
          ...sq,
          name: isDefaultName ? `Time ${num}` : sq.name,
          badge: `T${num}`,
          color: palette.color,
        };
      });
    });

    if (activeSquadId === squadId) {
      const remaining = squads.filter((s) => s.id !== squadId);
      if (remaining.length > 0) {
        setActiveSquadId(remaining[0].id);
      }
    }
  };

  const handleDuplicateSquad = (squadId: string) => {
    const src = squads.find((s) => s.id === squadId);
    if (!src) return;
    const nextIndex = squads.length + 1;
    const palette = SQUAD_PALETTE[(nextIndex - 1) % SQUAD_PALETTE.length];
    const copy: SquadData = {
      ...src,
      id: `squad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${src.name} (Cópia)`,
      badge: `T${nextIndex}`,
      color: palette.color,
      memberIds: [...src.memberIds],
    };
    setSquads((prev) => [...prev, copy]);
    setActiveSquadId(copy.id);
  };

  const handleUpdateSquadMeta = (
    squadId: string,
    patch: Partial<Pick<SquadData, 'name' | 'objective' | 'deadline'>>
  ) => {
    setSquads((prev) => prev.map((s) => (s.id === squadId ? { ...s, ...patch } : s)));
  };

  const handleClearActiveSquad = () => {
    setSquads((prev) =>
      prev.map((s) =>
        s.id === activeSquadId ? { ...s, memberIds: [], leaderId: null } : s
      )
    );
  };

  // Define o líder do time ativo (não interfere na liderança de outros times!)
  const handleSetLeader = (leaderId: string | null) => {
    setSquads((prev) =>
      prev.map((s) => (s.id === activeSquadId ? { ...s, leaderId } : s))
    );
  };

  // Define a área funcional do time
  const handleSetSquadArea = (squadId: string, area: FunctionalDomain | null) => {
    setSquads((prev) =>
      prev.map((s) => (s.id === squadId ? { ...s, targetArea: area } : s))
    );
  };

  // Puxa para o time ativo todos os colaboradores cadastrados na área
  const handlePopulateSquadByArea = (domain: FunctionalDomain) => {
    const domainMembers = members.filter((m) => {
      const d = classifyDepartmentDomain(m.department);
      return d.domain === domain;
    });

    const domainMemberIds = domainMembers.map((m) => m.id);
    const domainMeta = FUNCTIONAL_DOMAINS[domain];

    setSquads((prev) =>
      prev.map((s) => {
        if (s.id === activeSquadId) {
          const mergedIds = Array.from(new Set([...s.memberIds, ...domainMemberIds]));
          return {
            ...s,
            targetArea: domain,
            name: `Time ${domainMeta.label.split('&')[0].trim()}`,
            memberIds: mergedIds,
          };
        } else {
          return {
            ...s,
            memberIds: s.memberIds.filter((id) => !domainMemberIds.includes(id)),
          };
        }
      })
    );
  };

  // Monta times automáticos para todas as áreas cadastradas na empresa
  const handleAutoCreateTeamsByAreas = () => {
    const relevantDomains: FunctionalDomain[] = [
      'planejamento_operacoes',
      'comunicacao_vendas',
      'pessoas_acolhimento',
      'financeiro_governanca',
    ];

    const newSquads: SquadData[] = [];
    let pIdx = 0;

    relevantDomains.forEach((domain) => {
      const domainMembers = members.filter(
        (m) => classifyDepartmentDomain(m.department).domain === domain
      );
      if (domainMembers.length > 0) {
        const domainMeta = FUNCTIONAL_DOMAINS[domain];
        const palette = SQUAD_PALETTE[pIdx % SQUAD_PALETTE.length];
        pIdx++;
        newSquads.push({
          id: `squad-area-${domain}`,
          name: `Time ${domainMeta.label.split('&')[0].trim()}`,
          color: palette.color,
          badge: `T${pIdx}`,
          memberIds: domainMembers.map((m) => m.id),
          leaderId: null,
          targetArea: domain,
        });
      }
    });

    if (newSquads.length > 0) {
      setSquads(newSquads);
      setActiveSquadId(newSquads[0].id);
    }
  };

  const handleToggleMemberInSquad = (memberId: string) => {
    setSquads((prev) =>
      prev.map((s) => {
        if (s.id === activeSquadId) {
          const exists = s.memberIds.includes(memberId);
          const newMemberIds = exists
            ? s.memberIds.filter((id) => id !== memberId)
            : [...s.memberIds, memberId];
          return { ...s, memberIds: newMemberIds };
        } else {
          // Remove de outro time como integrante, mas NUNCA remove liderança de outro time!
          const exists = s.memberIds.includes(memberId);
          if (exists) {
            return {
              ...s,
              memberIds: s.memberIds.filter((id) => id !== memberId),
            };
          }
          return s;
        }
      })
    );
  };

  // Converte coordenadas do mouse para o espaço local do SVG considerando transformações
  const getSvgPoint = (clientX: number, clientY: number) => {
    if (svgRef.current) {
      const ctm = svgRef.current.getScreenCTM();
      if (ctm) {
        const pt = svgRef.current.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const transformed = pt.matrixTransform(ctm.inverse());
        return { x: transformed.x, y: transformed.y };
      }
    }
    const rect = containerRef.current?.getBoundingClientRect();
    const left = rect ? rect.left : 0;
    const top = rect ? rect.top : 0;
    return {
      x: (clientX - left - pan.x) / zoom,
      y: (clientY - top - pan.y) / zoom,
    };
  };

  // Handlers para Arrastar Nós (Drag & Drop via Pointer Events)
  const handlePointerDownNode = (e: React.PointerEvent, nodeId: string) => {
    e.stopPropagation();
    const pos = nodePositions[nodeId];
    if (!pos) return;

    hasMovedRef.current = false;
    dragStartClientPos.current = { x: e.clientX, y: e.clientY };

    try {
      (e.target as Element).setPointerCapture(e.pointerId);
    } catch {
      // fallback
    }
    setDraggingNodeId(nodeId);
    const pt = getSvgPoint(e.clientX, e.clientY);
    setDragOffset({
      x: pt.x - pos.x,
      y: pt.y - pos.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingNodeId) {
      const dist = Math.hypot(
        e.clientX - dragStartClientPos.current.x,
        e.clientY - dragStartClientPos.current.y
      );
      if (dist > 4) {
        hasMovedRef.current = true;
      }
      const pt = getSvgPoint(e.clientX, e.clientY);
      const newX = pt.x - dragOffset.x;
      const newY = pt.y - dragOffset.y;
      const currentWidth = containerRef.current?.clientWidth || dimensions.width;
      const currentHeight = containerRef.current?.clientHeight || dimensions.height;
      setNodePositions((prev) => ({
        ...prev,
        [draggingNodeId]: {
          ...prev[draggingNodeId],
          x: Math.max(25, Math.min(currentWidth - 25, newX)),
          y: Math.max(25, Math.min(currentHeight - 25, newY)),
        },
      }));
    } else if (isPanning) {
      setPan((prev) => ({
        x: prev.x + (e.clientX - panStart.x),
        y: prev.y + (e.clientY - panStart.y),
      }));
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingNodeId) {
      try {
        (e.target as Element).releasePointerCapture(e.pointerId);
      } catch {
        // fallback
      }
      setDraggingNodeId(null);
    }
    if (isPanning) {
      setIsPanning(false);
    }
  };

  // Pan pelo canvas de fundo
  const handleBackgroundPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return; // Apenas clique esquerdo
    setIsPanning(true);
    setPanStart({ x: e.clientX, y: e.clientY });
  };

  // Clique em Nó de Colaborador
  const handleNodeClick = (e: React.MouseEvent, member: CompletedTestRecord) => {
    e.stopPropagation();

    // Se houve arrasto real pelo mouse/touch, não altera a seleção
    if (hasMovedRef.current) {
      hasMovedRef.current = false;
      return;
    }

    // Se estiver no Modo Livre / Montar Times:
    if (isFreeMode) {
      handleToggleMemberInSquad(member.id);
      return;
    }

    // Se já houver um par selecionado (as duas marcadas)
    if (selectedPair) {
      if (selectedPair.memberA.id === member.id) {
        onSelectPair(null);
        onSelectMember(selectedPair.memberB);
        return;
      } else if (selectedPair.memberB.id === member.id) {
        onSelectPair(null);
        onSelectMember(selectedPair.memberA);
        return;
      } else {
        onSelectPair(null);
        onSelectMember(member);
        return;
      }
    }

    // Se já houver 1 membro selecionado
    if (selectedMemberId) {
      if (selectedMemberId === member.id) {
        onSelectMember(null);
      } else {
        const pair = allPairs.find(
          (p) =>
            (p.memberA.id === selectedMemberId && p.memberB.id === member.id) ||
            (p.memberA.id === member.id && p.memberB.id === selectedMemberId)
        );
        if (pair) {
          onSelectPair(pair);
        } else {
          onSelectMember(member);
        }
      }
      return;
    }

    // Nenhum selecionado: seleciona 1 pessoa (não vai automático para o relatório)
    onSelectMember(member);
  };

  // Clique em Linha de Conexão
  const handleLineClick = (e: React.MouseEvent, pair: InterrelationPair) => {
    e.stopPropagation();
    onSelectPair(pair);
  };

  // Zoom handlers
  const handleZoomIn = () => setZoom((z) => Math.min(2.0, z + 0.15));
  const handleZoomOut = () => setZoom((z) => Math.max(0.6, z - 0.15));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    initializePositions();
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerDown={handleBackgroundPointerDown}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] w-screen h-[100dvh] bg-slate-900 rounded-none overflow-hidden border-0 shadow-none select-none cursor-grab active:cursor-grabbing'
          : 'relative w-full h-[600px] sm:h-[660px] lg:h-[700px] bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-xl select-none cursor-grab active:cursor-grabbing'
      }
    >
      {/* Grade de fundo sutil */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle, #6366f1 1px, transparent 1px), radial-gradient(circle, #6366f1 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          backgroundPosition: '0 0, 16px 16px',
        }}
      />

      {/* SVG Canvas de Conexões e Nós */}
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: draggingNodeId || isPanning ? 'none' : 'transform 0.15s ease-out',
        }}
      >
        <defs>
          <filter id="nodeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.4" floodColor="#4F46E5" />
          </filter>
          <filter id="activeLineGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodOpacity="0.8" />
          </filter>
        </defs>

        {/* ── LINHAS DE CONEXÃO PADRÃO (APENAS QUANDO NÃO ESTIVER NO MODO LIVRE) ── */}
        {!isFreeMode && (
          <g className="connections-layer">
            {visiblePairs.map((pair) => {
              const posA = nodePositions[pair.memberA.id];
              const posB = nodePositions[pair.memberB.id];
              if (!posA || !posB) return null;

              const categoryMeta = INTERRELATION_CATEGORIES[pair.category];
              const isPairSelected = selectedPair?.pairId === pair.pairId;
              const isASelected = selectedMemberId === pair.memberA.id;
              const isBSelected = selectedMemberId === pair.memberB.id;
              const isConnectedToSelected = isASelected || isBSelected;
              const isConnectedToFocusLeader =
                Boolean(focusLeaderId) &&
                (pair.memberA.id === focusLeaderId || pair.memberB.id === focusLeaderId);

              // Determina opacidade e espessura
              let strokeWidth = 2.0;
              let opacity = 0.55;

              if (isPairSelected) {
                strokeWidth = 4.5;
                opacity = 1.0;
              } else if (isConnectedToSelected) {
                strokeWidth = 3.2;
                opacity = 0.95;
              } else if (selectedMemberId && !isConnectedToSelected) {
                opacity = 0.12;
                strokeWidth = 1.2;
              } else if (focusLeaderId) {
                if (isConnectedToFocusLeader) {
                  strokeWidth = 3.4;
                  opacity = 0.96;
                } else {
                  strokeWidth = 1.2;
                  opacity = 0.16;
                }
              }

              return (
                <g
                  key={`link-${pair.pairId}`}
                  onClick={(e) => handleLineClick(e, pair)}
                  onMouseEnter={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (rect) {
                      setHoveredPair({
                        pair,
                        screenX: e.clientX - rect.left,
                        screenY: e.clientY - rect.top,
                      });
                    }
                  }}
                  onMouseLeave={() => setHoveredPair(null)}
                  className="cursor-pointer group"
                >
                  <line
                    x1={posA.x}
                    y1={posA.y}
                    x2={posB.x}
                    y2={posB.y}
                    stroke="transparent"
                    strokeWidth={18}
                  />
                  <line
                    x1={posA.x}
                    y1={posA.y}
                    x2={posB.x}
                    y2={posB.y}
                    stroke={categoryMeta.lineColor}
                    strokeWidth={strokeWidth}
                    strokeOpacity={opacity}
                    strokeDasharray={pair.category === 'contraste' ? '5 4' : undefined}
                    className="transition-all duration-200 group-hover:stroke-white group-hover:opacity-100"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* ── LINHAS DOS TIMES MONTADOS (MODO LIVRE / MONTAR TIMES) ── */}
        {isFreeMode && (
          <g className="squad-connections-layer">
            {allSquadLinks.map((link) => {
              const posA = nodePositions[link.from.id];
              const posB = nodePositions[link.to.id];
              if (!posA || !posB) return null;
              const isActive = link.squad.id === activeSquadId;
              return (
                <line
                  key={`squad-link-${link.squad.id}-${link.from.id}-${link.to.id}`}
                  x1={posA.x}
                  y1={posA.y}
                  x2={posB.x}
                  y2={posB.y}
                  stroke={link.squad.color}
                  strokeWidth={isActive ? 3.5 : 2}
                  strokeOpacity={isActive ? 0.95 : 0.45}
                  strokeDasharray="5 3"
                />
              );
            })}
          </g>
        )}

        {/* ── NÓS DOS COLABORADORES ── */}
        <g className="nodes-layer">
          {members.map((member) => {
            const pos = nodePositions[member.id];
            if (!pos) return null;

            const isSelected = selectedMemberId === member.id;
            const isPartOfPair =
              selectedPair &&
              (selectedPair.memberA.id === member.id || selectedPair.memberB.id === member.id);
            const isConnected = connectedMemberIds.has(member.id);

            // Indicadores do Modo Livre / Squads
            const squadInfo = isFreeMode ? memberSquadMap.get(member.id) : null;
            const isInAnySquad = !!squadInfo;
            const isInActiveSquad = squadInfo?.isActiveSquad || false;
            const leadingSquads = memberLeaderSquadsMap.get(member.id) || [];
            const isSquadLeader = leadingSquads.length > 0;
            const isFocusLeader = !isFreeMode && focusLeaderId === member.id;
            const isLeader = isFreeMode ? isSquadLeader : isFocusLeader;
            const extraCount = Math.max(0, (bundleMap?.get(member.id)?.completedTestTypes.length || 1) - 1);

            // Opacidade do nó quando há foco em um colaborador
            let nodeOpacity = 1.0;
            if (isFreeMode) {
              const anySquadHasMembers = squads.some((sq) => sq.memberIds.length > 0);
              if (anySquadHasMembers) {
                nodeOpacity = isInAnySquad ? 1.0 : 0.65;
              }
            } else if (selectedPair) {
              nodeOpacity = isPartOfPair ? 1.0 : 0.25;
            } else if (selectedMemberId) {
              nodeOpacity = isSelected || isConnected ? 1.0 : 0.3;
            }

            const styleMeta = T[member.primaryStyle] || T.D;
            const initials = member.participantName
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();

            const nameParts = member.participantName.split(' ');
            const displayName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];

            return (
              <g
                key={`node-${member.id}`}
                transform={`translate(${pos.x}, ${pos.y})`}
                opacity={nodeOpacity}
                onPointerDown={(e) => handlePointerDownNode(e, member.id)}
                onClick={(e) => handleNodeClick(e, member)}
                className="cursor-pointer transition-opacity duration-200"
              >
                {/* Halo de Seleção Normal */}
                {!isFreeMode && (isSelected || isPartOfPair) && (
                  <circle
                    r={34}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    strokeDasharray="4 3"
                    className="animate-spin"
                    style={{ animationDuration: '14s' }}
                  />
                )}

                {/* Halo Dourado do Líder de Referência */}
                {isFocusLeader && (
                  <circle
                    r={31}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                  />
                )}

                {/* Halo de Seleção do Modo Montar Times */}
                {isFreeMode && isInActiveSquad && (
                  <circle
                    r={34}
                    fill="none"
                    stroke={activeSquad?.color || '#818CF8'}
                    strokeWidth={2.5}
                    strokeDasharray="4 3"
                    className="animate-spin"
                    style={{ animationDuration: '10s' }}
                  />
                )}

                {/* Coroa do Líder no topo do nó (Modo Livre ou Líder de Referência) */}
                {isLeader && (
                  <g transform="translate(0, -32)">
                    <circle
                      r={isFreeMode && leadingSquads.length > 1 ? 13 : 11}
                      fill="#F59E0B"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                      filter="url(#nodeGlow)"
                    />
                    <text
                      textAnchor="middle"
                      dy="3.5"
                      fontSize={isFreeMode && leadingSquads.length > 1 ? '9' : '10'}
                      pointerEvents="none"
                      fontWeight="bold"
                      fill="#FFFFFF"
                    >
                      {isFreeMode && leadingSquads.length > 1 ? `👑${leadingSquads.length}` : '👑'}
                    </text>
                  </g>
                )}

                {/* Sombra suave de elevação */}
                <circle r={26} fill="rgba(0,0,0,0.5)" filter="url(#nodeGlow)" />

                {/* Círculo Principal / Foto ou Iniciais */}
                {member.avatarUrl ? (
                  <>
                    <clipPath id={`clip-${member.id}`}>
                      <circle r={24} />
                    </clipPath>
                    <circle r={24} fill={styleMeta.hex} />
                    <image
                      href={member.avatarUrl}
                      x={-24}
                      y={-24}
                      width={48}
                      height={48}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#clip-${member.id})`}
                    />
                    <circle
                      r={24}
                      fill="none"
                      stroke={
                        isLeader
                          ? '#F59E0B'
                          : isFreeMode
                          ? squadInfo
                            ? squadInfo.squad.color
                            : 'rgba(255,255,255,0.25)'
                          : isSelected || isPartOfPair
                          ? '#FFFFFF'
                          : 'rgba(255,255,255,0.25)'
                      }
                      strokeWidth={
                        isLeader ? 3.5 : isFreeMode ? (squadInfo ? 3 : 1.5) : isSelected || isPartOfPair ? 3 : 1.5
                      }
                    />
                  </>
                ) : (
                  <>
                    <circle
                      r={24}
                      fill={styleMeta.hex}
                      stroke={
                        isLeader
                          ? '#F59E0B'
                          : isFreeMode
                          ? squadInfo
                            ? squadInfo.squad.color
                            : 'rgba(255,255,255,0.25)'
                          : isSelected || isPartOfPair
                          ? '#FFFFFF'
                          : 'rgba(255,255,255,0.25)'
                      }
                      strokeWidth={
                        isLeader ? 3.5 : isFreeMode ? (squadInfo ? 3 : 1.5) : isSelected || isPartOfPair ? 3 : 1.5
                      }
                      className="transition-transform duration-150 hover:scale-105"
                    />
                    <text
                      textAnchor="middle"
                      dy="-1"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#FFFFFF"
                      pointerEvents="none"
                      className="font-sans"
                    >
                      {initials}
                    </text>
                  </>
                )}

                {/* Badge da Letra do Perfil DISC (D, I, S, C) no canto inferior direito */}
                <g transform="translate(14, 14)">
                  <circle r={9} fill="#0F172A" stroke="#FFFFFF" strokeWidth={1.5} />
                  <text
                    textAnchor="middle"
                    dy="3"
                    fontSize="9.5"
                    fontWeight="900"
                    fill={styleMeta.hex}
                    pointerEvents="none"
                    className="font-mono"
                  >
                    {member.primaryStyle}
                  </text>
                </g>

                {/* Badge discreto de testes extras concluídos (+N) quando não está no Modo Livre */}
                {!isFreeMode && extraCount > 0 && (
                  <g transform="translate(-15, -14)">
                    <circle r={8.5} fill="#0EA5E9" stroke="#0F172A" strokeWidth={1.5} />
                    <text
                      textAnchor="middle"
                      dy="3"
                      fontSize="8"
                      fontWeight="900"
                      fill="#FFFFFF"
                      pointerEvents="none"
                      className="font-mono"
                    >
                      +{extraCount}
                    </text>
                  </g>
                )}

                {/* Badge do Time Montado no Modo Livre no canto superior esquerdo */}
                {isFreeMode && squadInfo && (
                  <g transform="translate(-14, -14)">
                    <circle
                      r={9}
                      fill={squadInfo.squad.color}
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                    <text
                      textAnchor="middle"
                      dy="3"
                      fontSize="8.5"
                      fontWeight="900"
                      fill="#FFFFFF"
                      pointerEvents="none"
                      className="font-mono"
                    >
                      {squadInfo.squad.badge}
                    </text>
                  </g>
                )}

                {/* Nome do Colaborador abaixo do Nó */}
                <g transform="translate(0, 36)">
                  <rect
                    x={-(displayName.length * 3.8 + (isLeader ? 24 : 10))}
                    y={-10}
                    width={displayName.length * 7.6 + (isLeader ? 48 : 20)}
                    height={18}
                    rx={9}
                    fill="rgba(15, 23, 42, 0.9)"
                    stroke={
                      isLeader
                        ? '#F59E0B'
                        : isFreeMode
                        ? squadInfo
                          ? squadInfo.squad.color
                          : 'rgba(255, 255, 255, 0.2)'
                        : isSelected || isPartOfPair
                        ? styleMeta.hex
                        : 'rgba(255, 255, 255, 0.2)'
                    }
                    strokeWidth={
                      isLeader ? 2 : isFreeMode ? (squadInfo ? 1.8 : 1) : isSelected || isPartOfPair ? 1.5 : 1
                    }
                  />
                  <text
                    textAnchor="middle"
                    dy="3"
                    fontSize="10"
                    fontWeight="bold"
                    fill={
                      isLeader
                        ? '#FDE68A'
                        : isFreeMode
                        ? squadInfo
                          ? '#FFFFFF'
                          : '#CBD5E1'
                        : isSelected || isPartOfPair
                        ? '#FFFFFF'
                        : '#E2E8F0'
                    }
                    pointerEvents="none"
                    className="font-sans"
                  >
                    {isLeader
                      ? (isFreeMode && leadingSquads.length > 1
                        ? `👑 Líder (${leadingSquads.map((s) => s.badge).join(',')}) · ${displayName}`
                        : `👑 Líder · ${displayName}`)
                      : displayName}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Tooltip ao passar o cursor sobre uma linha de conexão */}
      {!isFreeMode && hoveredPair && (() => {
        const bA = bundleMap?.get(hoveredPair.pair.memberA.id);
        const bB = bundleMap?.get(hoveredPair.pair.memberB.id);
        const layers = ['DISC'];
        if (bA?.tki && bB?.tki) layers.push('+ TKI');
        if (bA?.scarf && bB?.scarf) layers.push('+ SCARF');
        if (bA?.ie && bB?.ie) layers.push('+ IE');
        if (bA?.ders && bB?.ders) layers.push('+ DERS');
        if (bA?.mapamental && bB?.mapamental) layers.push('+ Mental');
        return (
          <div
            className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 px-5 py-3 rounded-2xl bg-slate-950/95 border border-slate-700 shadow-2xl text-xs text-white backdrop-blur-md transition-all animate-fadeIn"
            style={{
              left: `${hoveredPair.screenX}px`,
              top: `${hoveredPair.screenY - 12}px`,
            }}
          >
            <div className="flex items-center gap-2 mb-2 font-black text-slate-100 text-sm">
              <span>{hoveredPair.pair.memberA.participantName}</span>
              <span className="text-slate-400">&amp;</span>
              <span>{hoveredPair.pair.memberB.participantName}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ background: INTERRELATION_CATEGORIES[hoveredPair.pair.category].colorHex }}
              />
              <span className="text-slate-300">Relação:</span>
              <span
                className="font-black px-2.5 py-0.5 rounded-md text-xs uppercase tracking-wider shadow-2xs"
                style={{
                  color: INTERRELATION_CATEGORIES[hoveredPair.pair.category].colorHex,
                  backgroundColor: `${INTERRELATION_CATEGORIES[hoveredPair.pair.category].colorHex}25`,
                }}
              >
                {INTERRELATION_CATEGORIES[hoveredPair.pair.category].label}
              </span>
            </div>
            <div className="text-[10px] text-sky-300 font-semibold mt-1.5">
              Camadas ativas: {layers.join(' ')}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Clique na linha para abrir relatório completo
            </div>
          </div>
        );
      })()}

      {/* ── BARRA SUPERIOR: BOTÃO "DEIXAR TODOS SOLTOS (MONTAR TIMES)" & SELETORES DINÂMICOS ── */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 flex-wrap pointer-events-auto">
          {/* Botão de Alternar Modo Solto / Montar Times */}
          <button
            type="button"
            onClick={() => {
              setIsFreeMode((prev) => !prev);
              onSelectMember(null);
              onSelectPair(null);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all border shadow-lg cursor-pointer ${
              isFreeMode
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-indigo-500/30 ring-2 ring-indigo-400/30'
                : 'bg-slate-950/85 hover:bg-slate-900 text-slate-200 border-slate-700/80 backdrop-blur-md'
            }`}
          >
            {isFreeMode ? (
              <Unlink className="w-4 h-4 text-emerald-300" />
            ) : (
              <Users className="w-4 h-4 text-indigo-400" />
            )}
            <span>{isFreeMode ? 'Nós Soltos (Sem Linhas) · Ativo' : 'Deixar Todos Soltos (Montar Times)'}</span>
            {isFreeMode && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
          </button>

          {/* Controles Específicos do Modo Montar Times: Lista Ilimitada de Times */}
          {isFreeMode && (
            <div className="flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md p-1 rounded-2xl border border-slate-800 shadow-lg flex-wrap">
              {squads.map((sq) => {
                const isActive = sq.id === activeSquadId;
                return (
                  <div key={sq.id} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveSquadId(sq.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'text-white shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                      style={{
                        backgroundColor: isActive ? sq.color : 'transparent',
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: isActive ? '#FFFFFF' : sq.color }}
                      />
                      <span>
                        {sq.name} ({sq.memberIds.length})
                      </span>
                      {sq.leaderId && (
                        <span title="Líder Definido" className="text-[11px]">
                          👑
                        </span>
                      )}
                    </button>

                    {/* Botão de Deletar Time (se houver mais de 1) */}
                    {squads.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSquad(sq.id);
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer mr-1"
                        title={`Excluir ${sq.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Botão para Adicionar Time (Sem limites de quantidade) */}
              <button
                type="button"
                onClick={handleAddSquad}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 hover:text-white border border-indigo-500/40 flex items-center gap-1 transition-all cursor-pointer shadow-xs ml-0.5"
                title="Adicionar mais um time (sem limite)"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Time</span>
              </button>

              {/* Dropdown de Ações por Área */}
              <div className="relative" ref={areaDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsAreaDropdownOpen((prev) => !prev)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 hover:text-white border border-sky-500/40 flex items-center gap-1 transition-all cursor-pointer shadow-xs ml-0.5"
                  title="Configurar times por área cadastrada"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Times por Área</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isAreaDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-64 bg-slate-950/95 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl p-1.5 z-50 text-xs space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleAutoCreateTeamsByAreas();
                        setIsAreaDropdownOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-200 font-bold flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>⚡ Auto-Criar Times por Áreas</span>
                    </button>

                    <div className="text-[10px] uppercase font-bold text-slate-500 px-2 pt-1">
                      Preencher time ativo com área:
                    </div>

                    {(Object.keys(FUNCTIONAL_DOMAINS) as FunctionalDomain[])
                      .filter((d) => d !== 'diretoria_geral')
                      .map((dKey) => {
                        const dMeta = FUNCTIONAL_DOMAINS[dKey];
                        const countInArea = members.filter(
                          (m) => classifyDepartmentDomain(m.department).domain === dKey
                        ).length;
                        return (
                          <button
                            key={dKey}
                            type="button"
                            onClick={() => {
                              handlePopulateSquadByArea(dKey);
                              setIsAreaDropdownOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-slate-800 text-slate-200 flex items-center justify-between transition-colors cursor-pointer"
                          >
                            <span className="truncate">{dMeta.label}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400">
                              {countInArea}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              {activeSquad.memberIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearActiveSquad}
                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:text-rose-400 transition-colors cursor-pointer border-l border-slate-800 ml-1"
                  title="Limpar seleção do time atual"
                >
                  Limpar
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dica de Uso + Botão Expandir / Recolher Tela Inteira */}
        <div className="flex items-center gap-2 shrink-0 ml-auto self-start pointer-events-none">
          <div className="hidden xl:flex items-center gap-2 text-[11px] text-slate-300 bg-slate-950/70 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {isFreeMode
                ? 'Arraste para cantos diferentes e clique para selecionar no time ativo'
                : 'Arraste os nós · Clique em um nó ou linha para analisar'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className={`pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold transition-all border shadow-lg cursor-pointer backdrop-blur-md ${
              isFullscreen
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400 shadow-indigo-500/30'
                : 'bg-slate-950/85 hover:bg-slate-900 text-slate-100 border-slate-700/80'
            }`}
            title={
              isFullscreen
                ? 'Recolher tela inteira (Esc)'
                : 'Expandir gráfico em tela inteira'
            }
            aria-label={isFullscreen ? 'Recolher tela inteira' : 'Expandir tela inteira'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Recolher</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Expandir</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── CARD FLUTUANTE: STATUS DO TIME MONTADO & DEFINIÇÃO DO LÍDER (2 OU MAIS COLABORADORES) ── */}
      {isFreeMode && activeSquadMembers.length >= 2 && activeSquadStatus && (
        <div
          className={`absolute top-28 right-4 z-30 max-w-[340px] sm:max-w-[440px] w-full bg-slate-950/95 backdrop-blur-md rounded-2xl border border-indigo-500/40 p-4 shadow-2xl text-white transition-all overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-800/50 hover:[&::-webkit-scrollbar-thumb]:bg-slate-700/80 ${
            isFullscreen ? 'max-h-[calc(100dvh-190px)]' : 'max-h-[480px]'
          }`}
        >
          {/* Cabeçalho do Card */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                style={{ backgroundColor: activeSquad.color }}
                className="w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs text-white shadow-xs shrink-0"
              >
                {activeSquad.badge}
              </span>
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={activeSquad.name}
                  onChange={(e) =>
                    handleUpdateSquadMeta(activeSquad.id, { name: e.target.value })
                  }
                  placeholder="Nome do time"
                  className="w-full bg-transparent text-xs font-bold text-slate-100 border border-transparent hover:border-slate-700 focus:border-indigo-500 focus:bg-slate-900 rounded px-1 -ml-1 outline-hidden truncate"
                  title="Clique para renomear este time"
                />
                <div className="text-[10px] text-slate-400 flex items-center gap-1.5 flex-wrap">
                  <span>
                    {activeSquadStatus.count} pessoas · Sinergia{' '}
                    <strong className="text-emerald-400">{activeSquadStatus.avgSynergy}%</strong>
                  </span>
                  {squadsSavedAt && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-400/90">
                      <Check className="w-2.5 h-2.5" />
                      Salvo {squadsSavedAt}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeSquadStatus.badgeBg} ${activeSquadStatus.badgeText} ${activeSquadStatus.badgeBorder}`}
              >
                {activeSquadStatus.statusBadge}
              </span>
              <button
                type="button"
                onClick={() => handleDuplicateSquad(activeSquad.id)}
                className="p-1 text-slate-400 hover:text-indigo-300 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Duplicar este time"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsSquadCardMinimized((prev) => !prev)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title={isSquadCardMinimized ? 'Expandir Card' : 'Minimizar Card'}
              >
                {isSquadCardMinimized ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {!isSquadCardMinimized && (
            <div className="space-y-3.5 pt-3">
              {/* Objetivo e Prazo opcionais (salvos automaticamente) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={activeSquad.objective || ''}
                  onChange={(e) =>
                    handleUpdateSquadMeta(activeSquad.id, { objective: e.target.value })
                  }
                  placeholder="Objetivo do projeto (opcional)"
                  className="sm:col-span-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-500 outline-hidden"
                />
                <input
                  type="text"
                  value={activeSquad.deadline || ''}
                  onChange={(e) =>
                    handleUpdateSquadMeta(activeSquad.id, { deadline: e.target.value })
                  }
                  placeholder="Prazo (ex: 60 dias)"
                  className="text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-500 outline-hidden"
                />
              </div>

              {/* 👑 SEÇÃO EXCLUSIVA: DEFINIR LÍDER DO TIME (SUPORTA LÍDER EM MÚLTIPLOS TIMES) */}
              <div className="bg-slate-900/95 p-3 rounded-xl border border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-400 fill-amber-400/20 shrink-0" />
                    <span className="text-xs font-bold text-amber-200">
                      Líder do {activeSquad.name}:
                    </span>
                  </div>
                  {/* Dropdown de Definir Líder */}
                  <select
                    value={activeSquad.leaderId || ''}
                    onChange={(e) => handleSetLeader(e.target.value || null)}
                    className="text-xs py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:outline-hidden cursor-pointer max-w-[210px]"
                  >
                    <option value="">Selecione o Líder...</option>
                    <optgroup label="Integrantes do Time">
                      {activeSquadMembers.map((m) => {
                        const leading = squads.filter((s) => s.leaderId === m.id);
                        return (
                          <option key={m.id} value={m.id}>
                            {m.participantName} ({m.primaryStyle}) {leading.length > 0 ? `[👑 ${leading.map(s => s.badge).join(',')}]` : ''}
                          </option>
                        );
                      })}
                    </optgroup>
                    <optgroup label="Outros Colaboradores / Gestão & RH">
                      {members
                        .filter((m) => !activeSquad.memberIds.includes(m.id))
                        .map((m) => {
                          const leading = squads.filter((s) => s.leaderId === m.id);
                          return (
                            <option key={m.id} value={m.id}>
                              {m.participantName} ({m.primaryStyle}) {leading.length > 0 ? `[👑 ${leading.map(s => s.badge).join(',')}]` : ''}
                            </option>
                          );
                        })}
                    </optgroup>
                  </select>
                </div>

                {activeSquadLeader ? (
                  <div className="text-[11px] text-amber-100/95 bg-amber-950/40 p-2.5 rounded-lg border border-amber-500/25 leading-relaxed">
                    <div className="font-bold text-amber-300 flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span>
                          {activeSquadLeader.participantName} ({activeSquadLeader.primaryStyle} - {T[activeSquadLeader.primaryStyle]?.label})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSetLeader(null)}
                        className="text-[10px] text-amber-400 hover:text-amber-200 underline cursor-pointer"
                      >
                        Desvincular
                      </button>
                    </div>

                    {/* Múltiplos times liderados por esse líder */}
                    {squads.filter((s) => s.leaderId === activeSquadLeader.id).length > 1 && (
                      <div className="text-[10px] font-bold text-amber-300/90 mb-1 flex items-center gap-1">
                        <span>👑 Liderança Multisetorial:</span>
                        <span className="text-amber-200 font-mono">
                          {squads
                            .filter((s) => s.leaderId === activeSquadLeader.id)
                            .map((s) => s.name)
                            .join(', ')}
                        </span>
                      </div>
                    )}

                    <div>
                      {activeSquadLeader.primaryStyle === 'D' && (
                        <span>
                          <strong>Impacto da Liderança:</strong> Direção firme, velocidade executiva e disposição para assumir riscos e acelerar metas pelo time.
                        </span>
                      )}
                      {activeSquadLeader.primaryStyle === 'I' && (
                        <span>
                          <strong>Impacto da Liderança:</strong> Articulação interpessoal carismática, estímulo à criatividade e grande poder de engajar o time.
                        </span>
                      )}
                      {activeSquadLeader.primaryStyle === 'S' && (
                        <span>
                          <strong>Impacto da Liderança:</strong> Sustentação harmônica de processos contínuos, escuta ativa e segurança psicológica para os membros.
                        </span>
                      )}
                      {activeSquadLeader.primaryStyle === 'C' && (
                        <span>
                          <strong>Impacto da Liderança:</strong> Rigor técnico cirúrgico, governança de processos e decisões solidamente fundamentadas em dados.
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 italic">
                    Defina o líder pelo seletor acima ou clicando no ícone de coroa 👑 ao lado de qualquer integrante abaixo. Um líder pode comandar múltiplos times!
                  </div>
                )}
              </div>

              {/* 📂 SEÇÃO: ÁREA FUNCIONAL & FIT DE DEPARTAMENTO */}
              <div className="bg-slate-900/95 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-xs font-bold text-slate-200">
                      Área Funcional do Time:
                    </span>
                  </div>

                  <select
                    value={activeSquad.targetArea || ''}
                    onChange={(e) =>
                      handleSetSquadArea(activeSquad.id, (e.target.value as FunctionalDomain) || null)
                    }
                    className="text-xs py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:outline-hidden cursor-pointer"
                  >
                    <option value="">Detecção Automática</option>
                    {(Object.keys(FUNCTIONAL_DOMAINS) as FunctionalDomain[]).map((dKey) => {
                      const dMeta = FUNCTIONAL_DOMAINS[dKey];
                      return (
                        <option key={dKey} value={dKey}>
                          {dMeta.label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Botão de Preenchimento Rápido por Área */}
                {activeSquad.targetArea && (
                  <button
                    type="button"
                    onClick={() => handlePopulateSquadByArea(activeSquad.targetArea!)}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-sky-950/40 hover:bg-sky-900/50 border border-sky-500/30 text-sky-300 text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Puxar todos os colaboradores de {FUNCTIONAL_DOMAINS[activeSquad.targetArea]?.label}</span>
                  </button>
                )}

                {/* Alerta de Desalinhamento de Área (Penalidade na Sinergia) */}
                {activeSquadStatus.areaFit.warnings.length > 0 && (
                  <div className="bg-rose-950/40 p-2.5 rounded-lg border border-rose-500/50 space-y-1">
                    <div className="text-[11px] font-bold text-rose-300 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Desalinhamento Funcional de Área ({activeSquadStatus.areaFit.synergyAdjustment}% na Sinergia)</span>
                    </div>
                    {activeSquadStatus.areaFit.warnings.map((warn, i) => (
                      <p key={i} className="text-[11px] text-rose-200/90 leading-tight">
                        {warn}
                      </p>
                    ))}
                  </div>
                )}

                {/* Alerta de Coesão de Área (Bônus na Sinergia) */}
                {activeSquadStatus.areaFit.bonuses.length > 0 && (
                  <div className="bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/40 text-[11px] text-emerald-300 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{activeSquadStatus.areaFit.bonuses[0]}</span>
                  </div>
                )}
              </div>

              {/* Título & Descrição do Equilíbrio do Time */}
              <div>
                <h4 className="text-sm font-black text-slate-100 flex items-center gap-1.5 mb-1">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>{activeSquadStatus.statusTitle}</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  {activeSquadStatus.statusDescription}
                </p>
              </div>

              {/* Distribuição DISC do Time Montado */}
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Equilíbrio DISC do Time:
                </span>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] font-bold block" style={{ color: T.D.hex }}>
                      D (Execução)
                    </span>
                    <span className="text-xs font-black text-white font-mono">
                      {activeSquadStatus.percentages.D}%
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {activeSquadStatus.discCount.D} pessoa(s)
                    </span>
                  </div>

                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] font-bold block" style={{ color: T.I.hex }}>
                      I (Conexão)
                    </span>
                    <span className="text-xs font-black text-white font-mono">
                      {activeSquadStatus.percentages.I}%
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {activeSquadStatus.discCount.I} pessoa(s)
                    </span>
                  </div>

                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] font-bold block" style={{ color: T.S.hex }}>
                      S (Estabilidade)
                    </span>
                    <span className="text-xs font-black text-white font-mono">
                      {activeSquadStatus.percentages.S}%
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {activeSquadStatus.discCount.S} pessoa(s)
                    </span>
                  </div>

                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] font-bold block" style={{ color: T.C.hex }}>
                      C (Análise)
                    </span>
                    <span className="text-xs font-black text-white font-mono">
                      {activeSquadStatus.percentages.C}%
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {activeSquadStatus.discCount.C} pessoa(s)
                    </span>
                  </div>
                </div>
              </div>

              {/* Membros do Time com Ação de Definir Líder */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Integrantes do {activeSquad.name} (clique na 👑 para alternar o líder):
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeSquadMembers.map((m) => {
                    const styleMeta = T[m.primaryStyle] || T.D;
                    const isMemberLeader = activeSquad.leaderId === m.id;
                    return (
                      <div
                        key={m.id}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold border px-2 py-0.5 rounded-lg transition-colors ${
                          isMemberLeader
                            ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                            : 'bg-slate-900 border-slate-800 text-slate-200'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ background: styleMeta.hex }}
                        />
                        <span>{m.participantName.split(' ')[0]}</span>
                        <strong style={{ color: styleMeta.hex }} className="text-[10px]">
                          ({m.primaryStyle})
                        </strong>
                        <button
                          type="button"
                          onClick={() => handleSetLeader(isMemberLeader ? null : m.id)}
                          className={`p-0.5 rounded-md hover:bg-slate-800 transition-colors cursor-pointer ${
                            isMemberLeader ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400'
                          }`}
                          title={isMemberLeader ? 'Remover Liderança' : `Tornar ${m.participantName} Líder`}
                        >
                          <Crown className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pontos Fortes do Time */}
              {activeSquadStatus.strengths.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Pontos Fortes da Formação:</span>
                  </span>
                  <ul className="text-[11px] text-slate-300 space-y-1 pl-4 list-disc marker:text-emerald-500">
                    {activeSquadStatus.strengths.map((str, i) => (
                      <li key={i} className="leading-snug">
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pontos de Atenção / Gaps Comportamentais */}
              {activeSquadStatus.risks.length > 0 && (
                <div className="space-y-1.5 bg-rose-950/20 p-2.5 rounded-xl border border-rose-800/40">
                  <span className="text-[11px] font-bold text-rose-300 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Atenção &amp; O que Pode Faltar:</span>
                  </span>
                  <ul className="text-[11px] text-rose-200/90 space-y-1 pl-4 list-disc marker:text-rose-500">
                    {activeSquadStatus.risks.map((risk, i) => (
                      <li key={i} className="leading-snug">
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recomendação de Liderança */}
              <div className="text-[11px] text-indigo-200 bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-800/50 leading-relaxed">
                <strong className="text-indigo-300 block mb-0.5">Dica de Liderança:</strong>
                {activeSquadStatus.recommendation}
              </div>

              {/* Camadas Extras Compartilhadas no Time (Progressivo) */}
              {squadExtraInsights.length > 0 && (
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-sky-500/30 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Camadas Extras Compartilhadas no Time</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {squadExtraInsights.map((it, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-[10px]"
                      >
                        <div className="text-slate-400 font-semibold">{it.label}</div>
                        <div
                          className={`font-bold ${
                            it.tone === 'emerald'
                              ? 'text-emerald-300'
                              : it.tone === 'amber'
                              ? 'text-amber-300'
                              : 'text-sky-300'
                          }`}
                        >
                          {it.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Helper quando em Free Mode com menos de 2 membros selecionados */}
      {isFreeMode && activeSquadMembers.length < 2 && (
        <div className="absolute bottom-16 left-4 z-20 max-w-md bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-800 text-xs text-slate-300 flex items-center gap-2.5 shadow-lg">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            Clique nos colaboradores para incluí-los no{' '}
            <strong className="text-white">{activeSquad.name}</strong>. Selecione{' '}
            <strong className="text-indigo-400">2 ou mais pessoas</strong> para desbloquear a análise de equilíbrio do time.
            (Selecionados: {activeSquadMembers.length})
          </span>
        </div>
      )}

      {/* ── BARRA DE CONTROLES FLUTUANTE (ZOOM & RESET) ── */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/80 shadow-xl">
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          title="Aproximar (Zoom In)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          title="Afastar (Zoom Out)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetZoom}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          title="Reorganizar Layout / Resetar Zoom"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
