'use client';

import { useState } from 'react';
import { fieldClass, Panel, Title, ToolButton } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { useToast } from '@/components/ui/Toast';
import { actions, useStore, useTr } from '@/lib/store';

export default function Nomination() {
  const tr = useTr();
  const fmt = useFmt();
  const toast = useToast();
  const s = useStore()!;
  const empty = { name: '', relation: '', email: '', phone: '' };
  const [form, setForm] = useState(s.nominee ?? empty);

  const fields = [
    ['name', tr('Full name', 'पूरा नाम'), 'text'],
    ['relation', tr('Relationship', 'संबंध'), 'text'],
    ['email', 'Email', 'email'],
    ['phone', tr('Phone', 'फ़ोन'), 'tel'],
  ] as const;

  return (
    <>
      <Title title={tr('Nomination', 'नामांकन')} sub={tr('Name someone to exercise your data rights in case of death or incapacity (§14)', 'मृत्यु या असमर्थता की स्थिति में आपके अधिकारों हेतु किसी को नामित करें (§14)')} />
      <Panel title={s.nominee ? tr(`Current nominee: ${s.nominee.name} (saved ${fmt.date(s.nominee.savedAt)})`, `वर्तमान नामित: ${s.nominee.name} (${fmt.date(s.nominee.savedAt)})`) : tr('No nominee yet', 'अभी कोई नामित नहीं')}>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            actions.saveNominee({ name: form.name, relation: form.relation, email: form.email, phone: form.phone });
            toast(tr('Nominee saved', 'नामित व्यक्ति सहेजा गया'));
          }}
        >
          {fields.map(([key, label, type]) => (
            <label key={key} className="grid gap-1 text-xs font-semibold text-text-2">
              {label}
              <input required type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={fieldClass} />
            </label>
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <ToolButton primary type="submit">
              {tr('Save nominee', 'सहेजें')}
            </ToolButton>
            {s.nominee && (
              <ToolButton
                onClick={() => {
                  actions.saveNominee(null);
                  setForm(empty);
                }}
              >
                {tr('Remove', 'हटाएँ')}
              </ToolButton>
            )}
          </div>
        </form>
      </Panel>
    </>
  );
}
