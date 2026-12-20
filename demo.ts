import { answer } from './readiness.ts';

// Synthetic building summaries. Multiple issues may affect one unit.
export const board = [
  {summary:{totalUnits:10,blockerCount:2,openIssueCount:5,
    statusCounts:{Ready:6,'Provisionally Ready':1,'Not Inspected':1}}},
  {summary:{totalUnits:5,blockerCount:1,openIssueCount:1,
    statusCounts:{Ready:3,'Provisionally Ready':1,'Not Inspected':0}}}
];

if (import.meta.main) {
  console.log(answer('supervisor','ready',board));
  console.log(answer('admin','blocked',board));
  console.log('RA request:',answer('ra','ready',board) ?? 'Access denied');
}
