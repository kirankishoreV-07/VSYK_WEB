// Web-only layout. Keep native tab screens mounted when the viewport changes.
export const workspaceStyles = `
.workspace, [data-testid=staff-desk] {
  --rule:#dfe9f0; --depth:0 3px 12px #0b1c3006; font-variant-numeric:tabular-nums;
}
.workspace {max-width:none}
.workspace aside {width:clamp(210px,17vw,258px);flex-shrink:0;padding:24px 16px;gap:5px;
  background:linear-gradient(168deg,#0b1e3a 15%,#06354e 72%,#064f69)}
.workspace aside a {padding:13px 15px;border-radius:10px;color:#e3eff6;font-size:14px}
.workspace aside a:first-child {padding:6px 8px 22px;border-bottom:1px solid #ffffff1c;border-radius:0;color:white}
.workspace aside small {font:11px Inter_600SemiBold;margin:24px 14px 12px}
.workspace aside:lang(ta) a:not(:first-child),.workspace aside:lang(ta) small {font-family:HindMadurai_600SemiBold,sans-serif;letter-spacing:normal}
.workspace aside a.active {color:white;background:#00789e52;box-shadow:inset 3px 0 #10d7cd}
.workspace aside a.active>* {color:#62f5de!important}
.workspace main {background:#f8faff}
.workspace main input,[data-testid=staff-desk] input{min-width:0}
.workspace main [role=button]:focus-visible,.workspace aside a:focus-visible{outline-color:#10d7cd!important}
.payment-plan,.admin-columns>div,.member-columns>div,[data-testid=staff-task],[data-testid=staff-empty] {
  background:white;border:1px solid var(--rule);border-radius:16px;box-shadow:var(--depth);min-width:0;box-sizing:border-box;
}
.payment-plan {padding:clamp(14px,1.6vw,24px);color:#0b1c30;container-type:inline-size}
.payment-plan header,.plan-counts {display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
.payment-plan h2 {font:19px SpaceGrotesk_700Bold;margin:0 0 4px}
.payment-plan header>div:first-child {font:13px Inter_400Regular;color:#546981;overflow-wrap:anywhere}
.payment-plan h2 {color:#005e7d}
.plan-counts {gap:14px;justify-content:flex-start}
.plan-counts span {font:12px Inter_500Medium;color:#46596c;text-transform:capitalize}
.plan-counts b {font:14px Inter_700Bold;color:var(--status)}
.payment-plan .paid {--status:#006a65;--wash:#e5f7f3}
.payment-plan .partial {--status:#875300;--wash:#fff6dc}
.payment-plan .overdue {--status:#ba1a1a;--wash:#fff0f0}
.payment-plan .future {--status:#546981;--wash:#f1f5f9}
.payment-plan ol {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,86px),1fr));padding:0;margin:18px 0 0;gap:8px;list-style:none}
.payment-plan li {position:relative;padding:11px 4px;text-align:center;background:var(--wash);border-radius:8px;color:var(--status);font:12px Inter_500Medium}
.payment-plan strong {display:block;text-transform:capitalize;font:14px Inter_700Bold;margin-top:4px}
.payment-plan em {position:absolute;top:-5px;right:-3px;font:10px Inter_700Bold;background:#ffdf87;color:#593b00;border-radius:12px;padding:3px}
@container(min-width:570px){.payment-plan ol:not(.dense){grid-template-columns:repeat(6,minmax(0,1fr))}}
@container(max-width:300px){.payment-plan ol{grid-template-columns:repeat(2,minmax(0,1fr))}.plan-counts{gap:8px}}
[data-testid=payment-tools] {z-index:3}
[data-testid=payment-table]{container-type:inline-size}
.payment-head{display:none}
[data-testid=payment-row]::after{content:'+';position:absolute;right:18px;bottom:18px;color:#01789e;font:20px SpaceGrotesk_600SemiBold}
[data-testid=payment-row][aria-expanded=true]::after{content:'−'}
@media(min-width:960px){
 [data-testid=payment-tools]{flex-direction:row}
 [data-testid=payment-tools]>div{flex:1}
}
@container(min-width:680px){
 .payment-head,[data-testid=payment-row]{display:grid;grid-template-columns:1fr 1fr 1.15fr 1.1fr 1.15fr .85fr;gap:10px;align-items:center;padding:15px 40px 15px 20px}
 .payment-head{background:#edf4fa;font:12px Inter_600SemiBold;color:#46596c}
 [data-testid=payment-row]>div:nth-child(-n+2){display:contents}
 [data-testid=payment-row]>div:first-child>div:nth-child(2){justify-self:start}
 [data-testid=payment-row]>div:first-child>div:first-child{flex-wrap:wrap}
 [data-testid=payment-row]>div:nth-child(2)>div{width:auto;overflow-wrap:anywhere}
 [data-testid=payment-row]>div:nth-child(2)>div>div:first-child{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 [data-testid=payment-row]>div:nth-child(3){grid-column:1/-1}
 [data-testid=payment-row]:hover,[data-testid=payment-row][aria-expanded=true]{background-color:#f1f9fc}
 [data-testid=payment-row]::after{bottom:auto;top:14px}
}
.group-tools {display:flex;flex-direction:column}
.group-tools>div:first-child {min-width:0}
@media(min-width:760px){.group-tools{flex-direction:row;align-items:center;justify-content:space-between}.group-tools>div:last-child:not(:first-child){flex-shrink:0}}
.dashboard-tools,.member-columns,.admin-columns{display:grid;gap:18px;grid-template-columns:minmax(0,1fr)}
.dashboard-tools {margin-bottom:20px;gap:14px}
.dashboard-tools>* {margin:0;min-width:0}
.dashboard-tools [role=button] {border-radius:12px;min-height:46px;height:auto;padding:12px;box-shadow:var(--depth)}
[data-testid=admin-heading] {height:74px;padding-inline:24px;box-shadow:none;border-bottom:1px solid var(--rule)}
[data-testid=admin-heading]>div:first-child>div:last-child {font-size:24px;color:#0b1c30}
[data-testid=admin-metrics],[data-testid=member-metrics] {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:0}
[data-testid=admin-metrics]{margin-bottom:20px}
[data-testid=admin-metrics]>div,[data-testid=member-metrics]>div {
  width:auto;min-width:0;overflow-wrap:anywhere;border-radius:16px;box-shadow:var(--depth);border:1px solid var(--rule);justify-content:center;
}
[data-testid=member-metrics]>div:first-child {grid-column:1/-1}
[data-testid=member-metrics]>div:not(:first-child)>div:first-child,
[data-testid=admin-metrics]>div:not(:first-child)>div:first-child {font-size:11px;color:#546981;letter-spacing:.06em}
[data-testid=admin-metrics]>div:not(:first-child)>div:nth-child(2),
[data-testid=member-metrics]>div:not(:first-child)>div:nth-child(2){font-size:clamp(20px,1.7vw,29px);color:#0b1c30}
[data-testid=admin-metrics]>div:first-child {grid-column:1/-1}
[data-testid=member-metrics]>div:nth-child(2)>div:last-child div {color:#006a65}
[data-testid=member-metrics]>div:nth-child(2)>div:last-child svg path {fill:#006a65}
[data-testid=payment-row]{width:100%;text-align:left}
[data-testid=payment-row]:focus-visible{outline-offset:-3px!important}
.workspace [data-testid=portfolio-value], [data-testid=staff-metrics]>div:first-child {
  background:linear-gradient(118deg,#0b1e3a,#005e7d 85%,#01789e);overflow:hidden;border:0;isolation:isolate;
}
[data-testid=portfolio-value]::before,[data-testid=staff-metrics]>div:first-child::before {
  content:"";position:absolute;pointer-events:none;inset:0;z-index:-1;
  background:repeating-radial-gradient(ellipse 60% 95% at 102% 142%,transparent 0 7px,#62f5de4a 8px,transparent 9px);
  mask-image:linear-gradient(125deg,transparent 38%,black);
}
.workspace [data-testid=portfolio-value] div,[data-testid=staff-metrics]>div:first-child div {color:white!important}
.workspace [data-testid=portfolio-value]>div:nth-child(2) {font-size:clamp(22px,2.4vw,40px);line-height:1.22}
.workspace [data-testid=portfolio-value]>div:last-child div {color:#87f4e4!important}
.workspace [data-testid=portfolio-value] svg path {fill:#87f4e4}
.member-columns>div,.admin-columns>div {padding:20px;margin:0;align-self:start}
.member-columns>div:last-child {padding-bottom:20px!important}
.member-columns>div:first-child>[role=button] {background:#f5fafc;box-shadow:none;border-radius:12px}
[data-testid=staff-desk] {background:#f5f9fc}
[data-testid=staff-heading] {padding:20px max(18px,calc((100% - 980px)/2));background:#0b1e3a;gap:14px}
[data-testid=staff-heading]>div:nth-child(2)>div {color:white}
[data-testid=staff-heading]>div:nth-child(2)>div:last-child {color:#b5d9e9}
[data-testid=staff-heading] [role=button] {background:#ffffff14;border-radius:9px;padding-inline:14px}
[data-testid=staff-heading] [role=button] div {color:#87f4e4}
[data-testid=staff-tabs] {padding-inline:max(12px,calc((100% - 980px)/2));background:white}
[data-testid=staff-tabs] [role=tab] {flex:0 1 auto;padding-inline:22px;min-height:54px}
[data-testid=staff-tabs] [aria-selected=true] {background:#eaf8fb}
[data-testid=staff-desk]>div:nth-child(n+3){width:100%;max-width:1012px;align-self:center}
[data-testid=staff-metrics]>div {padding:22px;gap:5px;border:1px solid var(--rule);box-shadow:var(--depth)}
[data-testid=staff-metrics]>div>div:last-child {font-size:28px}
[data-testid=staff-empty] {padding:60px 18px;gap:10px;text-align:center}
@media(min-width:900px){
 [data-testid=admin-heading]>div:first-child>div:first-child,[data-testid=member-heading]>div:first-child>div:first-child,
 [data-testid=member-heading]>div:first-child>div:last-child:has(>div:nth-child(2))>div:first-child {display:none}
 [data-testid=member-heading]>div:first-child>div:last-child>div:last-child>div:last-child {font-size:21px;line-height:1.35}
 [data-testid=member-heading] {padding-inline:26px;height:74px;box-shadow:none;border-bottom:1px solid var(--rule)}
 [data-testid=admin-metrics]{grid-template-columns:minmax(0,1.32fr) repeat(2,minmax(0,1fr))}
 [data-testid=admin-metrics]>div:first-child{grid-column:1;grid-row:1/3;padding:24px;justify-content:space-between}
 .dashboard-tools{grid-template-columns:minmax(300px,1fr) minmax(0,1.3fr)}
 .dashboard-tools>*:last-child{grid-column:1;grid-row:1}
 .dashboard-tools>*:first-child{grid-column:2;grid-row:1;justify-content:flex-end;align-items:center}
 .dashboard-tools>*:first-child>*{max-width:194px}
 [data-testid=member-metrics]{grid-template-columns:1.15fr 1fr 1.25fr}
 [data-testid=member-metrics]>div:first-child{grid-column:3;grid-row:1}
 [data-testid=member-metrics]>div{padding:22px;gap:8px;min-height:164px}
}
@media(min-width:1130px){
 .admin-columns,.member-columns {grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}
}
@media(max-width:600px){
 [data-testid=staff-heading] {gap:5px;padding:12px}
 [data-testid=staff-heading]>div:first-child {display:none}
 [data-testid=staff-heading] [role=button]{padding-inline:7px}
 [data-testid=staff-tabs] [role=tab]{flex:1;padding-inline:4px}
 [data-testid=staff-metrics]>div{padding:12px}
 [data-testid=staff-metrics]>div>div:last-child{font-size:19px}
 .member-columns>div,.admin-columns>div {padding:12px}
 .member-columns>div:first-child{padding:0;background:none;border:0;box-shadow:none}
 .member-columns {padding-bottom:110px}
 .dashboard-tools [role=button]{padding:8px}
}

.profile-columns{display:grid;gap:20px;grid-template-columns:minmax(0,1fr)}
.group-directory{margin-bottom:22px}
@media(min-width:900px){
 .profile-columns{grid-template-columns:repeat(2,minmax(0,1fr))}
 .profile-columns>div>div:last-child{flex-grow:1}
 [data-testid=profile-banner]{flex-direction:row;flex-wrap:wrap;gap:18px;border-radius:18px;background:linear-gradient(112deg,#0b1e3a,#005e7d);box-shadow:var(--depth)}
 .group-directory{display:flex;align-items:center;gap:16px;justify-content:space-between}
 .group-directory>div:first-child{margin-bottom:0;min-width:0}
 .group-directory>[role=button]{display:grid;grid-template-columns:40px 1fr;column-gap:10px;align-items:center;text-align:left;background:white;border:1px solid var(--rule);border-radius:12px;padding:14px 20px}
 .group-directory>[role=button]>div:first-child{grid-row:1/3;width:40px;height:40px;margin:0}
 .group-directory>[role=button]>div:nth-child(2){font-size:16px}
 [data-testid=group-list]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));column-gap:18px}
 [data-testid=group-list]>div:nth-child(-n+2){grid-column:1/-1}
 [data-testid=staff-task] [role=button]{max-width:200px}
}
/* Measure cards against the panel, including after rotation or resizing. */
.chit-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px}
.chit-strip>div{min-width:0;overflow-wrap:anywhere;border-radius:14px;border-color:var(--rule);box-shadow:var(--depth)}
@media(max-width:700px){
 .chit-strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin}
 .chit-strip>div{flex:0 0 100%;scroll-snap-align:start;padding:16px}
 .chit-strip>div:not(:only-child){flex-basis:94%}
 [data-testid=member-auction]{flex-wrap:wrap;gap:10px}
 [data-testid=member-auction]>div:nth-child(2){min-width:100px}
 [data-testid=member-heading]>div:first-child{flex:1;min-width:0}
 [data-testid=member-heading]>div:first-child>div:last-child{flex:1;min-width:0}
}
@media(prefers-reduced-motion:no-preference){
 @keyframes progress-in{from{transform:scaleX(0)}to{transform:scaleX(1)}}
 [data-testid=chit-progress]{animation:progress-in .42s ease-out;transform-origin:left}
 .chit-strip>div{transition:border-color .2s ease}
 .chit-strip>div:hover{border-color:#01789e}

 @keyframes desk-in {from{transform:translateY(6px);opacity:.8}to{transform:none;opacity:1}}
 @keyframes month-in {from{transform:scaleX(.94)}to{transform:none}}
 .workspace aside a,.workspace main [role=button],[data-testid=staff-desk] [role=tab],.payment-plan li {
   transition:background-color .18s ease,box-shadow .2s ease,translate .18s ease;
 }
 [data-testid=payment-detail],.member-columns,.admin-columns,[data-testid=staff-task],[data-testid=staff-empty],dialog.vsyk[open],.web-login section {animation:desk-in .28s ease-out}
 [data-testid=member-metrics]>div,[data-testid=admin-metrics]>div,[data-testid=staff-metrics]>div {animation:desk-in .32s ease-out backwards}
 [data-testid=member-metrics]>div:first-child,[data-testid=admin-metrics]>div:nth-child(n+4),[data-testid=staff-metrics]>div+div{animation-delay:75ms}
 .payment-plan li {animation:month-in .25s ease-out;transform-origin:left}
 @media(hover:hover){
  .workspace aside a:hover,.workspace main [role=button]:not([data-testid=payment-row]):hover,.payment-plan li:hover {translate:0 -2px}
  .workspace main [role=button]:hover{box-shadow:0 4px 12px #005e7d1a}
 }
}
`;
