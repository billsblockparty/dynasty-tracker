# Playoff results (Weeks 15-17) in hist.json's week format -> po_actual.json (brief PD-1, 2026-12-04).
# ONE builder, two callers:
#   season_replay.py   a finished season from its capture (build(..., strict=True): the starter-sum check asserts)
#   run.py weekly      the live season: `python3 po_results.py D` (D = the UNCAPPED last complete NFL week) runs
#                      `node pull.mjs poresults D` (brackets + matchups of the finished playoff weeks 15..min(D, 17)) and
#                      writes po_actual.json (strict=False: the starter-sum check only warns). No finished playoff week:
#                      nothing written, any existing file left alone. Never fatal: any error = one `WARNING po results`
#                      line on stderr, exit 0, the previous file kept. Deterministic (no timestamp): an unchanged state
#                      writes identical bytes; temp file + rename.
# Format: {bracket, losers, w: {week: {rid: [mid, pts, starters, bench]}}, m: {pid: [pos, name]}} (mid may be None for bye/non-matchup rosters), player entry
# `pid|team|proj|pts|opp` (opp `@X` on the road). Readers: po_build.py (ACT, FINAL), finals.py (FINP).
import json,os,subprocess,sys
P=os.path.dirname(os.path.abspath(__file__))+'/'
def build(bracket,losers,mus,weeks,PO,HM,A8,M8,PL,strict=True,warn=None):
    """mus(w) -> Sleeper's matchups of week w; PO = pull_po.json, HM = hist.json 'm', A8 = pull_pts.json,
    M8 = pull8.json META, PL = players map (pid -> {full_name, position}). Weeks in the order given."""
    POA={'bracket':bracket,'losers':losers,'w':{},'m':{}}
    for w in weeks:
        home=set(PO['HOME'][str(w)]);sch={t:o for h,a,*_ in (PO.get('SCH') or {}).get(str(w),[]) for t,o in ((h,a),(a,h))};pw=PO['PO'][str(w)];POA['w'][str(w)]={}
        def ent(pid,pp):
            if not pid or pid=='0':return '0||0|0|'
            pj,opp,tm=(pw.get(pid) or [0,None,None])
            tm=tm or (M8.get(pid) or [None,None,None])[2] or (A8.get(pid) or [None,''])[1] or (PL.get(pid) or {}).get('team') or '';opp=opp or sch.get(tm)
            o='' if not opp else (opp if tm in home else '@'+opp)
            return f"{pid}|{tm}|{pj}|{pp}|{o}"
        for m in mus(w):
            pp=m.get('players_points') or {};st=[(x or '0') for x in (m['starters'] or [])];st_r=[x for x in st if x!='0']
            if strict:assert abs(sum(pp.get(x,0) for x in st_r)-m['points'])<0.02,(w,m['roster_id'])
            elif abs(sum(pp.get(x,0) for x in st_r)-m['points'])>=0.02 and warn:
                warn(f"week {w} roster {m['roster_id']}: starters sum {sum(pp.get(x,0) for x in st_r):.2f} != Sleeper total {m['points']:.2f} (kept Sleeper's)")
            POA['w'][str(w)][str(m['roster_id'])]=[m['matchup_id'],m['points'],','.join(ent(x,pp.get(x,0)) for x in st),','.join(ent(x,v) for x,v in pp.items() if x not in st_r)]
            for x in pp:
                if x not in HM and x not in POA['m']:
                    mm=M8.get(x) or PL.get(x) and [PL[x].get('full_name') or x,PL[x].get('position')]
                    POA['m'][x]=[(mm or [x,'?'])[1],(mm or [x])[0]]
    return POA
def dumps(POA):return json.dumps(POA,ensure_ascii=False)  # season_replay.py's W_ serialisation
def main(D):
    J=lambda f:json.load(open(P+f,encoding='utf-8'))
    r=subprocess.run(['node',P+'pull.mjs','poresults',str(D)],cwd=P,capture_output=True,text=True)
    if r.returncode:
        L_=[x.strip() for x in (r.stderr or '').splitlines() if x.strip()];E_=[x for x in L_ if 'Error' in x]
        raise RuntimeError('pull failed: '+((E_ or L_ or ['exit %d'%r.returncode])[0])[:300])
    X=json.loads(r.stdout)
    if not X.get('weeks'):print('po results: no finished playoff week (last complete week',D,'); po_actual.json untouched');return
    ws=[]
    POA=build(X['bracket'],X['losers'],lambda w:X['mu'][str(w)],X['weeks'],J('pull_po.json'),J('hist.json')['m'],J('pull_pts.json'),J('pull8.json')['META'],X['pl'],
              strict=False,warn=ws.append)
    for x in ws:print('WARNING po results:',x,file=sys.stderr)
    s=dumps(POA);f=P+'po_actual.json'
    if os.path.exists(f) and open(f,encoding='utf-8').read()==s:print('po results: weeks',X['weeks'],'unchanged');return
    open(f+'.tmp','w',encoding='utf-8').write(s);os.replace(f+'.tmp',f)
    print('po results: weeks',X['weeks'],'->',sum(len(v) for v in POA['w'].values()),'roster-weeks written')
if __name__=='__main__':
    try:main(int(sys.argv[1]))
    except Exception as ex:
        try:os.remove(P+'po_actual.json.tmp')
        except OSError:pass
        print(f'WARNING po results failed (previous po_actual.json kept): {type(ex).__name__}: {ex}',file=sys.stderr)
    sys.exit(0)
