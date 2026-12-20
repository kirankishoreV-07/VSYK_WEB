export const adminCss = `
.admin-frame{color:#0b1c30;background:#f5f9fc}
.admin-frame :where(button:not([class*="css-"]),select){font:14px Inter_600SemiBold,sans-serif;cursor:pointer;color:inherit;border:none;background:none}
.admin-frame button:disabled{opacity:.65;cursor:wait}
.admin-frame aside{padding:22px 16px 14px;gap:12px}
.admin-frame aside nav a,.admin-frame aside nav a:first-child,.admin-frame aside button {
 display:flex;align-items:center;gap:12px;width:100%;font:14px Inter_500Medium,sans-serif;padding:12px 14px;
 border:0;border-radius:10px;box-sizing:border-box;text-align:left;color:#e1eff5
}
.admin-frame aside nav a.active{background:#005e7d;box-shadow:inset 3px 0 #10d7cd;color:white}
.admin-frame aside nav small{display:block;font:10.5px Inter_700Bold,sans-serif;margin:19px 14px 8px;color:#99bdda}
.admin-frame aside button.find-launch{background:#ffffff0d;border:1px solid #ffffff28;color:#def4fa;padding:10px 12px}
.find-launch kbd{margin-left:auto;font:11px Inter_500Medium;color:#c9e2ec}
.admin-frame aside button.admin-exit{margin-top:auto}
.admin-frame aside button:hover,.admin-frame aside nav a:hover{background:#ffffff19}
.admin-stage{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}
.admin-stage main{flex:1;min-height:0}
.compact-bar{display:none}
.admin-find{padding:0;max-width:94vw;width:550px;border:0;border-radius:18px;box-shadow:0 16px 70px #081c3940;color:#0b1c30}
.admin-find::backdrop{background:#081c3980;backdrop-filter:blur(3px)}
.admin-find header,.admin-find section button,.compact-bar button,.compact-bar a {display:flex;align-items:center;gap:12px}
.admin-find header{padding:14px 18px;border-bottom:1px solid var(--rule);color:#01789e}
.admin-find input{font:16px Inter_400Regular;min-width:0;flex:1;border:0;padding:8px;color:#0b1c30}
.admin-find section{padding:8px 12px 14px;max-height:65dvh;overflow:auto}
.admin-find h3,.admin-find p{font:13px Inter_600SemiBold;color:#526477;padding:5px 12px;margin:5px 0}
.admin-find section button{width:100%;padding:12px;border-radius:9px;overflow-wrap:anywhere;text-align:left}
.admin-find section button small{margin-left:auto;color:#526477}
.admin-find section button:hover,.admin-find section button[aria-current]{background:#ecf8fb;color:#005e7d}
.admin-frame [data-testid=admin-heading]{justify-content:space-between}
.admin-frame .desk-primary,.admin-frame .desk-secondary,.admin-frame .daily-actions button {
 display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 16px;border-radius:10px;min-height:42px;
 color:#005e7d;border:1px solid #ccdee7;background:white;font:14px Inter_600SemiBold,sans-serif
}
.admin-frame .desk-primary,.admin-frame .daily-actions button:last-child{background:#005e7d;color:white;border-color:#005e7d}
.daily-actions{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px}
.daily-actions button:nth-child(3){margin-left:auto}
.finance-summary{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:14px;margin-bottom:20px}
.admin-frame .finance-summary button{
 background:#fff;border:1px solid var(--rule);border-radius:16px;padding:19px;text-align:left;min-width:0;
 display:grid;grid-template-columns:auto 1fr;gap:8px 10px;align-items:center;color:#526477;box-shadow:var(--depth);
 font:14px Inter_500Medium,sans-serif
}
.finance-summary strong{grid-column:1/-1;font:clamp(22px,2vw,31px)/1.2 SpaceGrotesk_700Bold;color:#0b1c30;overflow-wrap:anywhere}
.admin-frame .finance-summary .fund-total{grid-row:span 2;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;
 background:linear-gradient(128deg,#0b1e3a 5%,#005e7d 92%);color:#d6eff8;position:relative;isolation:isolate;overflow:hidden;border:none;padding:26px}
.fund-total:before{content:'';inset:0;position:absolute;z-index:-1;background:repeating-radial-gradient(ellipse 62% 94% at 99% 140%,transparent 0 7px,#62f5de55 8px,transparent 9px);mask-image:linear-gradient(135deg,transparent 32%,black)}
.fund-total strong{font-size:clamp(26px,2.6vw,42px);color:white;max-width:100%}
.fund-total>span:last-child{color:#87f4e4}
.directory-tools{display:flex;gap:12px;margin-bottom:18px}
.directory-tools>div{flex:1;min-width:0;margin:0}
.admin-frame .directory-tools select{padding:10px 30px 10px 14px;border:1px solid var(--rule);border-radius:12px;background:white}
.customer-directory{border-radius:16px;background:white;border:1px solid var(--rule);overflow:hidden;font:14px Inter_400Regular;color:#46596c}
.customer-directory header,.customer-directory p{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;gap:10px;flex-wrap:wrap}
.customer-directory h2{margin:0;font:19px SpaceGrotesk_700Bold;color:#0b1c30}
.customer-labels,.customer-record{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr) minmax(0,1fr) 118px;align-items:center;gap:12px;padding:12px 20px;overflow-wrap:anywhere}
.customer-labels{background:#edf4fa;font:12px Inter_600SemiBold}
.customer-record{border-top:1px solid #edf2f6}
.customer-record:hover,.customer-record:focus-within{background:#f6fbfd}
.admin-frame .customer-name{display:flex;align-items:center;gap:12px;padding:0;color:#0b1c30;text-align:left;overflow-wrap:anywhere}
.customer-name strong{font:15px Inter_600SemiBold}
.customer-name span{background:#e8f7fa;color:#005e7d;width:39px;height:39px;flex-shrink:0;display:grid;place-items:center;border-radius:50%}
.admin-frame .open-payments{color:#005e7d;background:#eaf7fb;border-radius:9px;min-height:40px}
.admin-frame .customer-name:hover strong{text-decoration:underline}
.queue-figures{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:14px 16px}
.queue-figures>div{width:auto;min-width:0}
.admin-frame [data-testid=group-context]{background:white}
.record-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 16px 10px}
.record-tabs [role=tab]{padding:11px 14px;border:0;border-radius:9px;min-height:40px;justify-content:center}
.record-tabs [role=tab][aria-selected=true]{background:#e3f5fa;box-shadow:inset 0 -2px #01789e}
.record-tabs [role=tab]:hover{background:#edf4fa}
@media(min-width:900px){
 .admin-frame [data-testid=queue-operations]{flex-direction:row;align-items:center;gap:24px}
 [data-testid=queue-operations]>div:first-child{flex:1;margin:0}
 [data-testid=queue-operations]>div:last-child{width:310px}
}
@media(max-width:899px){
 .compact-bar{display:flex;align-items:center;justify-content:space-between;background:#0b1e3a;color:white;padding:6px 10px}
 .compact-bar button{min-height:40px;gap:5px}
 .compact-bar a{font:16px SpaceGrotesk_700Bold;color:white;gap:7px;text-decoration:none}
 .admin-frame aside{display:none}
 .admin-find{margin:12px auto}
 .admin-frame [data-testid=admin-heading]{height:62px;padding-inline:14px}
 .admin-frame [data-testid=admin-heading]>div:first-child>div:first-child{display:none}
 .queue-figures{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:760px){
 .finance-summary,.daily-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}
 .daily-actions button:nth-child(3){margin-left:0}
 .admin-frame .daily-actions button{padding:10px 4px;font-size:13px;gap:4px}
 .admin-frame .finance-summary .fund-total{grid-column:1/-1;grid-row:auto;padding:18px}
 .admin-frame .finance-summary button{padding:14px;gap:5px;font-size:12px}
 .customer-labels{display:none}
 .customer-record{grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:12px}
 .customer-record>span{grid-column:1;font-size:12px;padding-left:45px}
 .customer-record .open-payments{grid-column:2;grid-row:1/4;font-size:12px}
 .admin-frame .customer-name{gap:6px}
 .directory-tools{flex-direction:column}
 .directory-tools>div{flex:auto}
 .customer-directory header{padding:15px}
 .admin-frame .desk-primary,.admin-frame .desk-secondary{padding:8px 10px;font-size:13px}
 .admin-frame [data-testid=admin-heading]>div:first-child>div:last-child{font-size:20px}
 .record-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 10px 8px;gap:4px}
 .record-tabs [role=tab]{padding:6px 2px;align-items:center;background:#f5f9fc}
 .record-tabs [role=tab]>div{text-align:center;letter-spacing:0}
 .admin-frame .group-tools>div>div{padding-block:6px}
 .admin-frame .group-tools>div:last-child:not(:first-child){padding-block:5px}
 .admin-frame .group-tools [role=button]{padding-block:10px}
}

.admin-frame [data-testid=customer-jumps]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.admin-frame [data-testid=customer-jumps]>[role=button]{width:auto;min-width:0;padding:12px}
.admin-frame [data-testid=customer-jumps]>[role=button]>div:first-child{margin:0 0 6px}
.admin-frame [data-testid=customer-jumps]>[role=button]>div:last-child{color:#526477;letter-spacing:.03em}
.admin-frame [data-testid=report-totals]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.admin-frame [data-testid=report-totals]>div{min-width:0;overflow-wrap:anywhere}
.report-groups{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,450px),1fr));align-items:start}
.report-groups>div{min-width:0;margin-bottom:0}
.report-groups>div:has([aria-expanded=true]){grid-column:1/-1}
@media(min-width:900px){
 .admin-frame [data-testid=customer-jumps]{grid-template-columns:repeat(4,minmax(0,1fr))}
 .admin-frame [data-testid=customer-jumps]>[role=button]{display:grid;grid-template-columns:42px auto;gap:4px 10px;align-content:center;justify-content:start}
 .admin-frame [data-testid=customer-jumps]>[role=button]>div:first-child{grid-row:1/3;width:42px;height:42px;margin:0}
 .admin-frame [data-testid=customer-jumps]>[role=button]>div{text-align:left}
 .admin-frame [data-testid=customer-identity]{flex-direction:row;align-items:center;gap:18px}
 .admin-frame [data-testid=customer-identity]>div:first-child{flex:1;margin:0}
 .admin-frame [data-testid=customer-identity]>div:last-child{width:230px}
}
@media(max-width:580px){
 .admin-frame [data-testid=report-totals]{grid-template-columns:repeat(2,minmax(0,1fr))}
 .admin-frame [data-testid=report-totals]>div:first-child{grid-column:1/-1}
 .admin-frame [data-testid=report-totals]>div{padding:12px}
}
@media(min-width:500px) and (max-width:760px){
 .record-tabs{display:flex;justify-content:space-between}
 .record-tabs [role=tab]{flex:1 0 auto;padding-inline:5px}
}
@media(max-height:520px){
 .admin-frame [data-testid=group-context]{max-height:32dvh;overflow-y:auto}
}
@media(prefers-reduced-motion:no-preference){
 .admin-frame [data-testid=customer-jumps]>[role=button],.report-groups>div{animation:open-desk .2s ease-out}

 @keyframes open-desk{from{opacity:.84;translate:0 5px}to{opacity:1;translate:none}}
 .admin-find[open],.customer-directory,.finance-summary,.queue-figures{animation:open-desk .22s ease-out}
 .admin-frame button,.record-tabs [role=tab]{transition:background-color .16s,box-shadow .18s,translate .18s}
 @media(hover:hover){
  .finance-summary button:hover,.admin-frame .daily-actions button:hover,.admin-frame .desk-primary:hover,.admin-frame .open-payments:hover{translate:0 -2px;box-shadow:0 5px 14px #005e7d22}
 }
}
`;
