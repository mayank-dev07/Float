'use client';

import { Download, Printer } from 'lucide-react';
import { Panel, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { downloadCsv, isOpen, isOverdue, requestsCsv, useStore, useTr } from '@/lib/store';

export default function Reports() {
  const tr = useTr();
  const fmt = useFmt();
  const s = useStore()!;
  const summary: [string, number][] = [
    [tr('Active consents', 'सक्रिय सहमतियाँ'), s.consents.filter((c) => c.granted).length],
    [tr('Withdrawn consents', 'वापस ली गई सहमतियाँ'), s.consents.filter((c) => !c.granted).length],
    [tr('Requests received', 'प्राप्त अनुरोध'), s.requests.length],
    [tr('Requests open', 'खुले अनुरोध'), s.requests.filter(isOpen).length],
    [tr('Requests resolved', 'निपटाए गए अनुरोध'), s.requests.filter((r) => !isOpen(r)).length],
    [tr('SLA breaches', 'SLA उल्लंघन'), s.requests.filter(isOverdue).length],
    [tr('Published notice versions', 'प्रकाशित सूचना संस्करण'), s.notices.filter((n) => n.status === 'PUBLISHED').length],
  ];

  return (
    <>
      <Title title={tr('Regulatory reports', 'नियामक रिपोर्ट')} sub={tr('Compliance summary for board review or the Data Protection Board', 'बोर्ड समीक्षा या डेटा संरक्षण बोर्ड के लिए सारांश')} />
      <Toolbar>
        <ToolButton icon={Download} onClick={() => downloadCsv('compliance-summary.csv', [['Metric', 'Value'], ...summary])}>
          {tr('Summary CSV', 'सारांश CSV')}
        </ToolButton>
        <ToolButton icon={Download} onClick={() => downloadCsv('dsr-register.csv', requestsCsv(s.requests))}>
          {tr('Request register CSV', 'अनुरोध रजिस्टर CSV')}
        </ToolButton>
        <ToolButton primary icon={Printer} onClick={() => window.print()}>
          {tr('Save as PDF', 'PDF सहेजें')}
        </ToolButton>
      </Toolbar>
      <Panel title={`Acme Retail Pvt Ltd · ${fmt.date(new Date().toISOString())}`}>
        <table className="w-full text-sm">
          <tbody>
            {summary.map(([label, value]) => (
              <tr key={label} className="border-b border-[var(--line)]">
                <th scope="row" className="py-3 text-left font-medium text-text-2">{label}</th>
                <td className="py-3 text-right font-semibold tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-muted">{tr('Dummy data for demonstration. Not a regulatory submission.', 'प्रदर्शन के लिए नकली डेटा। यह नियामक प्रस्तुति नहीं है।')}</p>
      </Panel>
    </>
  );
}
