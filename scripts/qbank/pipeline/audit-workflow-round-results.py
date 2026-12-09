#!/usr/bin/env python3
import glob,json,os,hashlib,re,collections
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
BASE=os.path.join(ROOT,'data/loop-engineering')
OUT=os.path.join(BASE,'workflow-round-results-audit-2026-12-09.json')
files=sorted(glob.glob(os.path.join(BASE,'workflow-round-*-200-results.json')))
report={'auditVersion':'1.0','sourceFiles':len(files),'authority':26620,'workPackageSize':200,'rounds':{},'totals':{},'blockers':[]}
all_acc=[]; all_rej=[]; all_items=[]; accepted_refs=0
def norm(s): return re.sub(r'\s+',' ',str(s or '').strip()).lower()
def item_key(x):
    q=x.get('question',x.get('prompt',''))
    return hashlib.sha256(norm(q).encode()).hexdigest() if q else None
for p in files:
    d=json.load(open(p)); r=int(d.get('round') or re.search(r'round-(\d+)-',p).group(1))
    items=d.get('items') if isinstance(d.get('items'),list) else []
    acc=d.get('acceptedItems') if isinstance(d.get('acceptedItems'),list) else []
    rej=d.get('rejectedItems') if isinstance(d.get('rejectedItems'),list) else []
    expected=20 if r==134 else 200
    rr={'file':os.path.basename(p),'items':len(items),'accepted':len(acc),'rejected':len(rej),'expectedSourceSlots':expected,'status':d.get('status','complete'),'sourceRoundSlotCount':d.get('sourceRoundSlotCount',expected),'counts':d.get('counts',{})}
    acc_objs=[x for x in acc if isinstance(x,dict)]
    accepted_refs += len(acc)-len(acc_objs)
    rr['acceptedObjectCount']=len(acc_objs)
    rr['acceptedIdReferenceCount']=len(acc)-len(acc_objs)
    rr['acceptedGrades']=dict(collections.Counter(str(x.get('qualityGrade')) for x in acc_objs))
    rr['acceptedMissingReportFields']=sum(any(not x.get(k) for k in ('reportSubject','reportPaper','reportQuestionType','reportSkill','reportPages')) for x in acc_objs)
    rr['acceptedNonEmptyHardGates']=sum(bool(x.get('hardGates')) for x in acc_objs)
    rr['rejectedErrors']=sum(str(x.get('status','')).lower() in ('error','failed') for x in rej if isinstance(x,dict))
    report['rounds'][str(r)]=rr
    all_acc += acc_objs; all_rej += [x for x in rej if isinstance(x,dict)]; all_items += [x for x in items if isinstance(x,dict)]
slots=[x.get('slot') for x in all_items if x.get('slot') is not None]
acc_slots=[x.get('slot') for x in all_acc if x.get('slot') is not None]
qhash=[item_key(x) for x in all_acc if item_key(x)]
report['totals']={
 'resultItems':len(all_items),'acceptedItems':len(all_acc),'rejectedItems':len(all_rej),
 'acceptedIdReferences':accepted_refs,
 'acceptedGradeCounts':dict(collections.Counter(str(x.get('qualityGrade')) for x in all_acc)),
 'acceptedMissingReportFields':sum(any(not x.get(k) for k in ('reportSubject','reportPaper','reportQuestionType','reportSkill','reportPages')) for x in all_acc),
 'acceptedNonEmptyHardGates':sum(bool(x.get('hardGates')) for x in all_acc),
 'acceptedUniqueSlots':len(set(acc_slots)),'acceptedDuplicateSlots':len(acc_slots)-len(set(acc_slots)),
 'allUniqueSlots':len(set(slots)),'allDuplicateSlots':len(slots)-len(set(slots)),
 'acceptedQuestionHashes':len(qhash),'acceptedDuplicateQuestionHashes':len(qhash)-len(set(qhash)),
 'errorRejectedItems':sum(str(x.get('status','')).lower() in ('error','failed') for x in all_rej),
}
# Hard blockers, intentionally fail-closed.
if len(files)!=134: report['blockers'].append('expected_134_result_files')
if report['totals']['allUniqueSlots']!=26620: report['blockers'].append('slot_manifest_not_exactly_26620')
if report['totals']['acceptedIdReferences']>0: report['blockers'].append('accepted_items_are_id_references_not_full_content')
if report['totals']['acceptedMissingReportFields']>0: report['blockers'].append('accepted_items_missing_report_alignment_fields')
if report['totals']['acceptedNonEmptyHardGates']>0: report['blockers'].append('accepted_items_have_nonempty_hard_gates')
if report['totals']['acceptedDuplicateSlots']>0: report['blockers'].append('accepted_duplicate_slots')
if report['totals']['acceptedDuplicateQuestionHashes']>0: report['blockers'].append('accepted_duplicate_question_text')
if report['totals']['acceptedGradeCounts'].get('None',0)>0: report['blockers'].append('accepted_items_without_grade')
if report['rounds'].get('134',{}).get('sourceRoundSlotCount')!=20: report['blockers'].append('round_134_source_count_not_20')
if report['rounds'].get('134',{}).get('status')=='blocked_capacity_mismatch': report['blockers'].append('round_134_capacity_mismatch')
json.dump(report,open(OUT,'w'),ensure_ascii=False,indent=2)
print(json.dumps({'output':OUT,'totals':report['totals'],'blockers':report['blockers']},ensure_ascii=False,indent=2))
