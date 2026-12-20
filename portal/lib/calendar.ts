/** Browser fallback for native auction push reminders. */
export function saveAuction(id:string, date:string) {
  const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
  const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VSYK Chits//Auctions//EN','BEGIN:VEVENT',
    'UID:'+id.replace(/[^a-z0-9-]/gi,'')+'@vsykchits.in','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(new Date(date)),
    'SUMMARY:VSYK Chits auction','URL:'+location.origin+'/portal/member/member-auctions',
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:VSYK auction starts in 15 minutes','TRIGGER:-PT15M',
    'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([event],{type:'text/calendar;charset=utf-8'}));
  link.download='VSYK-auction.ics';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
