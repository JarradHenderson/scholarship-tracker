import { useEffect, useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Grid } from '@astryxdesign/core/Grid';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { DateInput } from '@astryxdesign/core/DateInput';
import { Selector } from '@astryxdesign/core/Selector';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { FileInput } from '@astryxdesign/core/FileInput';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { CONFIG } from '../lib/config.js';
import { DEMO, call, uploadProof, proofUrl } from '../lib/api.js';
import { STATUSES, SUBMITTED, yes } from '../lib/ledger.js';
import { useStore } from '../store.js';
import { cols } from '../styles.js';

export function Dialogs({ dialog }) {
  const { close, toast } = useStore();
  const kind = dialog?.kind;
  const item = dialog?.item;

  useEffect(() => {
    if (kind !== 'viewProof') return;
    close();
    proofUrl(item).then((url) => {
      if (url) window.open(url, '_blank', 'noopener');
      else if (DEMO) toast('Sample proof files are placeholders in demo mode.');
    }).catch((e) => toast(e.message, 'error'));
  }, [kind, item, close, toast]);

  if (!dialog || kind === 'viewProof') return null;
  const onOpenChange = (v) => { if (!v) close(); };
  const Body = { edit: ScholarshipForm, new: ScholarshipForm, proof: ProofForm, won: WonForm, sendBack: NoteForm, declineWin: NoteForm }[kind];
  return (
    <Dialog isOpen onOpenChange={onOpenChange} purpose="form" width={kind === 'edit' || kind === 'new' ? 560 : 440}>
      <Body kind={kind} item={item} onOpenChange={onOpenChange} />
    </Dialog>
  );
}

function Actions({ children }) {
  return <HStack gap={2} hAlign="end" align="center" paddingBlockStart={2}>{children}</HStack>;
}

function ScholarshipForm({ kind, item, onOpenChange }) {
  const { run, close, open, isAdmin } = useStore();
  const s = item || {};
  const [f, setF] = useState({
    name: s.name || '', sponsor: s.sponsor || '', amount: s.amount ? String(s.amount) : '', deadline: String(s.deadline || '').slice(0, 10) || undefined,
    status: s.status || 'Researching', url: s.url || '', requirements: s.requirements || '', local: yes(s.local), awardAmount: s.awardAmount ? String(s.awardAmount) : '', notes: s.notes || '',
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const id = kind === 'edit' ? s.id : null;
  const statusOptions = STATUSES.map((x) => ({ value: x, label: x, disabled: SUBMITTED.includes(x) && !s.proofKey }));

  const save = (e) => {
    e.preventDefault();
    if (!f.name) return;
    const body = { ...f, deadline: f.deadline || '', local: f.local ? 'yes' : 'no' };
    close();
    run(() => (id ? call('PATCH', `/scholarships/${id}`, body) : call('POST', '/scholarships', body)), id ? 'Saved.' : 'Added to your list.');
  };
  const remove = () => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    close();
    run(() => call('DELETE', `/scholarships/${id}`), 'Deleted.');
  };

  return (
    <form onSubmit={save}>
      <VStack gap={4}>
        <DialogHeader title={id ? s.name : 'Add a scholarship'} onOpenChange={onOpenChange} />
        {s.fetchNote && <Banner status="info" title={s.fetchNote} />}
        <FormLayout>
          <TextInput label="Name" isRequired value={f.name} onChange={set('name')} />
          <Grid columns={{ minWidth: 200 }} gap={3}>
            <TextInput label="Sponsor" value={f.sponsor} onChange={set('sponsor')} />
            <TextInput label="Amount ($)" inputMode="decimal" value={f.amount} onChange={set('amount')} />
            <DateInput label="Deadline" value={f.deadline} onChange={set('deadline')} hasClear />
            <Selector label="Status" value={f.status} onChange={(v) => v && setF({ ...f, status: v })} options={statusOptions} />
          </Grid>
          <TextInput label="Link" type="url" value={f.url} onChange={set('url')} />
          <TextInput label="Requirements" value={f.requirements} onChange={set('requirements')} placeholder="essay, transcript, recommendation" />
          <CheckboxInput label="Local scholarship" value={f.local} onChange={set('local')} />
          {s.status === 'Won' && <TextInput label="Award received ($)" inputMode="decimal" value={f.awardAmount} onChange={set('awardAmount')} />}
          <TextArea label="Notes" rows={2} value={f.notes} onChange={set('notes')} />
        </FormLayout>
        {!s.proofKey && id && <Text type="supporting" color="secondary">To mark it Submitted, upload proof first.</Text>}
        <Actions>
          {id && (isAdmin || s.approval !== 'Approved') && <Button variant="destructive" label="Delete" onClick={remove} />}
          <HStack xstyle={cols.grow} />
          {id && <Button label={s.proofKey ? 'Replace proof' : 'Upload proof'} onClick={() => open('proof', s)} />}
          <Button type="submit" variant="primary" label="Save" />
        </Actions>
      </VStack>
    </form>
  );
}

function ProofForm({ item, onOpenChange }) {
  const { run, close, toast } = useStore();
  const [file, setFile] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const f = Array.isArray(file) ? file[0] : file;
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) { toast('Please keep proof files under 15 MB.', 'error'); return; }
    close();
    run(() => uploadProof(item.id, f), 'Proof uploaded. Waiting for a parent to approve.');
  };
  return (
    <form onSubmit={save}>
      <VStack gap={4}>
        <DialogHeader title="Proof of submission" subtitle={item.name} onOpenChange={onOpenChange} />
        <Text color="secondary">Upload a screenshot, confirmation email or PDF that shows the application went in. A parent approves it, then the dress goes in your closet.</Text>
        <FileInput label="Proof file" value={file} onChange={setFile} accept="image/*,application/pdf,.eml,.msg" maxSize={15 * 1024 * 1024} />
        <Actions><Button type="submit" variant="primary" label="Upload" isDisabled={!file} /></Actions>
      </VStack>
    </form>
  );
}

function WonForm({ item, onOpenChange }) {
  const { run, close, isAdmin, confetti } = useStore();
  const [award, setAward] = useState(String(item.awardAmount || item.amount || ''));
  const save = async (e) => {
    e.preventDefault();
    close();
    await run(() => call('PATCH', `/scholarships/${item.id}`, { status: 'Won', awardAmount: award }), isAdmin ? 'Win confirmed. The award counts toward the goal.' : 'Congratulations! Sent to Mom and Dad to confirm.');
    confetti();
  };
  return (
    <form onSubmit={save}>
      <VStack gap={4}>
        <DialogHeader title="She won!" subtitle={item.name} onOpenChange={onOpenChange} />
        <TextInput label="Award amount received ($)" inputMode="decimal" isRequired value={award} onChange={setAward} />
        <Actions><Button type="submit" variant="primary" label="Mark as won" /></Actions>
      </VStack>
    </form>
  );
}

function NoteForm({ kind, item, onOpenChange }) {
  const { run, close } = useStore();
  const [note, setNote] = useState('');
  const isWin = kind === 'declineWin';
  const save = (e) => {
    e.preventDefault();
    if (!note) return;
    close();
    run(() => call('PATCH', `/scholarships/${item.id}`, isWin ? { winConfirm: 'Declined', winNote: note } : { approval: 'Rejected', approvalNote: note }), 'Sent back with your note.');
  };
  return (
    <form onSubmit={save}>
      <VStack gap={4}>
        <DialogHeader title={isWin ? 'Not confirmed yet' : 'Send back'} subtitle={item.name} onOpenChange={onOpenChange} />
        <Text color="secondary">
          {isWin
            ? `Tell ${CONFIG.studentName} what you need to confirm this win, like the award letter. The status goes back to ${item.finalistAt ? 'Finalist' : 'Submitted'} until she reports it again.`
            : `Tell ${CONFIG.studentName} what to fix. The gift does not count until a new proof is approved.`}
        </Text>
        <TextArea label="Note" isRequired rows={3} value={note} onChange={setNote}
          placeholder={isWin ? 'Please upload the award letter or email.' : "Screenshot doesn't show the confirmation number."} />
        <Actions><Button type="submit" variant="primary" label={isWin ? 'Send note' : 'Send back'} /></Actions>
      </VStack>
    </form>
  );
}
