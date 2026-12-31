import { CompletedTestRecord } from '../../types/auth';
import { IanNavigationContext } from './types';

export interface IanLiveSectionState {
  activeReportTestId?: string;
  activeReportTitle?: string;
  activeReportSectionId?: string;
  activeReportSectionTitle?: string;
}

export interface IanLiveDashboardBridge {
  source?: 'personal' | 'company' | 'admin' | 'offers' | 'report_center';
  navigationContext?: IanNavigationContext;
  onViewReport?: (
    record: CompletedTestRecord,
    options?: { initialTab?: string; openComplete?: boolean }
  ) => void;
  onOpenPdi?: (record?: CompletedTestRecord) => void;
  onOpenArea?: (areaId: string) => void;
  onLaunchTest?: (testId: string) => void;
  onOpenMyResults?: () => void;
  onOpenOffers?: (highlightTestId?: string) => void;
  onNavigateSection?: (sectionId: string) => void;
  onOpenCompanyTestsLinks?: () => void;
  onOpenReportCenter?: () => void;
  onOpenProfile360?: () => void;
}

interface IanActiveContextSnapshot {
  section: IanLiveSectionState;
  bridge: IanLiveDashboardBridge | null;
}

let currentState: IanActiveContextSnapshot = {
  section: {},
  bridge: null,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

export function setActiveReportSection(section: IanLiveSectionState): void {
  const prev = currentState.section;
  if (
    prev.activeReportTestId === section.activeReportTestId &&
    prev.activeReportTitle === section.activeReportTitle &&
    prev.activeReportSectionId === section.activeReportSectionId &&
    prev.activeReportSectionTitle === section.activeReportSectionTitle
  ) {
    return;
  }
  currentState = { ...currentState, section };
  emit();
}

export function clearActiveReportSection(matchTestId?: string): void {
  if (
    matchTestId &&
    currentState.section.activeReportTestId &&
    currentState.section.activeReportTestId !== matchTestId
  ) {
    return;
  }
  if (!currentState.section.activeReportTestId && !currentState.section.activeReportSectionId) {
    return;
  }
  currentState = { ...currentState, section: {} };
  emit();
}

export function registerIanLiveBridge(bridge: IanLiveDashboardBridge | null): void {
  currentState = { ...currentState, bridge };
  emit();
}

export function clearIanLiveBridge(source: IanLiveDashboardBridge['source']): void {
  if (currentState.bridge?.source === source) {
    currentState = { ...currentState, bridge: null };
    emit();
  }
}

export function getIanActiveContextState(): IanActiveContextSnapshot {
  return currentState;
}

export function subscribeIanActiveContext(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
