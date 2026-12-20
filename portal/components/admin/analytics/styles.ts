export const reportStyles=`
.reports{--edge:#dce7ee;--ink:#0b1e3a;--blue:#005e7d;--muted:#51687c;display:flex;flex-direction:column;flex:1;min-height:0;height:100%;max-width:100%;background:#f5f9fc;color:var(--ink);font:14px/1.5 Inter_400Regular,sans-serif;font-variant-numeric:tabular-nums;container-type:inline-size}
.reports *{box-sizing:border-box;min-width:0}
.reports :is(h1,h2,p){margin:0}
.reports h1,.reports h2,.reports strong{font:normal 24px/1.25 SpaceGrotesk_700Bold,sans-serif;overflow-wrap:anywhere}
.reports h2{font-size:18px}
.reports b,.reports button{font:normal 13px/1.45 Inter_600SemiBold,sans-serif}
.reports p,.reports small,.r-meta,.r-line>span{font:normal 12px/1.55 Inter_400Regular,sans-serif;color:var(--muted)}
.reports small{display:block}
.reports button,.reports input,.reports select{color:var(--blue);background:white;padding:9px 12px;border:1px solid var(--edge);border-radius:9px;cursor:pointer;max-width:100%}
.reports button:disabled{cursor:default}
.reports input,.reports select{font:13px Inter_500Medium,sans-serif;height:39px}
.reports input{cursor:text;width:220px}
.reports button:hover:not(:disabled),.r-scroll tr[aria-selected=true]{background:#edf8fb}
.reports :focus-visible{outline:2px solid #01789e;outline-offset:-2px}
.reports .r-link{color:#01789e;border:0;background:none;padding:5px;text-align:left}
.reports .gain{color:#00766d}.reports .loss{color:#b0374a}
.r-head{padding:16px 26px 0;background:white;border-bottom:1px solid var(--edge)}
.r-line,.r-tabs,.bar-key,.r-actions,.r-kpis,.share-layout,.r-meta,.reports .driver{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.r-line :is(h1,h2,p),.r-meta b{margin-right:auto}
.r-tabs{margin-top:8px;flex-wrap:nowrap;overflow:auto;gap:22px}
.r-tabs button{border:0;border-radius:0;border-bottom:3px solid transparent;padding:10px 0;flex:none;color:var(--muted)}
.r-tabs button[aria-pressed=true]{color:var(--blue);border-color:#01789e}
.r-body{overflow:auto;min-height:0;flex:1}
.r-content{display:grid;gap:16px;max-width:1500px;margin:auto;padding:20px 26px 38px}
.r-card,.r-kpis,.reports [role=alert]{border-radius:16px;border:1px solid var(--edge);background:white;padding:19px 22px;box-shadow:0 3px 9px #0b1e3a04}
.reports [role=alert]{background:#fff8eb;color:#864914;padding:10px}
.r-card>p{margin-top:5px}
.r-kpis{gap:0;padding:0;overflow:hidden;align-items:stretch}
.r-kpis>div,.r-actions button{flex:1;padding:18px 20px;border-left:1px solid var(--edge);font:13px Inter_500Medium,sans-serif;color:var(--muted)}
.r-kpis strong,.r-actions strong{display:block;margin:6px 0;color:var(--ink)}
.r-kpis>div:first-child{background:linear-gradient(115deg,#0b2545,#005e7d);color:white;border:0}
.r-kpis>div:first-child strong{color:#62f2df}
.r-kpis>div:first-child small{color:#d1eef4}
.r-actions{margin-top:14px}
.r-actions button{text-align:left;padding:12px 16px;color:var(--blue);background:#f6fafc}
.r-actions strong{font-size:20px;margin-bottom:0}
.r-pair{display:grid;grid-template-columns:1.15fr 1fr;gap:16px}
.trend{display:flex;flex-direction:column}
.r-bars{display:flex;align-items:end;min-height:176px;flex:1;background:repeating-linear-gradient(to top,#eef4f8 0 1px,transparent 1px 38px);margin:10px 0}
.r-bars button{flex:1;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:7px;background:none;padding:5px 0;border:none;color:var(--muted);font-size:11px}
.r-bars button[aria-pressed=true]{background:#eaf6fa}
.r-bars button b{font-size:11px;color:var(--ink)}
.r-bars button>span{display:block;width:54%;max-width:48px;border-radius:6px 6px 0 0;overflow:hidden}
.r-bars i,.bar-key i,.share-list i{display:block;background:#10d7cd}
.bar-key{font-size:12px;justify-content:space-between;border-top:1px solid var(--edge);padding-top:10px}
.bar-key i,.share-list i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
.bar-key span:first-of-type i{background:#01789e}
.share-layout{margin-top:16px;justify-content:space-around;min-height:195px}
.r-ring{width:clamp(135px,16cqw,186px);aspect-ratio:1;border-radius:50%;padding:0;display:grid;place-items:center}
.r-ring>div{display:grid;place-content:center;text-align:center;background:white;border-radius:50%;width:72%;height:72%;font-size:12px;color:var(--muted)}
.r-ring strong{font-size:19px;color:var(--ink)}
.share-list{flex:1 1 155px}
.share-list button{width:100%;display:grid;grid-template-columns:auto 1fr auto;text-align:left;align-items:center;gap:5px;padding:4px;border:none;color:var(--ink);overflow-wrap:anywhere}
.reports .driver{width:100%;justify-content:space-between;padding:9px 4px;border:none;border-top:1px solid var(--edge);margin-top:5px;border-radius:0;text-align:left}
.r-scroll,.graph-scroll{overflow:auto;margin-top:14px}
.r-scroll table{width:100%;border-collapse:collapse;text-align:right;white-space:nowrap;font-size:13px}
.r-scroll :is(td,th){padding:10px;border-bottom:1px solid var(--edge)}
.r-scroll th{background:#f4f8fb;color:var(--muted);font:12px Inter_600SemiBold}
.r-scroll tr>:first-child{text-align:left;position:sticky;left:0;background:white;max-width:180px;white-space:normal;overflow-wrap:anywhere}
.r-detail{background:#f4f8fb;border-radius:12px;padding:16px;margin:14px 0}
.r-detail .r-scroll{max-height:320px;background:white}
.graph-scroll{background:radial-gradient(#dbe7ef 1px,transparent 1px) 0 0/16px 16px,#f7fbfd;padding:16px;border-radius:14px;margin-bottom:16px}
.graph,.graph-labels{min-width:680px;display:flex;justify-content:space-between;position:relative}
.graph-labels span,.graph>div{width:24%;text-align:center;display:flex;flex-direction:column;justify-content:space-around;position:relative}
.graph-labels span{color:var(--muted);font-size:12px}
.graph>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.graph path{fill:none;stroke:#39bdb9;stroke-width:2}
.graph button{height:58px;box-shadow:0 4px 10px #00344e0a;border-color:#a7d5de}
.graph button span,.graph small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.graph .origin,.graph .origin:hover:not(:disabled){background:var(--ink);color:white}
.graph .origin small{color:#62f2df}
.graph .late{border-color:#dc9ba4}.graph .late small{color:#aa3847}
@media(prefers-reduced-motion:no-preference){
 .r-content{animation:desk-in .22s ease-out}
 .r-bars button>span,.reports button{transition:height .35s ease,background-color .18s ease,transform .18s ease}
 .graph button:hover,.r-actions button:hover{transform:translateY(-2px)}
}
@container(max-width:900px){
 .r-pair{grid-template-columns:1fr}
 .r-kpis>div{flex-basis:50%;border-bottom:1px solid var(--edge)}
 .r-head,.r-content{padding-inline:14px}
 .r-card{padding:15px}
}
@container(max-width:610px){
 .r-head{padding-top:9px}.r-head h1{flex-basis:70%;font-size:19px}
 .r-tabs{gap:16px}.r-tabs button{font-size:12px}
 .r-content{padding:12px;gap:12px}
 .r-actions button{flex-basis:100%;display:flex;align-items:center;justify-content:space-between}
 .r-kpis>div{padding:12px}.r-kpis strong,.r-actions strong{font-size:18px}
 .r-bars button,.r-bars button b{font-size:10px}
 .r-line{gap:6px}.r-line h2{font-size:16px}
 .share-layout{min-height:150px}
 .r-meta{gap:3px}.r-detail{padding:9px}
 .r-scroll tr>:first-child{max-width:115px}
}
`;
