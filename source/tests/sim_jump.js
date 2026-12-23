/* moving the clock must feel instant, and leave believable readings behind */
let w=0,s=0;const R=['2026-12-22','2026-07-15','2024-02-29','2026-03-08'];for(const d of R)for(const m of[0,300,540,750,1050,1439]){S.date=d;S.min=m;const t=performance.now();stepFloors(0,true);warmLifts();const e=performance.now()-t;w=Math.max(w,e);s+=e;const o=FL.slice(1).map(q=>q.T);if(Math.min(...o)<58||Math.max(...o)>90)ok(false,d+' '+m+' floors '+Math.min(...o).toFixed(0)+' to '+Math.max(...o).toFixed(0)+' F')}
ok(w<150,'slowest jump '+w.toFixed(0)+' ms, mean '+(s/24).toFixed(0)+' ms');
S.date='2026-12-16';S.min=660;stepFloors(0,true);warmLifts();ok(avgWait()>0,'wait is known right after a jump while paused: '+avgWait().toFixed(1)+' s');ok(HIST.length>40&&HIST[0].t<=dayNum()*1440+S.min-1380,'24 hours of history after a jump');
ok(NOW.ppl>4500&&NOW.ppl<8500,'Wednesday 11 AM staff inside '+nf(NOW.ppl));S.date='2026-12-25';stepFloors(0,true);ok(NOW.ppl<900,'Christmas Day staff inside '+nf(NOW.ppl));
const y=[0,0];for(let d=0;d<365;d++)y[0]+=visDay(20454+d).N;ok(y[0]>2.3e6&&y[0]<2.95e6,'observatory visits in 2026: '+nf(y[0]));
