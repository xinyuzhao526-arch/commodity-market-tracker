"""Refresh the public series independently. Retain verified observations on outage."""
import csv,io,json,math,zipfile,subprocess,os
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta,timezone,date
from pathlib import Path

root=Path(__file__).resolve().parents[1]
path=root/'dist/public-series.json'
F,C,K=json.loads(path.read_text())
today=datetime.now(timezone(timedelta(hours=8)))
day=(today.date()-timedelta(days=int(today.hour<15))).isoformat()

def get(url):
    return subprocess.check_output(['curl','-fsSL','--max-time','35','--retry','1',url],timeout=85)

def merge(store,k,rows):
    good={}
    for d,*nums in rows:
        if date.fromisoformat(d).isoformat()!=d or d>day or not all(math.isfinite(n) for n in nums):continue
        if store is K and nums[0]<=0:continue
        good[d]=nums
    if not good or max(good)<store[k][-1][0]:
        raise ValueError('empty or stale response')
    merged={r[0]:r[1:] for r in store[k]}
    merged.update(good)
    store[k]=[[d,*merged[d]] for d in sorted(merged)]
    print(k,store[k][-1][0],flush=True)

def refresh(k):
    try:
        if k in F:
            raw=get('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+k)
            rows=csv.reader(io.StringIO(raw.decode('utf-8-sig')))
            if next(rows)[1]!=k:raise ValueError('wrong series')
            merge(F,k,([d,float(v)] for d,v in rows if d>='2021-01-01' and v not in ('','.')))
        elif k in K:
            code=k.upper()+'0'
            raw=get('https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_'+code+'=/InnerFuturesNewService.getDailyKLine?symbol='+code+'&_='+day.replace('-',''))
            data=json.loads(raw[raw.index(b'([')+1:raw.rindex(b'])')+1])
            merge(K,k,([r['d'],float(r['c'])] for r in data if r['d']>='2019-12-01'))
        else:
            z=zipfile.ZipFile(io.BytesIO(get(f'https://www.cftc.gov/files/dea/history/fut_disagg_txt_{today.year}.zip')))
            rows=list(csv.reader(z.read(z.namelist()[0]).decode('latin1').splitlines()))
            if rows[0][13:15]!=['M_Money_Positions_Long_All','M_Money_Positions_Short_All']:raise ValueError('wrong COT format')
            for code in C:
                merge(C,code,([r[2],int(r[13])-int(r[14]),int(r[13]),int(r[14]),int(r[7])] for r in rows if r[3]==code))
    except Exception as exc:
        print('Retaining previous series:',k,str(exc)[:140],flush=True)

with ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(refresh,[*F,'COT',*K]))
payload=json.dumps([F,C,K],separators=(',',':'),allow_nan=False)
changed=payload!=path.read_text()
if changed:
    tmp=path.with_suffix('.tmp')
    tmp.write_text(payload,encoding='utf8')
    tmp.replace(path)
if os.getenv('GITHUB_OUTPUT'):
    with open(os.environ['GITHUB_OUTPUT'],'a') as out:print('changed='+str(changed).lower(),file=out)
