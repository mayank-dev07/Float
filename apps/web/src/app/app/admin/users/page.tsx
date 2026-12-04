'use client';

import { Download, Plus, UserCheck, UserCog, Users, UserX } from 'lucide-react';
import { useState } from 'react';
import { fieldClass, List, Panel, Pick, Pill, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { useToast } from '@/components/ui/Toast';
import { useMe } from '@/lib/auth';
import { actions, downloadCsv, useStore, useTr, type UserRole } from '@/lib/store';

export default function AccessControl() {
  const tr = useTr();
  const fmt = useFmt();
  const toast = useToast();
  const s = useStore()!;
  const { data: me } = useMe();
  const [filter, setFilter] = useState('ALL');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('CXO');

  const roles: [UserRole, string][] = [
    ['ADMIN', tr('Admin', 'प्रशासक')],
    ['CXO', tr('CXO', 'सीएक्सओ')],
    ['GRIEVANCE_OFFICER', tr('Grievance Officer', 'शिकायत अधिकारी')],
    ['DATA_PROCESSOR', tr('Data Processor', 'डेटा प्रोसेसर')],
  ];
  const rows = s.users.filter((u) => filter === 'ALL' || u.role === filter);
  const actor = me!.name;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (s.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      toast(tr('That email already exists', 'यह ईमेल पहले से मौजूद है'));
      return;
    }
    actions.addUser(actor, { name: name.trim(), email: email.trim(), role });
    setName('');
    setEmail('');
    setAdding(false);
    toast(tr('User added', 'उपयोगकर्ता जोड़ा गया'));
  };

  return (
    <>
      <Title title={tr('Access control', 'पहुँच नियंत्रण')} sub={tr('Add, deactivate or change access for internal personnel', 'आंतरिक कर्मियों की पहुँच जोड़ें, बंद करें या बदलें')} />
      <Stats>
        <Stat icon={Users} label={tr('Total personnel', 'कुल कर्मी')} value={s.users.length} hint={tr('All roles', 'सभी भूमिकाएँ')} />
        <Stat icon={UserCheck} label={tr('Active', 'सक्रिय')} value={s.users.filter((u) => u.active).length} hint={tr('Access enabled', 'पहुँच चालू')} />
        <Stat icon={UserX} label={tr('Deactivated', 'निष्क्रिय')} value={s.users.filter((u) => !u.active).length} hint={tr('Access removed', 'पहुँच हटाई गई')} />
        <Stat icon={UserCog} label={tr('Grievance Officers', 'शिकायत अधिकारी')} value={s.users.filter((u) => u.role === 'GRIEVANCE_OFFICER').length} hint={tr('Handle requests', 'अनुरोध संभालते हैं')} />
      </Stats>
      <Toolbar>
        <Pick label={tr('Filter by role', 'भूमिका से छानें')} value={filter} onChange={setFilter} options={[['ALL', tr('All roles', 'सभी भूमिकाएँ')], ...roles]} />
        <ToolButton icon={Download} onClick={() => downloadCsv('personnel.csv', [['Name', 'Email', 'Role', 'Active'], ...rows.map((u) => [u.name, u.email, u.role, u.active ? 'yes' : 'no'])])}>
          {tr('Export CSV', 'CSV निर्यात')}
        </ToolButton>
        <ToolButton primary icon={Plus} onClick={() => setAdding(!adding)}>
          {tr('New user', 'नया उपयोगकर्ता')}
        </ToolButton>
      </Toolbar>
      {adding && (
        <Panel title={tr('New user', 'नया उपयोगकर्ता')}>
          <form onSubmit={add} className="flex flex-wrap gap-2">
            <input required pattern=".*\S.*" aria-label={tr('Name', 'नाम')} placeholder={tr('Name', 'नाम')} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
            <input required type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
            <Pick label={tr('Role', 'भूमिका')} value={role} onChange={(v) => setRole(v as UserRole)} options={roles} />
            <ToolButton primary type="submit">{tr('Add', 'जोड़ें')}</ToolButton>
          </form>
        </Panel>
      )}
      <List empty={tr('No users', 'कोई उपयोगकर्ता नहीं')}>
        {rows.map((u) => (
          <Row
            key={u.id}
            cells={[
              <span key="n" className="font-semibold">{u.name}</span>,
              <span key="e" className="text-text-2">{u.email}</span>,
              roles.find(([v]) => v === u.role)![1],
              <Pill key="s" tone={u.active ? 'good' : 'bad'}>{u.active ? tr('Active', 'सक्रिय') : tr('Deactivated', 'निष्क्रिय')}</Pill>,
            ]}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-muted">
                {tr('Last login', 'पिछला लॉगिन')}: {u.lastLoginAt ? fmt.time(u.lastLoginAt) : tr('never', 'कभी नहीं')}
              </span>
              {u.email === me!.email ? (
                <span className="text-xs text-muted">{tr('You cannot change your own access.', 'आप अपनी पहुँच नहीं बदल सकते।')}</span>
              ) : (
                <>
                  <Pick label={tr('Change role', 'भूमिका बदलें')} value={u.role} onChange={(v) => actions.setUserRole(actor, u.id, v as UserRole)} options={roles} />
                  <ToolButton onClick={() => actions.toggleUser(actor, u.id)}>{u.active ? tr('Deactivate', 'निष्क्रिय करें') : tr('Reactivate', 'फिर सक्रिय करें')}</ToolButton>
                </>
              )}
            </div>
          </Row>
        ))}
      </List>
    </>
  );
}
