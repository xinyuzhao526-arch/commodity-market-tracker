
(()=>{
let heat=true;
function enhance(){
 const host=document.querySelector('.product-research-home'),head=host?.querySelector('.section-header');
 if(!head||head.querySelector('.switch-v2'))return;
 const controls=document.createElement('div');controls.className='switch-v2';
 controls.innerHTML='<button type="button">标准视图</button><button type="button">涨跌热力图</button>';
 head.append(controls);
 for(const b of host.querySelectorAll('button[data-product]')){
 const v=parseFloat(b.querySelector('span')?.textContent.replace('−','-'));
 b.style.setProperty('--heat-color',v>0?'var(--red)':'var(--green)');
 b.style.setProperty('--heat-weight',Number.isFinite(v)?Math.min(22,3+Math.abs(v)*4)+'%':'0%');
 }
 function apply(){host.classList.toggle('heat-on',heat);[...controls.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===heat)))}
 controls.firstChild.onclick=()=>{heat=false;apply()};controls.lastChild.onclick=()=>{heat=true;apply()};apply()
}
window.enhanceProducts=enhance
})();

(()=>{
const [F,C,K]=PUBLIC3,old=render,nav=['异常监测','宏观监测','跨品种','期限结构','季节性','海外持仓','策略检验','研究日志','数据来源'],fn=[alerts,macro,pairs,curve,season,cot,back,notes,source],
M={DFII10:'10年实际利率',DGS10:'10年美债',DGS2:'2年美债',T10YIE:'10年盈亏平衡通胀率',DTWEXBGS:'广义美元指数',DEXCHUS:'美元兑人民币',VIXCLS:'VIX',DCOILBRENTEU:'布伦特现货',WALCL:'美联储总资产'},
N={'088691':'黄金','084691':'白银','085692':'铜','067651':'WTI','005602':'大豆','026603':'豆粕','007601':'豆油'},
names=Object.fromEntries(PUBLIC_NAMES.map(x=>[x.code,x.name])),codes=Object.keys(names).filter(k=>K[k]),opts=Object.fromEntries(codes.map(k=>[k,names[k]]))
let tab=0,a='au',b='ag',mk='DFII10',ck='088691',op='比价',span=250,zlim=2,fast=5,slow=20,cost=3,charts=[],rows=[],log=[],key='commodity-notes-v3'
try{log=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
const end=x=>x.at(-1),f=(x,n=2)=>Number.isFinite(x)?x.toLocaleString('zh-CN',{minimumFractionDigits:n,maximumFractionDigits:n}):'—',pct=x=>Number.isFinite(x)?f(x*100)+'%':'—',mean=x=>x.reduce((p,q)=>p+q,0)/x.length,sd=x=>Math.sqrt(mean(x.map(v=>(v-mean(x))**2))),pos=x=>pct(x.filter(i=>i<=end(x)).length/x.length),val=x=>x.map(r=>r[1]),ret=x=>x.slice(1).map((r,i)=>r[1]/x[i][1]-1),
tone=x=>'<span class="'+(x>0?'up':x<0?'down':'neutral')+'">'+pct(x)+'</span>',
sec=(h,t)=>'<section><h2>'+h+'</h2>'+t+'</section>',p=t=>'<p>'+t+'</p>',row=t=>'<div class="row3">'+t+'</div>',cards=x=>'<div class="cards3">'+x.map(([h,v,n])=>'<div>'+h+'<strong>'+v+'</strong><small>'+n+'</small></div>').join('')+'</div>',
sel=(label,id,obj,k)=>'<label>'+label+'<select id="l'+id+'">'+Object.entries(obj).map(([x,n])=>'<option value="'+x+'" '+(x==k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>',pick=()=>sel('品种','a',opts,a),period=()=>sel('窗口','span',{60:'60期',120:'120期',250:'250期',750:'750期',2000:'全部'},span),
table=(h,r)=>{rows.push([h,...r]);return '<div class="scroll3"><table><thead><tr>'+h.map(i=>'<th>'+i+'</th>').join('')+'</tr></thead><tbody>'+r.map(x=>'<tr>'+x.map(i=>'<td>'+i+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'},
plot=(h,x,n=2)=>{const i=charts.push([x,n]);return sec(h,'<output></output><canvas aria-label="'+h+'" id="plot'+i+'"></canvas>')},
join=(x,y)=>{let m=new Map(y);return x.filter(r=>m.has(r[0])).map(([d,v])=>[d,v,m.get(d)])},
corr=(x,y)=>{let u=mean(x),v=mean(y);return mean(x.map((q,i)=>(q-u)*(y[i]-v)))/sd(x)/sd(y)},
rolling=(x,diff=false)=>{let u=ret(x),v=x.slice(1).map((r,i)=>diff?r[2]-x[i][2]:r[2]/x[i][2]-1);return [20,60,120].map(n=>[n,u.length>=n?corr(u.slice(-n),v.slice(-n)):NaN])},
corrCards=(x,diff)=>cards(rolling(x,diff).map(([n,v])=>[n+'期相关系数',f(v,3),'截至 '+(end(x)?.[0]||'—')]))
function rollingPlot(x,diff=false){
let v=x.slice(-Math.min(span+60, x.length)).map((r,i,t)=>i<60?null:[r[0],rolling(t.slice(i-60,i+1),diff)[1][1]]).filter(r=>r&&Number.isFinite(r[1]))
return v.length>1?plot('60期滚动相关系数 · '+names[a]+' 与 '+(diff||tab===1?M[mk]:names[b]),v,3):''
}
function paint(){
 charts.forEach(([x,n],i)=>{let c=$('#plot'+(i+1));if(!c||!x.length)return;let w=c.clientWidth,H=254,g=c.getContext('2d'),st=getComputedStyle(c),ink=k=>st.getPropertyValue('--'+k).trim(),lo=Math.min(...val(x)),hi=Math.max(...val(x)),gap=(hi-lo||1)*.08;lo-=gap;hi+=gap
 const X=j=>76+(w-92)*j/Math.max(1,x.length-1),Y=v=>12+208*(hi-v)/(hi-lo)
 function draw(k){c.width=w*2;c.height=H*2;g.scale(2,2);g.font='11px Arial';g.fillStyle=ink('muted');g.strokeStyle=ink('line')
 for(let j=0;j<=4;j++){let v=lo+(hi-lo)*j/4;g.fillText(f(v,n),0,Y(v)+4);g.beginPath();g.moveTo(76,Y(v));g.lineTo(w,Y(v));g.stroke()}
 let m=w<500?2:5;for(let j=0;j<m;j++){let l=Math.round((x.length-1)*j/(m-1));g.fillText(x[l][0],Math.min(w-65,X(l)-20),244)}
 g.beginPath();x.forEach((r,l)=>g.lineTo(X(l),Y(r[1])));g.strokeStyle=ink('accent');g.lineWidth=1.8;g.stroke();g.lineTo(X(x.length-1),220);g.lineTo(76,220);let fill=g.createLinearGradient(0,0,0,220);fill.addColorStop(0,'#4379ed36');fill.addColorStop(1,'#4379ed02');g.fillStyle=fill;g.fill()
 g.beginPath();g.moveTo(X(k),12);g.lineTo(X(k),220);g.lineWidth=.7;g.stroke();g.beginPath();g.arc(X(k),Y(x[k][1]),4,0,Math.PI*2);g.fillStyle=ink('accent');g.fill();c.previousElementSibling.textContent=x[k][0]+'   ·   '+f(x[k][1],n)}
 draw(x.length-1);c.onpointermove=e=>draw(Math.max(0,Math.min(x.length-1,Math.round((e.clientX-c.getBoundingClientRect().left-76)/(w-92)*(x.length-1)))))})
}
function alerts(){
let latest=codes.map(k=>end(K[k])[0]).sort().at(-1);
let x=codes.map(k=>{let h=K[k],r=ret(h.slice(-62)),base=r.slice(0,-1),z=(end(r)-mean(base))/sd(base);return [k,end(h)[0],end(h)[1],end(r),z]}).filter(r=>Number.isFinite(r[4])&&K[r[0]].length>=62&&r[1]===latest).sort((u,v)=>Math.abs(v[4])-Math.abs(u[4]))
let hit=x.filter(r=>Math.abs(r[4])>=zlim)
return '<div class="lead3"><h2>'+hit.length+' 个品种的日涨跌幅偏离近期均值至少 '+zlim+' 个标准差</h2>'+p('波动偏离最大的是'+names[x[0][0]]+'，当日涨跌幅 '+pct(x[0][3])+'。点击品种查看月度表现。')+'</div>'+row(sel('阈值','zlim',{1:'1σ',1.5:'1.5σ',2:'2σ',2.5:'2.5σ',3:'3σ'},zlim))+sec('主连波动偏离 · '+latest+' · '+x.length+' 个有效样本',table(['品种','日期','主连收盘','日涨跌','Z值','状态'],x.map(([k,d,v,r,z])=>['<button data-go="'+k+'">'+names[k]+'</button>',d,f(v),tone(r),f(z),Math.abs(z)>=zlim?'● 需核查':'常规']))+p('新浪主连收盘收益减此前60期均值，再除以此前60期总体标准差。仅纳入与最新主连同日且历史充足的序列。主连换月可造成跳价。'))}
function macro(){
let h=F[mk],x=join(K[a],h),rate=k=>['DFII10','DGS10','DGS2','T10YIE'].includes(k),unit=k=>rate(k)?'%':k==='WALCL'?'百万美元':k==='DCOILBRENTEU'?'美元/桶':k==='DEXCHUS'?'元/美元':'点'
return row(sel('指标','mk',M,mk)+pick()+period())+plot(M[mk]+' · '+unit(mk),h.slice(-span),mk==='DEXCHUS'?4:2)+corrCards(x,rate(mk))+p(names[a]+'与'+M[mk]+'按共同日期计算变动的皮尔逊相关。利率用差分，其余用收益率。美国与中国收盘时点不同，周度指标按周对齐，仅供事后比较。')+rollingPlot(x,rate(mk))+sec('宏观数据快照',table(['指标','日期','数值','周变化','月变化','近3年分位'],Object.entries(F).map(([k,v])=>{let [d,q]=end(v),chg=t=>{let l=end(v.filter(r=>Date.parse(r[0])<=Date.parse(d)-t*86400000))[1];return rate(k)?f((q-l)*100,0)+' bp':pct(q/l-1)};return [M[k],d,f(q,k==='DEXCHUS'?4:2)+' '+unit(k),chg(7),chg(30),pos(val(v.filter(r=>Date.parse(d)-Date.parse(r[0])<=1095*86400000)))]})))}
function pairs(){
let h=join(K[a],K[b]),u=op==='比价',gold=a==='au'&&b==='ag'&&u,x=h.map(([d,v,w])=>[d,u?v*(gold?1000:1)/w:v-w]).slice(-span),y=val(x)
return row(['au-ag','cu-al','hc-rb','y-m','y-p','rb-i'].map(t=>'<button data-pair="'+t+'">'+t.split('-').map(k=>names[k]).join('/')+'</button>').join(''))+row(pick()+sel('运算','op',{比价:'÷ 比价',价差:'− 价差'},op)+sel('对照','b',opts,b)+period())+(a===b||!x.length?p('请选择两个有重合交易日的不同品种。'):cards([['最新'+op,f(end(y),3),end(x)[0]],['历史分位',pos(y),x.length+' 个共同观测'],['偏离均值',f((end(y)-mean(y))/sd(y))+' σ','窗口均值 '+f(mean(y),3)]])+plot(names[a]+' / '+names[b]+' · '+op,x,3)+corrCards(h,false)+p('相关性按共同交易日收盘收益率计算，独立于图表窗口。'+(gold?'金银比已将黄金换算为元/千克。':'按原报价直接计算，请核对计量单位及合约差异。'))+rollingPlot(h))}
function curve(){

let ms=DATA.markets.filter(m=>m.contracts.length>1),m=ms.find(m=>m.code===a)||ms[0],month=r=>{let t=r.contract.match(/\d+/)[0];return +(t.length===3?'2'+t:t)},x=m.contracts.filter(r=>r.close>0&&r.date===DATA.asOf).sort((a,b)=>month(a)-month(b)),z=x.filter(r=>r.volume>0)
if(!ms.some(r=>r.code===a))return row(pick())+p('该品种没有可用的交易所多合约快照，请选择其他品种。');return row(sel('品种','a',Object.fromEntries(ms.map(r=>[r.code,r.name])),m.code))+(z.length>=2?cards([['近月',z[0].contract.toUpperCase(),f(z[0].close)],['次月（有成交）',z[1].contract.toUpperCase(),f(z[1].close)],['近月减次月',f(z[0].close-z[1].close),m.unit]]):p('有成交的合约不足两个。'))+(x.length?plot(m.name+' · 各到期合约收盘价（'+m.unit+'）',x.map(r=>[r.contract.toUpperCase(),r.close]))+sec('合约明细',table(['合约','收盘','结算','成交量','持仓量','与代表合约价差'],x.map(r=>[r.contract.toUpperCase(),f(r.close),f(r.settle),f(r.volume,0),f(r.oi,0),f(r.close-m.main.close)]))):'')+p('原站 '+DATA.asOf+' 合约快照，横轴按交割月排序、等距展示。近月价差跳过零成交合约，未接入现货基差和历史曲线。')}
function season(){
let h=K[a],g={};for(let [d,v] of h)g[d.slice(0,7)]=v
let yrs={},months=Array.from({length:12},()=>[]),prev
for(let [d,v] of Object.entries(g)){let [y,m]=d.split('-').map(Number),id=y*12+m
if(prev&&prev.id===id-1){let r=v/prev.v-1;(yrs[y]??=Array(12).fill(null))[m-1]=r;if(d!==end(h)[0].slice(0,7))months[m-1].push(r)}prev={id,v}}
let cell=v=>v==null?'—':'<span style="display:block;border-radius:4px;padding:5px;background:color-mix(in srgb,var(--'+(v>0?'red':'green')+') '+Math.min(42,Math.abs(v)*300+5)+'%,transparent)">'+pct(v)+'</span>'
return row(pick())+sec(names[a]+' · 月度收益热力图',table(['年份',...months.map((_,i)=>i+1+'月')],Object.entries(yrs).reverse().map(([y,v])=>[y,...v.map(cell)]).concat([['均值',...months.map(v=>v.length?cell(mean(v)):'—')],['上涨比例',...months.map(v=>pct(v.filter(t=>t>0).length/v.length))],['样本数',...months.map(v=>v.length)]]))+p('按相邻月份最后可得收盘价计算，最新月份为月内累计，不计入统计。缺月不补值。新浪主连未做换月调整。'))+plot(names[a]+' · 主连走势',h)}
function cot(){
let x=C[ck],r=end(x)
return row(sel('市场','ck',N,ck))+cards([['管理基金净持仓',f(r[1],0)+' 手',r[0]],['较上周变化',f(r[1]-x.at(-2)[1],0)+' 手','期货单列'],['净持仓占比',pct(r[1]/r[4]),'分母为总持仓'],['样本分位',pos(val(x)),x.length+' 期']])+plot(N[ck]+' · 管理基金净持仓（手）',x,0)+sec('CFTC 分项持仓 · 历史周报',table(['统计日','多头','空头','净持仓','总持仓'],[...x].reverse().map(([d,v,l,s,o])=>[d,...[l,s,v,o].map(i=>f(i,0))]))+p('统计日并非报告发布日期。净持仓为管理基金多头减空头，不含跨期套利栏。'))}
function back(){
let v=K[a],y=val(v),wealth=1,high=1,dd=0,n=0,last=0,path=[],tr=[],ma=(i,k)=>mean(y.slice(i-k,i))
for(let i=slow+1;i<v.length;i++){let holding=+(ma(i-1,fast)>ma(i-1,slow)),change=Math.abs(holding-last);wealth*=1+holding*(y[i]/y[i-1]-1)-change*cost/10000;high=Math.max(high,wealth);dd=Math.min(dd,wealth/high-1);path.push([v[i][0],wealth]);if(change){n++;tr.push([v[i-1][0],holding?'转多':'平仓',f(y[i-1])])}last=holding}
return row(pick()+sel('短均线','fast',{5:5,10:10,15:15},fast)+sel('长均线','slow',{20:20,40:40,60:60,120:120},slow)+sel('单边成本','cost',{0:'0 bp',3:'3 bp',5:'5 bp',10:'10 bp'},cost))+(path.length<30?p('可用日线不足，或请缩短长均线。'):cards([['累计收益',tone(wealth-1),path.length+' 期'],['最大回撤',tone(dd),'按日收盘'],['同期主连变化',tone(end(y)/y[slow]-1),'不扣成本'],['仓位变化',n+' 次','多头 / 空仓']])+plot('双均线模拟净值 · 初始值 1',path,3)+p('第T日收盘后形成信号，下一交易日收盘调整仓位。短均线高于长均线持有1倍多头，否则空仓。每次变仓扣单边成本，末日不强平。未处理主连跳价、保证金、涨跌停或换月成本，仅用于信号探索，无法代表可交易收益。')+sec('模拟调仓记录',table(['执行日','操作','主连收盘'],tr.reverse())))}
function notes(){
return sec('记录研究判断',row(pick()+'<input type="date" id="nd3" value="'+end(K[a])[0]+'" max="'+end(K[a])[0]+'">')+'<textarea id="memo3" placeholder="事件与预期差、传导逻辑、后续验证指标、判断失效条件"></textarea>'+row('<button class="act3" id="save3">保存记录</button><button id="backup3">导出备份</button><label>导入备份<input type="file" id="load3" accept=".json"></label>')+p('记录仅保存在本机当前浏览器。更换文件位置或清理缓存前请导出备份。验证以记录日或此后的首个交易日收盘为基准，超出快照的日期留空。'))+sec('事后验证 · 主连累计涨跌',log.length?table(['品种','记录日期','研究判断','基准日','1日','5日','10日','20日'],log.map(({k,d,t})=>{let x=K[k].filter(r=>r[0]>=d);return [names[k],d,'<div style="white-space:pre-wrap;min-width:210px;max-width:400px;text-align:left;overflow-wrap:anywhere">'+esc(t)+'</div>',x[0]?.[0]||'—',...[1,5,10,20].map(i=>x[i]?tone(x[i][1]/x[0][1]-1):'—')]})):p('暂无记录。可选择历史日期复盘。'))}
function source(){return sec('公开来源与数据截止日',p('离线快照，各序列独立更新。原站的交易所行情、仓单和国内供需统计分别保留原始日期与口径。下表的日期为观测日，不代表当日可取得数据。')+table(['来源 / 指标','起始日','末日','观测数','原站核对'],[...Object.entries(F).map(([k,v])=>['<a target="_blank" href="https://fred.stlouisfed.org/series/'+k+'">FRED · '+M[k]+' ↗</a>',v[0][0],end(v)[0],v.length,k]),...Object.entries(C).map(([k,v])=>['<a href="https://www.cftc.gov/files/dea/history/fut_disagg_txt_2026.zip">CFTC · '+N[k]+' ↗</a>',v[0][0],end(v)[0],v.length,k]),...codes.map(k=>{let v=K[k],m=DATA.markets.find(x=>x.code===k);return ['<a target="_blank" href="https://finance.sina.com.cn/futures/quotes/'+k.toUpperCase()+'0.shtml">新浪 · '+names[k]+' ↗</a>',v[0][0],end(v)[0],v.length,!m?'原站研究范围外':end(v)[0]!==m.main.date?'日期不同':end(v)[1]===m.main.close?'末日收盘一致':'收盘不同，核对合约']})]))+p('分位为窗口内不高于当前值的样本占比。新浪主连和原站代表合约可能选取不同月份，不拼接。沪金单位为元/克，沪银为元/千克，原油为元/桶，其余按交易所报价。')}
function download(data,name){let l=document.createElement('a');l.href=URL.createObjectURL(new Blob([data]));l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)}
function save(){try{localStorage.setItem(key,JSON.stringify(log))}catch{alert('浏览器未允许保存，请导出备份。')}draw()}
function draw(){
charts=[];rows=[]
$('#lab3').innerHTML='<div class="tabs3">'+nav.map((n,i)=>'<button data-ltab="'+i+'" class="'+(i===tab?'sel':'')+'">'+n+'</button>').join('')+'</div>'+fn[tab]()
$$('[data-ltab]').forEach(el=>el.onclick=()=>{tab=+el.dataset.ltab;draw()})
$$('[data-go]').forEach(el=>el.onclick=()=>{a=el.dataset.go;tab=4;draw();window.scrollTo(0,0)})
$$('[data-pair]').forEach(el=>el.onclick=()=>{[a,b]=el.dataset.pair.split('-');op=['hc-rb','y-p'].includes(el.dataset.pair)?'价差':'比价';draw()})
for(let [k,set] of Object.entries({a:v=>a=v,b:v=>b=v,mk:v=>mk=v,ck:v=>ck=v,op:v=>op=v,span:v=>span=+v,zlim:v=>zlim=+v,fast:v=>fast=+v,slow:v=>slow=+v,cost:v=>cost=+v})){let e=$('#l'+k);if(e)e.onchange=()=>{set(e.value);draw()}}
if(tab===7){
 $('#save3').onclick=()=>{let d=$('#nd3').value,t=$('#memo3').value.trim();if(!t||!d||d>end(K[a])[0]||d<K[a][0][0])return alert('请填写判断，并选择可用历史区间内的日期。');log.unshift({k:a,d,t});save()}
 $('#backup3').onclick=()=>download(JSON.stringify(log),'研究日志.json')
 $('#load3').onchange=async e=>{try{let list=JSON.parse(await e.target.files[0].text());if(!list.every(r=>codes.includes(r.k)&&typeof r.t==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.d)))throw Error();for(let r of list)if(!log.some(x=>x.d===r.d&&x.k===r.k&&x.t===r.t))log.push(r);save()}catch{alert('备份文件无效')}}
}
$('#export').onclick=()=>{let raw=[...rows,...charts.map(([x])=>[['日期或合约','数值'],...x.map(r=>r.slice(0,2))])];if(!raw.length)return alert('暂无可导出数据');download('\uFEFF'+raw.map(t=>t.map(r=>r.map(v=>{let e=document.createElement('div');e.innerHTML=String(v);let u=e.textContent;if(/^[=+@-]/.test(u)&&!/^[-+]?[0-9,.]+%?$/.test(u))u="'"+u;return '"'+u.replaceAll('"','""')+'"'}).join(',')).join('\r\n')).join('\r\n\r\n'),nav[tab]+'.csv')}
paint()
}
render=function(){
 if(location.hash!=='#lab'){old();window.enhanceProducts();if(state.view==='research')$('#app .page-heading')?.insertAdjacentHTML('afterend','<a href="#lab" class="launch3"><span>进入研究中心　↗</span><span>宏观监测 · 跨品种 · 期限结构 · 季节性 · 海外持仓 · 策略检验 · 研究日志</span></a>');return}
 applyResearchScope();state.view='lab';$$('[data-view]').forEach(e=>e.classList.toggle('active',e.dataset.view==='lab'));$('#breadcrumb').textContent='研究中心';$('#app').innerHTML=heading('研究中心','公开数据快照 · 各序列按实际观测日期展示','COMMODITY RESEARCH')+'<div id="lab3"></div>';terminalSync();draw()
}
window.addEventListener('resize',()=>{if($('#lab3'))paint()});new MutationObserver(()=>{if($('#lab3'))paint()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
})();
