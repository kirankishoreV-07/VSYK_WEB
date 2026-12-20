import {useEffect, useRef, useState, type ReactNode} from 'react';
import {Link, usePathname, useRouter} from 'expo-router';
import {MaterialCommunityIcons} from '@expo/vector-icons';
import {AppLogo} from '../AppLogo';
import {supabase} from '../../lib/supabase';
import {fetchAllRows} from '../../lib/fetchAllRows';
import {searchCustomers} from '../../lib/customerSearch';
import {adminCss} from './adminCss';

const pages = [
  ['dashboard','Dashboard','view-dashboard-outline','Overview'],
  ['customers','Customers','account-group-outline',''],
  ['groups','Groups','layers-outline',''],
  ['auctions','Auctions','gavel',''],
  ['collections/followups','Collections','cash-multiple','Payments'],
  ['collections/approvals','Staff approvals','clipboard-check-outline',''],
  ['reports','Reports','chart-box-outline',''],
  ['settings','Settings','cog-outline','Administration'],
  ['deletion-requests','Deletion requests','archive-outline',''],
] as const;
type Hit = {id:string; full_name:string; customer_id:string; phone:string};
const icon=(name:React.ComponentProps<typeof MaterialCommunityIcons>['name'],size=20)=>
  <MaterialCommunityIcons name={name} size={size} color="currentColor" />;

export function AdminFrame({children}:{children:ReactNode}) {
  const path=usePathname();
  const router=useRouter();
  const modal=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState(false);
  const [directory,setDirectory]=useState<Hit[]|null>(null);
  const [failed,setFailed]=useState(false);
  const active=(slug:string)=>path==='/admin/'+slug || path.startsWith('/admin/'+slug+'/') ||
    (slug==='collections/followups' && path==='/admin/collections/group');
  function show(){
    if(document.querySelector('dialog[open], [aria-modal=true]'))return;
    setQuery('');
    modal.current?.showModal();
    setOpen(true);
    input.current?.focus();
  }
  useEffect(()=>{
    function shortcut(event:KeyboardEvent){
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
        event.preventDefault();
        show();
      }
    }
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[]);
  useEffect(()=>{modal.current?.close()},[path]);
  const search=query.trim();
  const needsDirectory=open && search.length>=2;
  useEffect(()=>{
    if(!needsDirectory || directory)return;
    let cancelled=false;
    const timer=setTimeout(()=>{
      fetchAllRows<Hit>(()=>supabase.from('customers').select('id,full_name,customer_id,phone').order('id'))
        .then(data=>{if(!cancelled)setDirectory(data)})
        .catch(()=>{if(!cancelled)setFailed(true)});
    },200);
    return ()=>{cancelled=true;clearTimeout(timer)};
  },[needsDirectory,directory]);
  const hits=needsDirectory && directory ? searchCustomers(directory,search).slice(0,6):[];
  const destinations=pages.filter(([,label])=>label.toLowerCase().includes(search.toLowerCase()));
  function go(slug:string){
    modal.current?.close();
    router.push(('/admin/'+slug) as any);
  }
  async function leave(){
    await supabase.auth.signOut({scope:'local'});
    location.replace('/portal/login');
  }
  return <div className="workspace admin-frame" lang="en-IN">
    <style>{adminCss}</style>
    <aside aria-label="Admin navigation">
      <a href="/"><AppLogo size={34}/>VSYK CHITS</a>
      <button className="find-launch" onClick={show}>{icon('magnify')} Find <kbd>⌘ / Ctrl K</kbd></button>
      <nav>{pages.map(([slug,label,glyph,section])=>
        <div key={slug}>
          {section && <small>{section}</small>}
          <Link href={('/admin/'+slug) as any} asChild>
            <a className={active(slug)?'active':''} aria-current={active(slug)?'page':undefined}>
              {icon(glyph)}<span>{label}</span>
            </a>
          </Link>
        </div>)}</nav>
      <button className="admin-exit" onClick={leave}>{icon('logout')}<span>Sign out</span></button>
    </aside>
    <div className="admin-stage">
      <header className="compact-bar">
        <button onClick={show} aria-label="Open admin menu">{icon('menu',23)} Menu</button>
        <a href="/"><AppLogo size={26}/>VSYK CHITS</a>
        <button onClick={show} aria-label="Find a customer or page">{icon('magnify',23)} Find</button>
      </header>
      <main>{children}</main>
    </div>
    <dialog ref={modal} className="admin-find" aria-label="Admin menu and search"
      onClose={()=>{if(modal.current?.open)return;setQuery('');setDirectory(null);setFailed(false);setOpen(false)}}
      onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <div>
        <header>{icon('magnify',24)}
          <input ref={input} value={query} autoComplete="off" placeholder="Customer, ID, phone or page"
            aria-label="Find a customer or page" onChange={e=>setQuery(e.target.value)}
            onKeyDown={e=>{
              if(e.key==='Enter' && !e.nativeEvent.isComposing){
                if(destinations.length)go(destinations[0][0]);
                else if(hits.length)go('customers/'+hits[0].id);
              }
            }}/>
          <button aria-label="Close menu" onClick={()=>modal.current?.close()}>{icon('close')}</button>
        </header>
        <section>
          {needsDirectory && <>
            <h3>Customers</h3>
            {hits.map(c=><button key={c.id} onClick={()=>go('customers/'+c.id)}>
              {icon('account-outline')}<span>{c.full_name}</span><small>{c.customer_id}</small>
            </button>)}
            {!hits.length && <p role="status">{failed?'Customer search unavailable. Try the Customers page.':directory?'No matching customers':'Searching…'}</p>}
          </>}
          {!!destinations.length && <h3>Pages</h3>}
          {destinations.map(([slug,label,glyph])=><button key={slug} aria-current={active(slug)?'page':undefined} onClick={()=>go(slug)}>
            {icon(glyph)}{label}
          </button>)}
          {!search && <button onClick={leave}>{icon('logout')}Sign out</button>}
        </section>
      </div>
    </dialog>
  </div>;
}
