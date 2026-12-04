'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { fieldClass, List, Pill, Row, Title, ToolButton } from '@/components/dash/kit';
import { actions, useStore, useTr } from '@/lib/store';

export default function VerificationWorkflow() {
  const tr = useTr();
  const s = useStore()!;
  const [label, setLabel] = useState('');

  return (
    <>
      <Title title={tr('Identity verification workflow', 'पहचान सत्यापन प्रक्रिया')} sub={tr('Steps to complete before fulfilling access or erasure requests', 'पहुँच या मिटाने के अनुरोध से पहले के चरण')} />
      <form
        className="flex flex-wrap justify-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!label.trim()) return;
          actions.addStep(label.trim());
          setLabel('');
        }}
      >
        <input aria-label={tr('New step', 'नया चरण')} placeholder={tr('New verification step', 'नया सत्यापन चरण')} value={label} onChange={(e) => setLabel(e.target.value)} className={`${fieldClass} min-w-64`} />
        <ToolButton primary icon={Plus} type="submit" disabled={!label.trim()}>
          {tr('Add step', 'चरण जोड़ें')}
        </ToolButton>
      </form>
      <List empty={tr('No steps', 'कोई चरण नहीं')}>
        {s.verifySteps.map((v, i) => (
          <Row
            key={v.id}
            cells={[
              <span key="l" className="font-semibold">
                {i + 1}. {v.label}
              </span>,
              <Pill key="r" tone={v.required ? 'gold' : 'quiet'}>{v.required ? tr('Required', 'अनिवार्य') : tr('Optional', 'वैकल्पिक')}</Pill>,
              <ToolButton key="t" onClick={() => actions.toggleStepRequired(v.id)}>
                {v.required ? tr('Make optional', 'वैकल्पिक करें') : tr('Make required', 'अनिवार्य करें')}
              </ToolButton>,
            ]}
          />
        ))}
      </List>
    </>
  );
}
