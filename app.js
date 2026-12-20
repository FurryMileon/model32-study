(() => {
  const $ = id => document.getElementById(id);
  const number = (x,n=0) => x == null || x === '' ? '—' : Number(x).toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n});
  const runs=JSON.parse($('bench-data').textContent);
  const builds={A:'Sodium',A1:'Sodium · 1',A2:'Sodium · 2',A3:'Sodium · 3',B:'Face40',C:'Model32',C1:'Model32 · 1',C2:'Model32 · 2'};
  const labels={still:'Still', flight:'Flight', edits:'Edits'};
  function renderTiming(){
    const distance=$('range').value;
    const phase=$('workload').value;
    const metric=$('metric').value;
    const rows=runs.filter(r=>r.rd==distance && r.phase===phase);
    const options={fps:['Mean FPS','1% low','0.1% low','Intervals','Seconds'],time:['P50 ms','P95 ms','P99 ms','P99.9 ms','Worst ms'],memory:['Game MiB','Game peak','Device MiB','Samples','Seconds']};
    const cols={fps:[['fps',1],['low1',1],['low0.1',1],['n',0],['span_s',2]],time:[['p50_ms',3],['p95_ms',3],['p99_ms',3],['p99.9_ms',3],['max_ms',3]],memory:[['process_mib',1],['process_peak_mib',1],['device_mib',1],['nvml_samples',0],['span_s',2]]};
    $('perf-head').innerHTML='<th scope="col">Run</th>'+options[metric].map(k=>`<th scope="col">${k}</th>`).join('');
    $('perf-body').innerHTML=rows.map(r=>`<tr class="${r.arm==='C'?'model':''}"><td>${builds[r.id]}</td>${cols[metric].map(([k,n])=>`<td>${number(r[k],n)}</td>`).join('')}</tr>`).join('');
    const val=(id)=>Number(rows.find(r=>r.id===id)[metric==='memory'?'process_mib':metric==='time'?'p50_ms':'fps']);
    const fmt=(a,b)=>{const d=(val(a)/val(b)-1)*100; return (d>0?'+':'')+number(d,2)+'%'};
    const second=rows.some(r=>r.id==='C2')?`, C2 vs A3 ${fmt('C2','A3')}`:'';
    $('effect').textContent=`${labels[phase]} · ${metric==='memory'?'median game memory':metric==='time'?'median frame interval':'mean FPS'}: C1 vs A1 ${fmt('C1','A1')}${second}. Stock repeat A2 vs A1: ${fmt('A2','A1')}.`;
    $('perf-info').textContent=metric==='memory'?'NVML process memory and whole-device usage are 0.5 s sample medians. Game peak is the highest observed sample in this phase. MiB, not allocator counters.':metric==='time'?'Frame intervals in milliseconds. Lower is better. P99.9 uses few frames, so inspect the raw series.':'FPS = 1,000 / mean interval in ms. Lows use the mean interval of the slowest 1% or 0.1% of frames, rounded up to a whole frame.';
  }
  for(const id of ['range','workload','metric'])$(id).addEventListener('change',renderTiming);
  renderTiming();
  const sets=JSON.parse($('capture-data').textContent);
  const select=(id,items,def)=>{const el=$(id);el.replaceChildren(...Object.entries(items).map(([value,label])=>new Option(label,value)));if(Object.hasOwn(items,def))el.value=def;};
  const lookup=()=>sets[$('series').value].views[$('view').value];
  let diff=false;
  function compare(){
    const scene=lookup();const key=$('pair').value;const [left,right]=key.split('-');const d=scene.pairs[key];
    $('lhs').src=scene.images[left];$('rhs').src=diff?d.delta:scene.images[right];
    $('lhs').alt=builds[left]; $('rhs').alt=diff?'8× peak difference map':builds[right];
    $('ln').textContent=diff?'Peak absolute difference ×8':builds[left]; $('rn').textContent=builds[right];
    $('screen').style.aspectRatio=d.width+'/'+d.height;
    $('screen').classList.toggle('diff',diff);
    $('heat').setAttribute('aria-pressed',String(diff));$('wipe').setAttribute('aria-pressed',String(!diff));
    $('changed').textContent=number(d.changed);$('maxval').textContent=number(d.peak);$('mae').textContent=number(d.mae,5);$('excess').textContent=key==='A1-A2'?'—':number(d.above);
    $('where').textContent=`${d.width} × ${d.height} native PNGs. `+(d.peak?`Peak at (${d.x}, ${d.y}), measured from the upper left. `:'RGB pixels matched. ')+(diff?'Each preview cell retains the highest channel difference in a 6 × 6 area, multiplied by eight and clipped.':'Drag or use the arrow keys to compare resized previews.');
  }
  function pairs(){const pairs=lookup().pairs;select('pair',Object.fromEntries(Object.keys(pairs).map(k=>[k,k.split('-').map(x=>builds[x]).join(' vs ')])),$('pair').value||'A1-C');compare();}
  function views(){ const v=sets[$('series').value].views;select('view',Object.fromEntries(Object.keys(v).map(k=>[k,k.replaceAll('-',' ')])),$('view').value);pairs(); }
  select('series',Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.title])),'distance');
  $('series').addEventListener('change',views);$('view').addEventListener('change',pairs);$('pair').addEventListener('change',compare);
  $('split').addEventListener('input',e=>$('screen').style.setProperty('--cut',`${e.target.value}%`));
  $('heat').onclick=()=>{diff=true;compare()};$('wipe').onclick=()=>{diff=false;compare()};views();
})();
