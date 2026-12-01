# One-off (brief TN-1, 2026-11-30): BBP team rename "Canton waitlist" -> "Murphy's Law" (short "Canton" -> "Murphy's") in the
# committed data files that are written from the hard-coded team maps and are NOT rewritten by every run (data_block.js and the
# season files are rewritten only by a completed-week pull; drafts.json, summary.json and the Paper Trail audit are kept).
# Raw Sleeper / MFL captures are not touched (history/sleeper_2025.json, history/paper/sleeper_*.json, pull8a.json): the code
# maps them to names by roster id / franchise id (season.py RID, history/teams.json). Run once from the repo root:
#   python3 tools/tn1_rename.py        (idempotent; prints the replacements per file)
# history/summary.json and history/paper/audit.json are then rewritten by their own generators (both sort by team name, so a
# plain replacement leaves them in the old order): history_summary.py and history/paper_audit.py run at the end, offline.
import os,re
P=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'pipeline')+'/'
OLD,NEW,OLDS,NEWS='Canton waitlist',"Murphy's Law",'"Canton"','"Murphy\'s"'
FILES=['data_block.js','eff.json','cmp_extra.json','skill_opt.json','paper_seeds.json','rosters.json','pos/pos.csv',
       'history/drafts.json','history/summary.json','history/paper/events.json','history/paper/audit.json']
for f in FILES:
    p=P+f;s=open(p,encoding='utf-8').read();a,b=s.count(OLD),s.count(OLDS)
    s=s.replace(OLD,NEW).replace(OLDS,NEWS)
    left=[s[max(0,m.start()-30):m.end()+20] for m in re.finditer('Canton',s)]
    open(p,'w',encoding='utf-8').write(s);print(f'{f}: {a} full, {b} short'+(f'; LEFT {left[:3]}' if left else ''))
import subprocess
subprocess.run(['python3',P+'history_summary.py'],cwd=P,check=True,stdout=subprocess.DEVNULL)
subprocess.run(['python3',P+'history/paper_audit.py'],cwd=P,check=True,stdout=subprocess.DEVNULL)
print('summary.json and paper audit regenerated')
