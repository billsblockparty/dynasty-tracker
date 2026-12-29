# Orchestrates the tracker build. Run from anywhere:
#   python3 pipeline/run.py weekly [--force]   after a week completes: pull, refresh season data, rebuild site
#   python3 pipeline/run.py live               in-week: pull live scores for the current week, rebuild site
#   python3 pipeline/run.py build              rebuild site from the committed data only (no network)
import json,os,re,subprocess,sys
P=os.path.dirname(os.path.abspath(__file__))+'/'
def sh(*c):
    print('>',' '.join(c),flush=True);subprocess.run(c,check=True,cwd=P)
def G():return int(re.search(r'const G=(\d+);',open(P+'data_block.js',encoding='utf-8').read()).group(1))
def PW(g):
    """PD-3 (2026-12-04): (live week, finished playoff weeks). g < 14 (regular season): (g+1, []). g == 14: finals.pweek, the
    bracket's current week (15 + the finished playoff weeks in po_actual.json), with the weeks before it; FINAL (Week 17 played):
    (g+1, [15, 16, 17]), i.e. Week 15 re-pulled as before PD-3. Any error: (g+1, []) and one WARNING. Never raises."""
    try:
        if g<14:return g+1,[]
        sys.path.insert(0,P);import finals;w=finals.pweek(P,g)
        return (w or g+1),[x for x in (15,16,17) if x<(w or 18)]
    except Exception as ex:
        print('WARNING run.py: playoff week unknown, using week',g+1,':',repr(ex),file=sys.stderr);return g+1,[]
def build():
    sh('python3',P+'rebuild.py');sh('node',P+'gen.js');sh('python3',P+'build_static.py');sh('python3',P+'build_site.py')
    if os.environ.get('DT_PAST')!='1':subprocess.run(['python3',P+'history_pages.py'],cwd=P)  # MFL season archive pages; never fatal
mode=sys.argv[1] if len(sys.argv)>1 else 'build';force='--force' in sys.argv
MODE0=mode
if mode in('weekly','history') and (mode=='history' or not os.path.exists(P+'history/manifest.json')):
    subprocess.run(['node',P+'history.mjs'],cwd=P)  # never fatal; one-time import of past seasons (MFL 2021-24, Sleeper 2025)
    if mode=='history':mode='weekly'
# draft history (Drafts tab): fetched once, then kept; a 'history' run refetches the unfinished ones
if MODE0 in('weekly','history') and (MODE0=='history' or not os.path.exists(P+'history/drafts.json')):
    subprocess.run(['node',P+'drafts.mjs'],cwd=P)  # never fatal
if MODE0 in('weekly','history'):
    subprocess.run(['node',P+'career.mjs'],cwd=P)  # Drafts tab: career points of every drafted player (never fatal)
if mode=='weekly':
    st=json.loads(subprocess.run(['node',P+'pull.mjs','state'],check=True,cwd=P,capture_output=True,text=True).stdout)
    D=st['done'];D0=D;have=G()  # D0 = uncapped (playoff results, brief PD-1)
    print('last complete week',D,'; data through week',have)
    if D>14:D=14  # regular season ends at week 14; playoffs are projected separately
    if D<=have and not force:
        print('nothing new to process; refreshing playoff projections and rebuilding')
    else:
        for w in range(have+1,D+1) if D>have else [D]:
            # final scores and stat lines for week w (what the in-week updates show), then the season refresh
            sh('node',P+'pull.mjs','live',str(w));sh('python3',P+'score.py',P+'live.json','--no-build')
            sh('node',P+'pull.mjs','weekly',str(w));sh('python3',P+'full_update.py',str(w))
    sh('node',P+'pull.mjs','playoffs');sh('python3',P+'po_write.py')
    # playoff results (brief PD-1, 2026-12-04): finished playoff weeks 15..min(D0,17) -> po_actual.json (Playoffs results,
    # Final placings, FINP); completed-week, daily and push runs alike; no finished playoff week = file untouched; never fatal
    subprocess.run(['python3',P+'po_results.py',str(D0)],cwd=P)
    # Bets tab (brief BT-1d, 2026-12-15): the players of bets.json's player-v-player bets in weeks 15 .. min(D0, the bets' last week)
    # -> bets_pts.json (committed by Save season data); only when bets.json exists; never fatal (one WARNING bets pull, file kept)
    if os.path.exists(P+'bets.json'):subprocess.run(['node',P+'bets_pull.mjs',str(D0)],cwd=P)
    # new stats data (brief newstats-data 2026-11-17): NFL stat lines of completed weeks 1..D, schedule, matchup lists ->
    # nfl_wk.json.gz (read by nflx.py; committed by Save season data). Weekly and midweek runs alike; never fatal.
    # PS-4d (2026-12-16): through the playoff weeks too (D0 = Sleeper's uncapped last complete week, at most 17: the player sheet's
    # game log); RK-1 (2026-12-29): refreshed before midweek.py so roster_files.rosters reads nfl_wk.json.gz for Weeks 1..min(D0, 17)
    # once G == 14; readers that cover the regular season only cap inside themselves (sx_data.tdrel, bets_build.metric)
    subprocess.run(['node',P+'pull.mjs','nfl',str(min(D0,17))],cwd=P)
    if D<=have and not force:  # mid-week rebuild (daily 8:30 AM ET run, a code push): keep the current week's live scores instead of resetting them
        # current rosters (adds, drops, trades, IR / taxi) into rosters.json and wk<G+1>.json, week G+1 projections (2026-11-12); never fatal
        # PD-3 (2026-12-04): in the playoffs (regular season complete) the current week is the bracket's PW (15 + the finished playoff
        # weeks in po_actual.json, written just above), not G+1; regular season and FINAL: PW-1 == have, PW == G+1 (as before)
        pw,fin=PW(have)
        # finished playoff weeks (Weeks 16-17 and after the final): their final scores and stat lines once more (wk<w>.json,
        # stats.json[w]: the played games' lineups on the Playoffs tab), as the Week 15 re-pull did on every daily run before PD-3;
        # a playoff week's last daily run comes before its late games
        for w in fin:
            if w==pw:continue
            if subprocess.run(['node',P+'pull.mjs','live',str(w)],cwd=P).returncode==0:subprocess.run(['python3',P+'score.py',P+'live.json','--no-build'],cwd=P)
        if subprocess.run(['node',P+'pull.mjs','midweek',str(pw-1)],cwd=P).returncode==0:subprocess.run(['python3',P+'midweek.py',str(pw-1)],cwd=P)
        if subprocess.run(['node',P+'pull.mjs','live',str(pw)],cwd=P).returncode==0:subprocess.run(['python3',P+'score.py',P+'live.json','--no-build'],cwd=P)
    subprocess.run(['node',P+'pull.mjs','faab'],cwd=P)  # FAAB balances (never fatal)
    subprocess.run(['node',P+'pull.mjs','wire',str(max(G(),min(D0,17)))],cwd=P)  # THE WIRE (never fatal)
    # Paper Trail: Sleeper transactions, drafts and traded picks (MFL is frozen), then the normalised event list; never fatal
    if os.path.exists(P+'history/paper_pull.mjs') and subprocess.run(['node',P+'history/paper_pull.mjs'],cwd=P).returncode==0:subprocess.run(['python3',P+'history/paper_audit.py'],cwd=P,stdout=subprocess.DEVNULL)
    subprocess.run(['python3',P+'trades.py'],cwd=P)  # Compare / Stats > Trades: new league trades from the Paper Trail pull (never fatal)
    subprocess.run(['node',P+'pull.mjs','top',str(max(G(),min(D0,17)))],cwd=P)  # Players tab: top players by position (never fatal)
    sh('node',P+'pull.mjs','detail',f'1-{max(G()+1,PW(G())[0],min(D0,17))}')  # full stat lines for the Detailed view (all played weeks + current playoff week, DX-1)
    # current NFL teams (trades/signings since the last completed-week pull) into the current week's files; never fatal
    if subprocess.run(['node',P+'pull.mjs','teams',str(G()+1),'full'],cwd=P).returncode==0:subprocess.run(['python3',P+'teams.py'],cwd=P)
    build()
elif mode=='live':
    W=W0=G()+1
    # PD-3 (2026-12-04): in Weeks 16-17 the live week is the bracket's PW; its lineup file wk<PW>.json is written by the daily
    # (weekly-mode) run. Not written yet (no weekly run since the week turned over): today's week G+1, one WARNING
    if W0==15:
        pw=PW(W0-1)[0]
        if pw!=W0:
            if os.path.exists(P+f'wk{pw}.json'):W=pw
            else:print(f'WARNING run.py live: wk{pw}.json missing (no weekly run since Week {pw} began); live scores of week {W0} instead',file=sys.stderr)
    # NFL team changes since the last weekly run (players map read only when week W's projections differ); never fatal.
    # Stays on week G+1 (teams.py applies only that week); Detailed view tracks live week W (DX-1: Matchups playoff weeks 15-17)
    if subprocess.run(['node',P+'pull.mjs','teams',str(W0)],cwd=P).returncode==0:subprocess.run(['python3',P+'teams.py'],cwd=P)
    sh('node',P+'pull.mjs','live',str(W))
    subprocess.run(['node',P+'pull.mjs','detail',str(W)],cwd=P)  # Detailed view (live week W, incl. playoffs); never fatal
    subprocess.run(['node',P+'pull.mjs','faab'],cwd=P)  # FAAB balances; never fatal
    # THE WIRE between weekly runs (waivers, injuries): re-pull when the last pull is over 2 hours old; never fatal
    import datetime as _dtw
    try:
        _pw=json.load(open(P+'pull_wire.json'))['pulled'] if os.path.exists(P+'pull_wire.json') else None
        _old=not _pw or (_dtw.datetime.now(_dtw.timezone.utc)-_dtw.datetime.fromisoformat(_pw.replace('Z','+00:00'))).total_seconds()>7200
    except Exception:_old=True
    # live runs do not save data, so the committed pull stays old: limit re-pulls to the first 10 minutes of each hour
    if _old and _dtw.datetime.now().minute<10:subprocess.run(['node',P+'pull.mjs','wire',str(min(max(G(),W-1),17))],cwd=P)
    sh('python3',P+'score.py',P+'live.json')  # applies scores and runs rebuild/gen/build_static
    sh('python3',P+'build_site.py')
    subprocess.run(['python3',P+'history_pages.py'],cwd=P)  # MFL season archive pages; never fatal
else:
    build()
if os.path.exists(P+'history/log.json') and os.path.isdir(P+'../site'):
    import shutil;shutil.copy(P+'history/log.json',P+'../site/history_log.json')
# TeamHub: standalone page at site/teamhub/ (own Sleeper pull; final weeks only). Never fatal to the main build.
if os.path.isdir(P+'../site'):
    subprocess.run(['python3',P+'teamhub/build.py']+(['--refresh-players'] if mode in('weekly','history','selftest') else []),cwd=P)
