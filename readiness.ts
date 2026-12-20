// Extracted from HousingOps. Types are narrowed to the fields used here.
export type RoleKey = 'admin'|'supervisor'|'operations'|'ra'|'vendor_coordinator';
type KnowledgeDomain = 'inventory'|'readiness'|'checkout'|'inspections'|'issues'|'tasks'|'vendors'|'history';
type BuildingReadinessBoardEntry = {summary: {
  totalUnits:number; blockerCount:number; openIssueCount:number;
  statusCounts:Record<'Ready'|'Provisionally Ready'|'Not Inspected',number>
}};
type PortfolioReadinessTotals = Record<'totalBuildings'|'totalUnits'|'readyUnits'|'blockerCount'|'openIssueCount'|'notInspectedUnits',number>;
type KnowledgeAnswer = {intentLabel:string;deterministicAnswer:string;
 facts:{metric:string;value:number;totalUnits:number;provenance:string[]};
 citations:{label:string;href:string}[]};

export type RolePermissions = {
  canAccessAdministration: boolean;
  canCreateOperationalRecords: boolean; // inspections, issues, tasks
  canEditInventory: boolean; // rename/deactivate/restore Building & UnitRoom records
};

export const rolePermissions: Record<RoleKey, RolePermissions> = {
  ra: { canAccessAdministration: false, canCreateOperationalRecords: true, canEditInventory: false },
  operations: { canAccessAdministration: false, canCreateOperationalRecords: true, canEditInventory: false },
  supervisor: { canAccessAdministration: true, canCreateOperationalRecords: true, canEditInventory: false },
  admin: { canAccessAdministration: true, canCreateOperationalRecords: true, canEditInventory: true },
  vendor_coordinator: { canAccessAdministration: false, canCreateOperationalRecords: false, canEditInventory: false },
};

export function getRolePermissions(roleKey: RoleKey | undefined | null) {
  if (!roleKey) return null;
  return rolePermissions[roleKey];
}

const DOMAIN_ACCESS: Record<KnowledgeDomain, readonly RoleKey[]> = {
  inventory: ["admin", "supervisor", "operations", "ra"],
  readiness: ["admin", "supervisor", "operations", "ra"],
  checkout: ["admin", "supervisor", "operations", "ra"],
  inspections: ["admin", "supervisor", "operations", "ra"],
  issues: ["admin", "supervisor", "operations", "ra", "vendor_coordinator"],
  tasks: ["admin", "supervisor", "operations", "ra", "vendor_coordinator"],
  vendors: ["admin", "supervisor", "operations", "ra", "vendor_coordinator"],
  history: ["admin", "supervisor"],
};

export function canAccessDomain(roleKey: RoleKey | undefined | null, domain: KnowledgeDomain): boolean {
  if (!roleKey) return false;
  return DOMAIN_ACCESS[domain].includes(roleKey);
}

export function canAccessAllDomains(roleKey: RoleKey | undefined | null, domains: KnowledgeDomain[]): boolean {
  return domains.every((domain) => canAccessDomain(roleKey, domain));
}

export function getPortfolioReadinessTotals(
  board: BuildingReadinessBoardEntry[],
): PortfolioReadinessTotals {
  return board.reduce<PortfolioReadinessTotals>(
    (totals, entry) => {
      totals.totalUnits += entry.summary.totalUnits;
      totals.readyUnits +=
        entry.summary.statusCounts.Ready + entry.summary.statusCounts["Provisionally Ready"];
      totals.blockerCount += entry.summary.blockerCount;
      totals.openIssueCount += entry.summary.openIssueCount;
      totals.notInspectedUnits += entry.summary.statusCounts["Not Inspected"];
      return totals;
    },
    {
      totalBuildings: board.length,
      totalUnits: 0,
      readyUnits: 0,
      blockerCount: 0,
      openIssueCount: 0,
      notInspectedUnits: 0,
    },
  );
}


export function readyCount(board: BuildingReadinessBoardEntry[]): KnowledgeAnswer {
  const totals = getPortfolioReadinessTotals(board);

  return {
    intentLabel: "readiness.ready_count",
    deterministicAnswer: `${totals.readyUnits} of ${totals.totalUnits} unit${totals.totalUnits === 1 ? "" : "s"} are currently Ready or Provisionally Ready.`,
    facts: { metric: "ready_units", value: totals.readyUnits, totalUnits: totals.totalUnits, provenance: ["readiness"] },
    citations: [{ label: "Units workspace", href: "/units" }],
  };
}

export function blockedCount(board: BuildingReadinessBoardEntry[]): KnowledgeAnswer {
  const totals = getPortfolioReadinessTotals(board);

  return {
    intentLabel: "readiness.blocked_count",
    deterministicAnswer: `${totals.blockerCount} unit${totals.blockerCount === 1 ? " is" : "s are"} currently blocked (Needs Work or Reinspection Required), out of ${totals.totalUnits} total.`,
    facts: { metric: "blocked_units", value: totals.blockerCount, totalUnits: totals.totalUnits, provenance: ["readiness"] },
    citations: [{ label: "Units workspace", href: "/units" }],
  };
}


// Demo adapter. Require both checks before producing a response.
export function answer(role:RoleKey|null, intent:'ready'|'blocked', board:BuildingReadinessBoardEntry[]) {
  if (!getRolePermissions(role)?.canAccessAdministration || !canAccessDomain(role,'readiness')) return null;
  return intent === 'ready' ? readyCount(board) : blockedCount(board);
}

