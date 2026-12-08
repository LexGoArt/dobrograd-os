// Order "Planning, Cost Control and Reporting Regulations" (Е10, 07.12.2026) -> en data.
// English twin of uk.mjs: the same operations on src/data/en and src/i18n/en.json, texts in English.
// Codes (БА, ФП, НР, ЗВ, ПВ, УА, ДК, Е10, Б1...), slugs, groups, icons, boss, related/docs arrays stay as in uk.
// Run: git checkout -- src/data/en && node scripts/order-2026-12/en.mjs
// (data files: only on the HEAD state; src/i18n/en.json: idempotent, whole values are assigned).
import fs from 'node:fs';
import { at, set, mustHave, renumber, calendarToDocA } from './lib.mjs';

const R = (f) => JSON.parse(fs.readFileSync(`src/data/en/${f}.json`, 'utf8'));
const W = (f, j) => fs.writeFileSync(`src/data/en/${f}.json`, JSON.stringify(j, null, 1));
const docs = R('docs'), roles = R('roles'), cal = R('calendar'), procs = R('processes'),
  reg = R('regulation'), checks = R('checklists'), kernel = R('kernel'), dict = R('dict');
const ui = JSON.parse(fs.readFileSync('src/i18n/en.json', 'utf8'));

const ED = 'Executive Director (or the person acting in that role)';
const doc = (i) => { const d = docs.find((x) => x.index === i); if (!d) throw new Error('no doc ' + i); return d; };
const role = (s) => { const r = roles.find((x) => x.slug === s); if (!r) throw new Error('no role ' + s); return r; };
// Replace a sentence inside a longer text; throw if it is not there.
const repl = (s, from, to, where) => { mustHave(s, from, where); return s.replace(from, to); };

/* ================= 1. Monthly cycle (process) ================= */
const mc = procs.find((p) => p.slug === 'monthly-cycle');
mc.lead = 'The main rhythm of site work: daily fact-tracking, work orders every Tuesday, volumes by the 22nd, plan by the 25th, budget by the 30th/31st, act by the 5th, reconciliation by the 10th.';
mc.steps = [
  { num: '1', day: 'by the 22nd', who: 'Site Manager / Site Foreman',
    what: 'Submits to the Cost Engineer the work volumes for the next month (БА: list of works and volumes, without cost) and the works schedule (Б2)',
    ifnot: 'Volumes and schedule not submitted by the 22nd - the month is not funded' },
  { num: '2', day: 'by the 25th', who: 'Cost Engineer',
    what: `Prepares the work plan (Б1) with cost, materials, machinery, cost item codes and facility codes; on the 25th forwards Б1 and Б2 to the Finance Department. Approved by the ${ED}`,
    ifnot: 'Without an approved plan the month is not funded, materials are not ordered' },
  { num: '3', day: 'by the 30th/31st', who: 'Finance Department',
    what: 'Prepares the overall budget (financial plan, ФП) for the next month; approved by the General Director, Site Managers receive their limits for information',
    ifnot: 'An expense not provided for in the financial plan is not paid' },
  { num: '4', day: 'by the 2nd–3rd', who: 'Site Manager',
    what: 'Submits to the Cost Engineer the documents for the past month: by the 2nd - the last work orders (НР), machinery timesheet (В5), fuel report (ПВ); by the 3rd - the reporting package (Б3)',
    ifnot: 'One missing document - the package is not accepted' },
  { num: '5', day: 'by the 5th', who: 'Cost Engineer',
    what: 'Prepares the management act (УА) for the past month with a plan/actual block; approved by the General Director, copy - to the Finance Department',
    ifnot: 'Without the УА, the plan/actual reconciliation and payment for the month are not confirmed' },
  { num: '6', day: 'by the 10th', who: 'PTD; Cost Control Specialist',
    what: 'PTD forwards the technical verification note (Е3) to the Head of CS and updates the cumulative works register (Г5); the Cost Control Specialist reconciles plan/actual by codes based on the УА and ФП and reports to the General Director',
    ifnot: 'Without the note, payment for the month is not confirmed' },
  { num: '7', day: 'after', who: 'Head of CS + Finance Department',
    what: 'Head of CS approves the certificates, the Finance Department pays within the financial plan', ifnot: '' },
];
mc.rhythm.weekly = [
  'Tuesday by 13:00 - the Site Foreman submits material requests (В1) to the Procurement Dept, only within the approved plan',
  'Tuesday by the end of the working day - the Site Manager / Site Foreman submits work orders (НР) to the Cost Engineer; the Cost Engineer checks only the composition and volumes of works',
  'Wednesday by 16:00 - the Site Manager / Site Foreman submits the checked work orders together with the expense request (ЗВ) to the Finance Department; the Cost Engineer does not forward work orders to the Finance Department',
  'The Finance Department compiles the general payment register within the financial plan. Work orders not checked by the Cost Engineer are not included in the register; the last work orders for the month - by the 2nd',
  ...mc.rhythm.weekly,
];
mustHave(mc.errors[0], 'by the 25th');
mc.errors[0] = 'Volumes and schedule not submitted by the 22nd - the month is not funded';
mc.errors.splice(1, 0, 'Works without an approved (additional) estimate - not included in work orders, certificates or payment');
mc.docs = ['БА', 'Б2', 'Б1', 'ФП', 'В1', 'НР', 'ЗВ', 'Б3', 'В5', 'ПВ', 'УА', 'Е3', 'Г5', 'Е10'];

/* ================= 2. Payment path: second branch ================= */
const pay = procs.find((p) => p.slug === 'payment');
pay.branch = {
  title: 'Weekly branch: work orders',
  lead: 'Alongside the monthly branch (package → verification note → Head of CS → payment), the work order branch runs every week.',
  steps: [
    { num: '1', day: 'Tuesday', who: 'Site Manager', what: 'Submits work orders (НР) to the Cost Engineer by the end of the working day', ifnot: '' },
    { num: '2', day: 'Tuesday', who: 'Cost Engineer', what: 'Checks only the composition and volumes of works in the work order; does not forward work orders to the Finance Department', ifnot: 'Work orders not checked by the Cost Engineer are not included in the register' },
    { num: '3', day: 'Wednesday by 16:00', who: 'Site Manager', what: 'Submits the checked work orders (НР) together with the expense request (ЗВ) to the Finance Department', ifnot: '' },
    { num: '4', day: 'after', who: 'Finance Department', what: 'Enters them into the general register and pays within the financial plan (ФП)', ifnot: 'An expense outside the financial plan - only by a separate decision of the General Director' },
  ],
};
pay.stops.push('No approved ДК for additional works', 'The expense is not provided for in the financial plan (ФП)');
pay.docs.push('НР', 'ЗВ', 'ФП', 'ДК');

/* ================= 3. Calendar ================= */
const [daily, weekly, monthly, onEvent] = cal.sections;
mustHave(weekly.rhythm, 'WEEKLY');
weekly.rhythm = 'WEEKLY (TUESDAY, WEDNESDAY, FRIDAY)';
weekly.items.unshift(
  { num: '', what: 'Material requests - only within the approved plan', from: 'Foreman', to: 'Procurement Dept', term: 'Tuesday by 13:00', form: 'В1', sanction: 'A request above the plan is not executed - only via a plan adjustment' },
  { num: '', what: 'Work orders for checking the composition and volumes of works', from: 'Site Manager / Foreman', to: 'Cost Engineer', term: 'Tuesday, by the end of the working day', form: 'НР', sanction: 'Work orders not checked by the Cost Engineer are not included in the register' },
  { num: '', what: 'Checked work orders + expense request (general payment register)', from: 'Site Manager / Foreman', to: 'Finance Department', term: 'Wednesday by 16:00', form: 'НР, ЗВ', sanction: 'Not submitted by 16:00 - payment moves to the following week' },
);
monthly.items = [
  { num: '', what: 'Volumes and schedule for the next month', from: 'Site Manager', to: 'Cost Engineer', term: 'by the 22nd', form: 'БА, Б2', sanction: 'Volumes and schedule not submitted by the 22nd - the month is not financed' },
  { num: '', what: `Work plan with cost, cost item codes and facility codes; approved by the ${ED}`, from: 'Cost Engineer', to: 'Finance Department', term: 'by the 25th', form: 'Б1, Б2', sanction: 'No approved plan - the month is not financed, materials are not ordered' },
  { num: '', what: 'Overall budget (financial plan) for the next month; approved by the General Director', from: 'Finance Department', to: 'General Director; Site Managers - for information (limits)', term: 'by the 30th/31st', form: 'ФП', sanction: 'An expense outside the financial plan is not paid' },
  { num: '', what: 'Last work orders for the month, machinery timesheet for the month allocated by facility, fuel report with receipts', from: 'Site Manager', to: 'Cost Engineer', term: 'by the 2nd', form: 'НР, В5, ПВ', sanction: 'Work orders, machinery and fuel without documents are not closed in the month' },
  { num: '', what: 'Reporting package: delivery notes, subcontractor and service certificates, other expenses, as-built documentation', from: 'Site Manager', to: 'Cost Engineer (copy - PTD)', term: 'by the 3rd', form: 'Б3', sanction: 'If one document or signature is missing, the package is not accepted and payment is not considered' },
  { num: '', what: 'Management act for the past month with a plan/actual block', from: 'Cost Engineer', to: 'General Director, Finance Department', term: 'by the 5th', form: 'УА', sanction: 'Without the УА, the plan/actual reconciliation and payment for the month are not confirmed' },
  monthly.items.find((x) => x.form === 'note' || /Technical Verification Note/.test(x.what)),
  { num: '', what: 'Plan/actual reconciliation by cost item and facility codes (based on the УА and ФП)', from: 'Cost Control Specialist', to: 'General Director', term: 'by the 10th', form: 'register', sanction: 'An unexplained variance blocks payments under that line item' },
  { ...monthly.items.find((x) => x.form === 'Г5'), what: 'Cumulative Works Register update (data source - the УА for the past month)' },
];
if (monthly.items.some((x) => !x)) throw new Error('monthly: lost item');
monthly.note = 'Payment chain: documents (by the 2nd-3rd) → УА (by the 5th) → Technical Verification Note and plan/actual reconciliation (by the 10th) → approval by Head of CS → payment within the financial plan. Work orders - weekly: Tuesday to the Cost Engineer, Wednesday to the Finance Department.';
const g1 = onEvent.items.find((x) => x.form === 'Г1');
g1.what = 'Change Request (unforeseen works, change in budget / timeline / project) + additional estimate ДК within 3 business days, approval by the General Director';
g1.form = 'Г1, ДК';
g1.sanction = 'Works without an approved ДК are unauthorized and not paid';
onEvent.items.splice(onEvent.items.indexOf(g1) + 1, 0,
  { num: '', what: 'Additional estimate for emergency works (after verbal permission from the General Director)', from: 'Cost Engineer', to: 'General Director', term: '2 business days', form: 'ДК', sanction: 'Without a ДК, emergency works are not paid' });
renumber(cal.sections);
calendarToDocA(cal, doc('А'));

/* ================= 4. Documents and forms ================= */
const b1 = doc('Б1');
Object.assign(b1, {
  purpose: 'Plan with cost, materials, machinery, subcontracting, cost item codes and facility codes; submission by the 25th',
  from: 'Cost Engineer', to: 'Finance Department', term: 'by the 25th monthly',
  sanction: 'No approved plan - the next month is not financed and materials are not ordered.',
  note: `Contents: works, materials (quantity, cost), machinery, subcontracting; cost item code and facility code. Prepared by the Cost Engineer based on the БА volumes and the Б2 schedule from the site. Approved by the ${ED}.`,
});
const b2 = doc('Б2');
Object.assign(b2, {
  from: 'Site Manager', to: 'Cost Engineer (by the 22nd); the Cost Engineer - to the Finance Department together with Б1 (by the 25th)',
  term: 'by the 22nd; plan-fact status - every Friday by 17:00',
  note: 'A schedule change of more than 1 week - only with written notice.',
});
set(b2, 'sections.0.blocks.1.text', 'Monthly grid for 31 days, A4 print (landscape). Submitted to the Cost Engineer by the 22nd together with the work volumes (БА); the Cost Engineer forwards the schedule to the Finance Department together with the Б1 plan by the 25th. Yellow cells are filled in by the Site Manager.', 'by the 25th');
set(b2, 'sections.0.blocks.3.items.0', 'Prepared by the Site Manager together with the БА volumes, submitted to the Cost Engineer by the 22nd - for the next month. A schedule change of more than 1 week - written notice.', 'by the 25th');
const b3 = doc('Б3');
Object.assign(b3, {
  purpose: 'Delivery notes, subcontractor and service certificates, other expenses, material write-offs, as-built documentation; submission by the 3rd',
  from: 'Site Manager', to: 'Cost Engineer (copy - PTD)', term: 'by the 3rd of the following month',
  note: 'Package contents extended: subcontractor and service certificates, other expenses (small purchases, accountable funds), material write-offs.',
});
set(b3, 'sections.0.blocks.1.text', 'Everything the site uses to prove the work performed. Submitted to the Cost Engineer (copy - PTD) by the 3rd of the following month. This is the basis for the management act and payment. Yellow cells are filled in by the Site Manager.', 'by the 5th');
set(b3, 'sections.0.blocks.7.items.0', "By the 5th, the Cost Engineer prepares the management act (УА); by the 10th, PTD reconciles the package against the cumulative works register and prepares a technical verification note for the Head of Client's Service.", 'By the 10th');
const v1 = doc('В1');
v1.term = 'current - every Tuesday by 13:00, only within the approved plan; consolidated need - as part of Б1';
v1.to = 'Procurement Dept';
v1.note = 'The consolidated monthly need is prepared by the Cost Engineer as part of the Б1 plan. Exceeding the plan - only via a plan adjustment.';
set(v1, 'sections.0.blocks.3.items.0', 'The request is submitted by the site foreman or site manager every Tuesday by 13:00 - only within the approved plan Б1. The consolidated monthly need is part of plan Б1 (prepared by the Cost Engineer).', 'by the 25th');
const v5 = doc('В5');
v5.term = 'filled in every shift; to PTD every Friday by 18:00; monthly closing - by the 2nd to the Cost Engineer';
v5.note = 'Monthly closing: by the 2nd, the timesheet for the month with engine hours allocated by facility - to the Cost Engineer.';
const g1d = doc('Г1');
g1d.term = 'before work starts; together with the additional estimate ДК (3 business days)';
g1d.note = 'An additional estimate (ДК) must be attached to Г1 - 3 business days. Work may start only after the ДК is approved by the General Director.';
const g5 = doc('Г5');
g5.note = 'Update deadline - by the 10th; data source - the management act (УА) for the past month.';
const d3 = doc('Д3');
Object.assign(d3, { purpose: 'Everything that must be submitted by the 22nd, by the 2nd-3rd and by the 5th', to: 'Cost Engineer', term: 'by the 22nd (volumes and schedule), by the 2nd-3rd (documents), by the 5th (УА)' });

/* ---- new forms ---- */
const NEW = [
  ['БА', 'ba', 'Б', 'Monthly Work Volumes', 'List of works and volumes without cost; works outside the cost estimate are marked separately', 'Site Manager / Site Foreman', 'Cost Engineer', 'by the 22nd monthly', ['щомісяця'], 'Volumes not submitted by the 22nd - the month is not financed.', ['Б1', 'Б2']],
  ['ФП', 'fp', 'Б', 'Overall Budget (Financial Plan)', 'Facility → code → amount, weekly breakdown, reserve for additional works; approved by the General Director', 'Finance Department', 'General Director; sites - limits for information', 'by the 30th/31st monthly', ['щомісяця'], 'An expense not provided for in the financial plan is not paid (unplanned ones - by a separate decision of the General Director).', ['Б1', 'УА']],
  ['НР', 'nr', 'Б', 'Work Order (Weekly)', 'Composition and volumes of works for the week; checked by the Cost Engineer, then - to the Finance Department together with the ЗВ', 'Site Manager / Site Foreman', 'Cost Engineer (check), then the Finance Department', 'Tuesday by the end of the day - to the Cost Engineer; Wednesday by 16:00 - to the Finance Department; the last one for the month - by the 2nd', ['щотижня'], 'Work orders not checked by the Cost Engineer are not included in the register.', ['ЗВ', 'ФП']],
  ['ЗВ', 'zv', 'Б', 'Expense Request', 'Submitted together with the checked work orders for the general payment register', 'Site Manager / Site Foreman', 'Finance Department', 'every Wednesday by 16:00', ['щотижня'], 'Not submitted by 16:00 - payment moves to the following week.', ['НР', 'ФП']],
  ['ПВ', 'pv', 'Б', 'Fuel Report', 'Fuel report with receipts, allocated by facility', 'Drivers → Site Manager', 'Cost Engineer', 'by the 2nd monthly', ['щомісяця'], 'Fuel without a report and receipts is not written off.', ['В5']],
  ['УА', 'ua', 'Б', 'Management Act', 'Act for the past month with a plan/actual block: plan, actual, variance, reason; cost item and facility codes', 'Cost Engineer', 'General Director, Finance Department', 'by the 5th monthly', ['щомісяця'], 'Without the УА, the plan/actual reconciliation and payment for the month are not confirmed.', ['Б3', 'ФП', 'Г5']],
  ['ДК', 'dk', 'Г', 'Additional Estimate', 'Additional estimate + estimates register (number, date, amount, status, approved by); approved by the General Director', 'Cost Engineer', 'General Director', '3 business days from the request; emergency works - 2 business days', ['за фактом'], 'Works without an approved ДК are not included in work orders, certificates or payment.', ['Г1', 'Б1', 'Б2']],
  ['Е10', 'e10', 'Е', 'Planning, Cost Control and Reporting Regulations', 'New order: monthly rhythm 22 → 25 → 30/31 → 2–3 → 5 → 10, weekly work order cycle Tuesday → Wednesday', 'Approved by CEO', 'all roles', 'standing regulation', ['постійно'], 'Where the site and the order differ, the order prevails.', ['БА', 'Б1', 'ФП', 'НР', 'УА', 'ДК']],
];
const groupName = (g) => docs.find((d) => d.group === g).groupName;
const mk = ([index, slug, group, name, purpose, from, to, term, rhythm, sanction, related]) => ({
  index, slug, name, purpose, group, groupName: groupName(group), status: 'ready', devOwner: null, drive: null,
  updated: '07.12.2026', from, to, term, rhythm, sanction, sections: [], related,
});
const insertAfter = (afterIdx, items) => docs.splice(docs.findIndex((d) => d.index === afterIdx) + 1, 0, ...items.map(mk));
insertAfter('Б3', NEW.filter((n) => n[2] === 'Б'));
insertAfter('Г1', NEW.filter((n) => n[0] === 'ДК'));
docs.push(mk(NEW.find((n) => n[0] === 'Е10')));
for (const n of NEW) dict.indexes[n[0]] = { slug: n[1], name: n[3] };

/* ---- Д3: month-end closing checklist (both the document and the interactive one) ---- */
const d3c = checks.find((c) => c.id === 'd3');
d3c.sections[0] = { title: "BY THE 22ND - NEXT MONTH'S VOLUMES AND SCHEDULE", items: [
  { num: '1', text: 'Work volumes for the next month submitted to the Cost Engineer (works outside the cost estimate - separately)', meta: 'by the 22nd · БА → Cost Engineer' },
  { num: '2', text: 'Works Schedule submitted together with the volumes', meta: 'by the 22nd · Б2 → Cost Engineer' },
] };
d3c.sections[1].items.unshift(
  { num: '', text: 'Work orders for every Tuesday of the month checked by the Cost Engineer and submitted to the Finance Department on Wednesdays', meta: 'every Tuesday / every Wednesday · НР, ЗВ' });
d3c.sections[2] = { title: 'BY THE 2ND-3RD - DOCUMENTS FOR THE PAST MONTH', items: [
  { num: '', text: 'Last work orders for the month submitted to the Cost Engineer', meta: 'by the 2nd · НР → Cost Engineer' },
  { num: '', text: 'Machinery timesheet for the month with engine hours allocated by facility submitted', meta: 'by the 2nd · В5 → Cost Engineer' },
  { num: '', text: 'Fuel report with receipts, allocated by facility, submitted', meta: 'by the 2nd · ПВ → Cost Engineer' },
  { num: '', text: 'Reporting package: delivery notes, subcontractor and service certificates, other expenses, as-built documentation', meta: 'by the 3rd · Б3 → Cost Engineer' },
  { num: '', text: 'Certificate signed by the Site Manager and Technical Supervision', meta: 'by the 3rd · Б3' },
  { num: '', text: 'Б3 package checklist fully completed', meta: "by the 3rd · Б3, 'Checklist'" },
] };
d3c.sections.push({ title: 'BY THE 5TH - MANAGEMENT ACT', items: [
  { num: '', text: 'The Cost Engineer has prepared the management act (УА) with a plan/actual block; site data is available to explain variances', meta: 'by the 5th · УА → General Director' },
] });
let n = 0; d3c.sections.forEach((s) => s.items.forEach((it) => { it.num = String(++n); }));
// document Д3: the same structure as tables
{
  const blocks = d3.sections[0].blocks;
  const head = blocks.slice(0, 3);
  const hdr = blocks[4].header;
  const tail = [
    { t: 'p', text: 'All boxes checked - the month is closed: next the УА (by the 5th) → Technical Verification Note and plan/actual reconciliation (by the 10th) → Head of CS approval → payment within the financial plan. No checkmark - payment for the month is at risk.' },
    blocks[blocks.length - 1],
  ];
  const split = (meta) => { const [term, rest = ''] = meta.split(' · '); return [term, rest]; };
  d3.sections[0].blocks = [...head, ...d3c.sections.flatMap((s) => [
    { t: 'h', text: s.title },
    { t: 'table', header: hdr, rows: s.items.map((it) => [it.num, '☐', it.text, ...split(it.meta)]) },
  ]), ...tail];
}

/* ---- PTD review checklist: Block A is no longer PTD's ---- */
const vtvc = checks.find((c) => c.id === 'vtv');
vtvc.intro = 'Internal PTD tool. Under order Е10 the monthly plan is checked by the Cost Engineer (by the 25th); Block A - for reference, to reconcile with the design. Block B - for every reporting package (by the 10th).';
vtvc.sections[0].title = 'BLOCK A. RECONCILING THE MONTHLY PLAN WITH THE DESIGN (for reference, plan - by the 25th)';
const e1 = doc('Е1');
set(e1, 'sections.1.blocks.1.text', vtvc.intro, 'by the 28th');
set(e1, 'sections.1.blocks.3.text', vtvc.sections[0].title, 'by the 28th');

/* ---- Е1: deadlines aligned with order Е10 ---- */
e1.note = 'The monthly cycle deadlines have been aligned with order Е10 (07.12.2026): volumes by the 22nd, plan by the 25th (Cost Engineer), budget by the 30th/31st, documents by the 2nd-3rd, УА by the 5th, verification note and reconciliation by the 10th.';
set(e1, 'sections.0.blocks.5.rows.0.1', 'Package for the next month: work volumes (БА) + schedule (Б2) from the Site by the 22nd; the work plan with cost and codes (Б1) is prepared by the Cost Engineer by the 25th.', 'by the 25th');
set(e1, 'sections.0.blocks.5.rows.1.1', 'The month-end closeout package (Б3): delivery notes, subcontractor and service certificates, other expenses, as-built documentation. Submitted to the Cost Engineer by the 3rd; work orders, machinery timesheet and fuel report - by the 2nd.', 'by the 5th');
set(e1, 'sections.0.blocks.7.rows.0.1', 'Submits volumes and the schedule by the 22nd, work orders every Tuesday, documents for the month by the 2nd-3rd; explains deviations', 'by the 25th');
set(e1, 'sections.0.blocks.9.rows.1.1', 'PLANNING (by the 22nd and by the 25th). The Site Manager submits the work volumes (БА) and schedule (Б2) to the Cost Engineer by the 22nd; the Cost Engineer prepares the Б1 plan with cost and codes and forwards it to the Finance Department by the 25th. If needed, PTD reconciles the plan with the design and Г1 changes (see the "PTD Review Checklist" tab, Block A): 1) work names match the cost estimate exactly; 2) volumes are within the Cumulative Works Register\'s remaining balances; 3) works match the design and approved changes (Г1); 4) the schedule is realistic; 5) material needs match volumes per the Е9 norms.', 'by the 28th');
set(e1, 'sections.0.blocks.9.rows.4.1', repl(at(e1, 'sections.0.blocks.9.rows.4.1'), 'MONTH-END CLOSEOUT (by the 5th). The Site submits the Б3 reporting package.', 'MONTH-END CLOSEOUT (by the 2nd-3rd). The Site submits the Б3 reporting package to the Cost Engineer (copy - PTD); by the 5th the Cost Engineer prepares the УА.', 'Е1 9.4.1'), 'by the 5th');
e1.sections[0].blocks[11].rows.splice(0, 2,
  ['Volumes (БА) + schedule (Б2) to the Cost Engineer', 'by the 22nd', 'Site Manager'],
  ['Plan with cost and codes (Б1) to the Finance Department', 'by the 25th', 'Cost Engineer'],
  ['Work orders (НР): to the Cost Engineer / to the Finance Department with ЗВ', 'Tuesday / Wednesday by 16:00', 'Site Manager'],
);
set(e1, 'sections.0.blocks.11.rows.4.0', 'Documents for the month (НР, В5, ПВ / Б3) to the Cost Engineer', 'Reporting package');
set(e1, 'sections.0.blocks.11.rows.4.1', 'by the 2nd / by the 3rd', 'by the 5th');
e1.sections[0].blocks[11].rows.splice(5, 0, ['Management act (УА)', 'by the 5th', 'Cost Engineer']);
set(e1, 'sections.0.blocks.17.rows.0.0', 'Volumes and schedule not submitted by the 22nd', 'by the 25th');

/* ---- Е3: variance report -> plan/actual reconciliation ---- */
const e3 = doc('Е3');
set(e3, 'sections.0.blocks.15.rows.1.1', 'Every month the Cost Control Specialist reconciles plan/actual by cost item and facility codes based on the УА and the financial plan - by the 10th.', 'cost engineer submits');

/* ================= 5. Regulation in brief (/regulation/) ================= */
const sec = (title) => { const i = reg.blocks.findIndex((b) => b.t === 'h' && b.text.startsWith(title)); if (i < 0) throw new Error('no sec ' + title); return i; };
const s3 = sec('3.');
mustHave(reg.blocks[s3].text, 'by the 25th', 'reg 3');
reg.blocks[s3].text = '3. PLANNING, BUDGET AND PROCUREMENT (by the 22nd, 25th and 30th/31st)';
reg.blocks[s3 + 1].rows.splice(0, 3,
  ['3.1', 'Monthly, by the 22nd, the Site Manager / Site Foreman submits to the Cost Engineer the work volumes for the next month (БА: list of works and volumes without cost; works outside the cost estimate - separately) and the schedule (Б2).'],
  ['3.2', `By the 25th, the Cost Engineer prepares the works plan (Б1) with cost, materials, machinery, cost item codes and facility codes and forwards Б1 and Б2 to the Finance Department. The plan is approved by the ${ED}. Without an approved plan, the month is not financed.`],
  ['3.3', 'By the 30th/31st, the Finance Department prepares the overall budget (financial plan, ФП) for the next month: facility → code → amount, weekly breakdown, reserve for additional works. Approved by the General Director; Site Managers receive their limits for information.'],
);
const r36 = reg.blocks[s3 + 1].rows.find((r) => r[0] === '3.6');
r36[1] = 'Ongoing material requests (В1) are submitted by the Site Foreman to the Procurement Dept every Tuesday by 13:00 - only within the approved plan. Exceeding the plan - only via a plan adjustment; unplanned materials (due to a change in scope or design) - via a Change Request (Г1).';
reg.blocks[s3 + 1].rows.push(
  ['3.7', 'Any works (main or additional) are performed only if there is an approved cost estimate.'],
  ['3.8', 'Additional works: site request (Г1) → additional estimate (ДК) from the Cost Engineer within 3 business days → approval by the General Director → inclusion in Б1, Б2 and permission to start works.'],
  ['3.9', 'Emergency works: verbal permission from the General Director, ДК - within 2 business days.'],
);
const s4 = sec('4.');
const r43 = reg.blocks[s4 + 1].rows.find((r) => r[0] === '4.3');
r43[1] = 'By the 2nd of the following month, the Site Manager submits to the Cost Engineer the last work orders (НР), the machinery timesheet for the month (В5) and the fuel report (ПВ); by the 3rd - the reporting package (Б3): delivery notes, subcontractor and service certificates, other expenses, as-built documentation signed by Technical Supervision (copy - PTD). By the 5th, the Cost Engineer prepares the management act (УА) with a plan/actual block.';
const r44 = reg.blocks[s4 + 1].rows.find((r) => r[0] === '4.4');
r44[1] = 'By the 10th, the PTD checks the actual quantities against the cost estimate and the Cumulative Works Register, and the completeness of documents; prepares the KB-2v certificate and M-29 form; and, for the month, the Technical Verification Note by the 10th. By the 10th, the Cost Control Specialist reconciles plan/actual by codes based on the УА and the financial plan. Errors or missing documents are returned in writing to the Site Manager for rework (2 business days).';
const s5 = sec('5.');
const rows5 = reg.blocks[s5 + 1].rows;
rows5.find((r) => r[0] === '5.1')[1] = "The Finance Department pays only expenses included in the financial plan (ФП); unplanned ones - by a separate decision of the General Director. The Head of Client's Service approves certificates and payments within their limit.";
const r53 = rows5.find((r) => r[0] === '5.3');
r53[1] = repl(r53[1], 'or a claim-related withholding (Г8) is in effect.', 'a claim-related withholding (Г8) is in effect; there is no approved ДК for additional works; or the expense is not provided for in the financial plan.', 'reg 5.3');
mustHave(r53[1], 'financial plan');
rows5.push(
  ['5.4', "Weekly branch: every Tuesday by the end of the day, the Site Manager submits work orders (НР) to the Cost Engineer, who checks only their composition and volumes; every Wednesday by 16:00, the checked work orders together with the expense request (ЗВ) go to the Finance Department. Only work orders checked by the Cost Engineer are included in the Finance Department's register."],
  ['5.5', `Who approves: the ${ED} - the monthly works plan (Б1); the General Director - additional estimates (ДК), the financial plan (ФП), the management act (УА).`],
);
const s7 = sec('7.');
const r71 = reg.blocks[s7 + 1].rows.find((r) => r[0] === '7.1');
r71[1] = repl(r71[1], '(the 25th and the 5th)', '(the 22nd, 25th, 2nd-3rd, 5th and 10th, Tuesday and Wednesday)', 'reg 7.1');
mustHave(r71[1], '22nd, 25th');

/* ================= 6. Roles ================= */
// Section titles stay Ukrainian on purpose: the role page matches them.
const sections3 = (zone, duties, inter) => [
  { title: 'Зона відповідальності', items: zone },
  { title: 'Обовʼязки', items: duties },
  { title: 'Взаємодія', items: inter },
];
const NEWROLES = [
  { slug: 'vykonavchyi-dyrektor', title: 'Executive Director', cardName: 'Executive Director', group: 'Керівництво', icon: 'flag', boss: 'gd',
    short: 'approval of the monthly plan', tagline: `${ED}: approves the monthly works plan (Б1) by the 25th and monitors compliance with the order.`,
    sections: sections3(
      ['Approves the monthly works plan (Б1) by the 25th.', 'Monitors compliance with the order "Planning, Cost Control and Reporting Regulations" (Е10).'],
      ['Review and approve the works plan with cost and codes (Б1) prepared by the Cost Engineer.', 'Return the plan for revision with written comments.', 'Monitor compliance with the monthly and weekly cycle deadlines by all units.'],
      ['Cost Engineer - works plan Б1 with cost and codes.', 'Finance Department - plan Б1 + schedule Б2 for the financial plan.', 'General Director - reporting on compliance with the order.']),
    kpi: 'Monthly works plan approved by the 25th; not a single month without an approved plan.',
    submits: [], receives: ['Б1'],
    chain: [
      { name: 'Cost Engineer', why: 'works plan Б1 with cost and codes.', icon: 'calculator', slug: 'koshtorysnyk' },
      { name: 'Finance Department', why: 'plan Б1 + schedule Б2 for the financial plan.', icon: 'coins', slug: 'finviddil' },
      { name: 'General Director', why: 'reporting on compliance with the order.', icon: 'building', slug: 'gd' },
    ], faq: [], asked: [] },
  { slug: 'finviddil', title: 'Finance Department', cardName: 'Finance Department', group: 'Сервісні підрозділи', icon: 'coins', boss: 'gd',
    short: 'financial plan, register and payments', tagline: 'Receives Б1 and Б2 on the 25th, prepares the financial plan by the 30th/31st, accepts work orders and expense requests every Wednesday, pays only within the financial plan.',
    sections: sections3(
      ['Prepares the overall budget (financial plan, ФП) for the next month.', 'Maintains the general payment register.', 'Pays only expenses provided for in the financial plan.'],
      ['On the 25th, receive the works plan (Б1) and schedule (Б2) from the Cost Engineer.', 'By the 30th/31st, prepare the financial plan (ФП): facility → code → amount, weekly breakdown, reserve for additional works; submit it to the General Director for approval.', 'Communicate the financial plan limits to the Site Managers for information.', 'Every Wednesday by 16:00, accept the checked work orders (НР) together with expense requests (ЗВ) and enter them into the general register.', 'Do not include work orders not checked by the Cost Engineer in the register.', 'Pay unplanned expenses only by a separate decision of the General Director.'],
      ['Cost Engineer - plan Б1 + schedule Б2, management act УА.', 'Site Manager - checked work orders НР + expense requests ЗВ every Wednesday.', 'General Director - approval of the financial plan ФП, unplanned expenses.']),
    kpi: 'Financial plan by the 30th/31st; 100% of payments - within the financial plan or by a separate decision of the General Director; register updated every Wednesday.',
    submits: ['ФП'], receives: ['Б1', 'Б2', 'НР', 'ЗВ', 'УА'],
    chain: [
      { name: 'Cost Engineer', why: 'plan Б1 + schedule Б2, management act УА.', icon: 'calculator', slug: 'koshtorysnyk' },
      { name: 'Site Manager', why: 'checked work orders НР + expense requests ЗВ every Wednesday.', icon: 'clipboard-list', slug: 'nachalnyk-dilnytsi' },
      { name: 'General Director', why: 'approval of the financial plan ФП, unplanned expenses.', icon: 'building', slug: 'gd' },
    ], faq: [], asked: [] },
  { slug: 'kontrol-vytrat', title: 'Cost Control Specialist', cardName: 'Cost Control', group: 'Служба замовника', icon: 'scale', boss: 'gd',
    short: 'plan/actual reconciliation by codes', tagline: 'Checks the completeness of the package before the management act and reconciles plan/actual by cost item and facility codes by the 10th.',
    sections: sections3(
      ["Checks the completeness of the site's document package before the management act (УА) is prepared.", 'Reconciles plan/actual by cost item and facility codes.'],
      ['By the 5th, check that the site package is complete (НР, В5, ПВ, Б3) before the УА is prepared.', 'By the 10th, reconcile plan/actual by codes based on the УА and the financial plan (ФП).', 'Report the reconciliation results to the General Director with the reasons for variances.'],
      ['Cost Engineer - management act УА, plan Б1.', 'Finance Department - financial plan ФП, payment register.', 'General Director - plan/actual reconciliation results.']),
    kpi: 'Plan/actual reconciliation by the 10th; 100% of variances with an explained reason.',
    submits: [], receives: ['УА', 'ФП', 'Б3'],
    chain: [
      { name: 'Cost Engineer', why: 'management act УА, plan Б1.', icon: 'calculator', slug: 'koshtorysnyk' },
      { name: 'Finance Department', why: 'financial plan ФП, payment register.', icon: 'coins', slug: 'finviddil' },
      { name: 'General Director', why: 'plan/actual reconciliation results.', icon: 'building', slug: 'gd' },
    ], faq: [], asked: [] },
];
roles.splice(roles.findIndex((r) => r.slug === 'gd') + 1, 0, NEWROLES[0]);
roles.splice(roles.findIndex((r) => r.slug === 'koshtorysnyk') + 1, 0, NEWROLES[2]);
roles.push(NEWROLES[1]);

// Cost Engineer
{
  const k = role('koshtorysnyk');
  k.tagline = 'Receives volumes and the schedule by the 22nd, prepares the Б1 plan with cost and codes by the 25th, checks work orders every Tuesday, maintains additional estimates, and by the 5th - the management act.';
  k.sections[0].items.unshift('Receives the БА volumes and Б2 schedule from the site by the 22nd; prepares the Б1 works plan with cost and codes by the 25th and forwards it to the Finance Department.', 'Every Tuesday checks the composition and volumes of works in the НР work orders (does not forward work orders to the Finance Department).', 'Prepares additional estimates (ДК) and maintains the estimates register; by the 5th - the management act (УА).');
  k.submits = ['Б1', 'ДК', 'УА'];
  k.receives = ['БА', 'Б2', 'НР', 'Б3', 'В5', 'ПВ'];
  k.kpi = 'Б1 plan by the 25th and УА by the 5th - without delays; work orders checked every Tuesday; ДК within 3 business days (emergency - 2); 100% of variances with an explained cause.';
  k.asked.unshift({ what: 'Additional estimate (ДК) for additional works', who: 'Site Manager (with Г1)', whom: 'Cost Engineer', term: '3 business days; emergency - 2' });
  mustHave(k.chain[2].name, 'Finance', 'koshtorysnyk chain 2');
  k.chain.splice(2, 1, { name: 'Finance Department', why: 'plan Б1 + schedule Б2 by the 25th, management act УА by the 5th.', icon: 'coins', slug: 'finviddil' });
}
// Site Manager
{
  const r = role('nachalnyk-dilnytsi');
  r.tagline = 'Daily site organization: volumes and schedule by the 22nd, work orders every Tuesday, documents for the month by the 2nd-3rd.';
  r.kpi = 'Schedule adherence, deviations up to 5 business days; as-built documentation kept in parallel with works; volumes and schedule by the 22nd, work orders weekly, documents for the month by the 2nd-3rd - without violations.';
  const ci = r.sections[2].items.findIndex((x) => x.startsWith('PTD'));
  if (ci < 0) throw new Error('site manager: PTD interaction item not found');
  r.sections[2].items = r.sections[2].items.map((x) => x.startsWith('PTD') ? 'Cost Engineer - БА volumes and Б2 schedule by the 22nd, НР work orders every Tuesday, documents for the month by the 2nd-3rd.' : x);
  r.sections[0].items.push('Submits the БА volumes and Б2 schedule by the 22nd; НР work orders every Tuesday; checked НР + ЗВ request to the Finance Department every Wednesday by 16:00; ПВ and В5 for the month by the 2nd; Б3 by the 3rd.');
  r.chain = r.chain.map((c) => c.slug === 'vtv' ? { name: 'Cost Engineer', why: 'БА volumes and Б2 schedule by the 22nd, НР work orders every Tuesday, documents for the month by the 2nd-3rd.', icon: 'calculator', slug: 'koshtorysnyk' } : c);
  r.chain.push({ name: 'Finance Department', why: 'checked НР work orders + ЗВ request every Wednesday by 16:00.', icon: 'coins', slug: 'finviddil' });
  r.submits = ['БА', 'Б2', 'НР', 'ЗВ', 'ПВ', 'В5', 'Б3', 'В1', 'В2', 'В3', 'В6', 'Г1', 'Г2', 'Г6', 'Д3', 'Д4'];
  r.faq[0].a = 'By 8:30 - headcount to the chat; Tuesday by the end of the day - work orders to the Cost Engineer; Wednesday by 16:00 - checked work orders + ЗВ to the Finance Department; Friday by 17:00 - plan vs actual and photo report, by 18:00 - timesheets and delivery notes; by the 22nd - volumes and schedule (БА+Б2); by the 2nd - work orders, machinery timesheet and fuel for the month; by the 3rd - the reporting package (Б3).';
  mustHave(r.faq[1].q, 'by the 25th', 'site manager faq 1');
  r.faq[1].q = "What happens if volumes and the schedule aren't submitted by the 22nd?";
}
// Site Foreman
{
  const r = role('prorab');
  r.sections[0].items.push('Submits material requests (В1) every Tuesday by 13:00 - only within the approved plan; submits work orders (НР) and volumes (БА) in place of the Site Manager.');
  r.submits = [...new Set(['В1', 'НР', 'БА', ...r.submits])];
}
// Mechanic
{
  const r = role('mehanik');
  r.sections[0].items.push('By the 2nd - machinery timesheet for the month with engine hours allocated by facility; control of the fuel report (ПВ).');
  r.submits = [...new Set([...r.submits, 'В5', 'ПВ'])];
}
// PTD
{
  const r = role('vtv');
  const drop = (s) => !/by the 28th|by the 25th|Б1\/Б2\/В1|(checks|reviews|verifies) the plan/i.test(s);
  r.sections.forEach((s) => { s.items = s.items.filter(drop); });
  r.faq = r.faq.filter((f) => !/by the 28th/.test(f.a) && !/block [АA](?![a-z])/i.test(f.a));
  r.receives = r.receives.filter((x) => !['Б1', 'Б2', 'В1'].includes(x));
  r.tagline = r.tagline.replace(/plan[^.;]*by the 28th[^.;]*[.;]?\s*/i, '');
}
// Procurement
{
  const r = role('zakupivli');
  r.sections[0].items.push('Accepts material requests (В1) every Tuesday by 13:00 - only within the approved plan Б1.');
}
// General Director: approves ДК, ФП, УА
{
  const r = role('gd');
  r.sections[0].items.push('Approves additional estimates (ДК), the financial plan (ФП) and the management act (УА) under order Е10.');
  r.receives = [...new Set([...r.receives, 'ДК', 'ФП', 'УА'])];
  r.chain.push({ name: 'Executive Director', why: 'approval of the works plan Б1 by the 25th.', icon: 'flag', slug: 'vykonavchyi-dyrektor' });
}

/* ================= 7. Policy (kernel): cycle deadlines ================= */
function walk(o, f) { for (const k in o) { if (typeof o[k] === 'string') o[k] = f(o[k]); else if (o[k] && typeof o[k] === 'object') walk(o[k], f); } }
const kc = kernel.chapters[3];
const cyc = kc.blocks.find((b) => b.t === 'ol' && b.items?.some((x) => x.startsWith('By the 28th')));
if (!cyc) throw new Error('kernel cycle list not found');
cyc.items = [
  'By the 22nd - the Site Manager / Site Foreman submits to the Cost Engineer the work volumes for the next month (БА) + schedule (App. Б2). Not submitted - the next month is not funded.',
  `By the 25th - the Cost Engineer prepares the work plan (App. Б1) with cost, materials, machinery and codes and forwards it to the Finance Department; approved by the ${ED}.`,
  'By the 30th/31st - the Finance Department prepares the overall budget (financial plan, ФП); approved by the General Director.',
  'Every Tuesday - work orders (НР) to the Cost Engineer; every Wednesday by 16:00 - checked work orders + expense request (ЗВ) to the Finance Department.',
  'By the 2nd-3rd - the Site Manager submits to the Cost Engineer the documents for the past month: work orders, machinery timesheet, fuel report (by the 2nd), reporting package App. Б3 (by the 3rd).',
  'By the 5th - the Cost Engineer prepares the management act (УА) with a plan/actual block; approved by the General Director.',
  "By the 10th - PTD sends the technical verification note to the Head of Client's Service; the Cost Control Specialist reconciles plan/actual by codes based on the УА and ФП.",
];
const kRepl = [
  ['The monthly cycle is the law: plan by the 25th, reporting package by the 5th, PTD verification note by the 10th (see "Monthly cycle").',
    'The monthly cycle is the law: volumes by the 22nd, plan by the 25th, budget by the 30th/31st, documents by the 2nd-3rd, УА by the 5th, verification note and reconciliation by the 10th (order Е10).'],
  ["This is the main rhythm of site work. It's simple: record the facts daily, reconcile the schedule weekly, plan next month by the 25th, submit last month by the 5th, PTD checks it by the 10th",
    'This is the main rhythm of site work (order Е10): record the facts daily, work orders every Tuesday, volumes by the 22nd, plan by the 25th, budget by the 30th/31st, documents by the 2nd-3rd, act by the 5th, reconciliation by the 10th'],
  ['Together with the monthly plan (by the 25th), the site submits a consolidated materials requirement with delivery deadlines',
    'The consolidated materials requirement is part of plan Б1 (Cost Engineer, by the 25th); current requests В1 - every Tuesday by 13:00 within the plan'],
  ['PTD - work orders, certificates, as-built documentation, volumes, monthly packages (by the 25th and by the 5th).',
    'Cost Engineer - БА volumes and Б2 schedule by the 22nd, НР work orders every Tuesday, documents for the month by the 2nd-3rd.'],
  ['plan by the 25th and report package by the 5th - no violations.',
    'volumes and schedule by the 22nd, work orders weekly, documents for the month by the 2nd-3rd - no violations.'],
];
const hits = kRepl.map(() => 0);
walk(kernel, (s) => kRepl.reduce((acc, [from, to], i) => { if (acc.includes(from)) { hits[i]++; return acc.replace(from, to); } return acc; }, s));
hits.forEach((h, i) => { if (!h) throw new Error('kernel: not found «' + kRepl[i][0].slice(0, 60) + '»'); });
{
  const tbl = kc.blocks[1].rows;
  const fix = (i, v, was) => { mustHave(tbl[i][2], was, 'kernel doc table ' + i); tbl[i][2] = v; };
  fix(16, 'by the 22nd (volumes БА + Б2) / by the 25th (plan Б1, Cost Engineer)', 'by the 25th');
  fix(17, 'by the 3rd (Б3 to the Cost Engineer)', 'by the 5th');
  const t11 = kc.blocks[11].rows;
  mustHave(t11[8][3], 'By the 25th'); t11[8][3] = 'By the 25th - prepared by the Cost Engineer (volumes and schedule from the site - by the 22nd)';
  mustHave(t11[9][3], 'By the 5th'); t11[9][3] = 'By the 3rd of the following month - to the Cost Engineer';
}

/* ================= 8. language-neutral fields: same values as uk ================= */
// boss (roles) and updated (docs) were null in en; take them from uk so both languages match.
{
  const uk = (f) => JSON.parse(fs.readFileSync(`src/data/uk/${f}.json`, 'utf8'));
  const ukRoles = uk('roles'), ukDocs = uk('docs');
  for (const r of roles) { const u = ukRoles.find((x) => x.slug === r.slug); if (!u) throw new Error('uk role missing ' + r.slug); r.boss = u.boss; }
  for (const d of docs) { const u = ukDocs.find((x) => x.index === d.index); if (!u) throw new Error('uk doc missing ' + d.index); d.updated = u.updated; }
}

/* ================= 9. Interface (i18n en) ================= */
ui.home.apple.tCalT = 'Volumes by the 22nd, plan by the 25th, budget by the 30th/31st, act by the 5th.';
ui.home.allRolesBtn = 'See all 17 roles';
ui.cycle.steps = [
  { day: 'by 22nd', title: 'Volumes and schedule', text: 'The site submits work volumes and the schedule for the next month to the Cost Engineer', links: [['БА', 'ba'], ['Б2', 'b2']] },
  { day: 'by 25th', title: 'Costed plan', text: 'The Cost Engineer prepares the plan with codes and forwards it to Finance; approved by the Executive Director', links: [['Б1', 'b1'], ['Б2', 'b2']] },
  { day: 'by 30th/31st', title: 'Monthly budget', text: 'Finance prepares the financial plan; approved by the General Director', links: [['ФП', 'fp']] },
  { day: 'by 2nd–3rd', title: 'Monthly documents', text: 'Work orders, machinery timesheet, fuel (by the 2nd) and the reporting package (by the 3rd) - to the Cost Engineer', links: [['НР', 'nr'], ['В5', 'v5'], ['ПВ', 'pv'], ['Б3', 'b3']] },
  { day: 'by 5th', title: 'Management act', text: 'The Cost Engineer prepares the УА with a plan/actual block', links: [['УА', 'ua']] },
  { day: 'by 10th', title: 'Note and reconciliation', text: 'PTD - technical verification note; cost control - plan/actual reconciliation by codes', links: [['Е3', 'e3'], ['Г5', 'g5']] },
  { day: 'after', title: 'Payment', text: 'Head of CS approves the acts, Finance pays within the financial plan', links: [['ФП', 'fp']], accent: true },
];
ui.cycleDetails = [
  { role: 'Site Manager / Site Foreman', inputs: 'Estimate, cumulative register, design', result: 'Volumes (БА) and schedule (Б2) with the Cost Engineer', next: 'The Cost Engineer prepares the costed plan by the 25th' },
  { role: 'Cost Engineer', inputs: 'Volumes БА + schedule Б2 from the site', result: 'Plan Б1 with codes approved and forwarded to Finance', next: 'Finance prepares the budget by the 30th/31st' },
  { role: 'Finance Department', inputs: 'Plan Б1 + schedule Б2', result: 'Financial plan approved, limits communicated to the sites', next: 'The site works; work orders every Tuesday and Wednesday' },
  { role: 'Site Manager', inputs: 'Work orders, timesheets В5, fuel, delivery notes, acts', result: 'Monthly documents with the Cost Engineer', next: 'The Cost Engineer prepares the УА by the 5th' },
  { role: 'Cost Engineer', inputs: "The site's documents for the month", result: 'Management act with plan/actual', next: 'PTD note and plan/actual reconciliation by the 10th' },
  { role: 'PTD; cost control', inputs: 'УА, financial plan, cumulative register', result: 'Verification note + reconciliation by codes', next: 'Head of CS approves the acts' },
  { role: 'Head of CS + Finance', inputs: 'Note, reconciliation, register', result: 'Payment within the financial plan', next: 'New cycle: volumes by the 22nd' },
];
ui.mindmap.centerSub = '22 → 25 → 30/31 → 2–3 → 5 → 10 → payment';
{
  const b = ui.mindmap.branches;
  b[0].title = 'Planning - by the 22nd and 25th';
  b[0].items = [{ text: 'Volumes БА + schedule Б2 to the Cost Engineer by the 22nd', href: 'docs/ba/' }, { text: 'Plan Б1 with codes by the 25th, budget ФП by the 30th/31st', href: 'docs/b1/' }, { text: 'No plan - the month is not financed', stop: true }];
  b[1].items = [{ text: 'Requests В1 every Tuesday by 13:00 - only within the plan', href: 'roles/zakupivli/' }, { text: 'Over budget - re-approval by the Head of CS' }];
  b[3].title = 'Closing - by 2nd-3rd, 5th and 10th';
  b[3].items = [{ text: 'Documents НР, В5, ПВ, Б3 → УА by the 5th', href: 'docs/ua/' }, { text: 'PTD note and plan/actual reconciliation by the 10th', href: 'docs/e3/' }];
  b[4].items = [{ text: 'Only within the financial plan; work orders - after the Cost Engineer', href: 'processes/payment/' }, { text: 'No approved estimate - works are not paid', stop: true }];
}

for (const [f, j] of [['docs', docs], ['roles', roles], ['calendar', cal], ['processes', procs], ['regulation', reg], ['checklists', checks], ['kernel', kernel], ['dict', dict]]) W(f, j);
fs.writeFileSync('src/i18n/en.json', JSON.stringify(ui, null, 2) + '\n');
console.log('en ok: docs', docs.length, 'roles', roles.length);
