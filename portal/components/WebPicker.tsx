export default function WebPicker({value,mode,onChange}:{value:Date;mode:'date'|'time';onChange:(event:any,next:Date)=>void;[prop:string]:unknown}){
  const pad=(v:number)=>String(v).padStart(2,'0');
  const formatted=mode==='date'?[value.getFullYear(),pad(value.getMonth()+1),pad(value.getDate())].join('-'):[pad(value.getHours()),pad(value.getMinutes())].join(':');
  return <input type={mode} aria-label={mode} key={mode} defaultValue={formatted} style={{padding:18,fontSize:19,color:'#075678',background:'#f2f7fc',border:'1px solid #bfdae3',borderRadius:12}} onChange={event=>{
    if(!event.target.value)return;
    const [a,b,c]=event.target.value.split(/[-:]/).map(Number);
    const next=new Date(value);
    if(mode==='date')next.setFullYear(a,b-1,c);else next.setHours(a,b,0,0);
    if(Number.isFinite(next.getTime()))onChange(event,next);
  }}/>;
}
