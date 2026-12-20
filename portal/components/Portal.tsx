import { AdminFrame } from './admin/AdminFrame';
import { workspaceStyles } from './workspaceStyles';
import { AppLogo } from './AppLogo';
import { usePathname, Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useEffect, type ReactNode } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

const css = `
:root{--ink:#0b1c30;--brand:#01789e}
body{background:#eef4f8;font-family:Inter_400Regular,Arial,sans-serif}
a:focus-visible,button:focus-visible,input:focus-visible,[tabindex="0"]:focus-visible{outline:3px solid #0086a6!important;outline-offset:3px}
.web-login,.workspace{display:flex;height:100%;min-height:0;box-sizing:border-box}
.web-login{background:white;height:100vh;height:100dvh}
.web-login main{overflow-y:auto;overflow-x:hidden;scroll-padding-block:20px}
.web-login main>div{flex-shrink:0}
.web-login main{flex:1;display:block;min-width:0;margin:0 auto;max-width:548px;padding:0 36px;box-sizing:border-box}
.web-login aside{background:radial-gradient(ellipse at 18% 105%,#009b9b,transparent 56%),linear-gradient(140deg,#101c48,#005476 75%,#00828b);color:white;width:49%;position:relative;overflow:hidden;padding:clamp(36px,5vw,88px);box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between}
.web-login aside a,.workspace aside a{text-decoration:none;color:inherit}
.web-login aside section{transform:translateY(-8vh)}
.web-login h1{font:normal clamp(36px,4.55vw,76px)/1.07 SpaceGrotesk_700Bold,sans-serif;letter-spacing:-.045em;max-width:10em;margin:0 0 20px}
.web-login h1 span{color:#62f5de}
.web-login aside p{font-size:16px;line-height:1.6;max-width:375px;color:#def4fa}
.web-login aside>*{position:relative;z-index:1}
.web-login aside .orb{pointer-events:none;position:absolute;z-index:0;top:70%;right:-9vw;width:48vw;height:48vw;stroke:#70fff380;fill:none;animation:orbit 28s ease-in-out infinite alternate}
@keyframes orbit{from{transform:rotate(-30deg)}to{transform:rotate(-10deg)}}
.workspace{width:100%;margin:auto;max-width:1460px;background:#f8faff}
.workspace aside{background:linear-gradient(170deg,#0b1e3a,#064f69);color:white;width:242px;padding:30px 16px;box-sizing:border-box;overflow:auto;display:flex;flex-direction:column;gap:7px}
.workspace aside a{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:12px;font-size:15px}
.workspace aside a:hover{background:#ffffff17}
.workspace aside a.active{background:#10d7cd;color:#082a46;font-family:Inter_600SemiBold}
.workspace aside small{color:#a1cedf;text-transform:uppercase;letter-spacing:.13em;margin:27px 16px 14px}
.workspace main{display:flex;flex:1;min-width:0;overflow:hidden}
.workspace main>div,.web-login main>div{width:100%}
.workspace aside a:first-child{font:20px SpaceGrotesk_700Bold}
.workspace aside a:last-child{margin-top:auto}
dialog.vsyk{max-width:min(410px,80vw);padding:28px;border:none;border-radius:20px;color:var(--ink);font:15px/1.6 Inter_400Regular,sans-serif;box-shadow:0 16px 80px #08294838}
dialog.vsyk::backdrop{background:#001c36a1}
dialog.vsyk h2{font:23px SpaceGrotesk_700Bold;margin:0 0 10px}
dialog.vsyk p{white-space:pre-line;overflow-wrap:anywhere}
dialog.vsyk button{font:14px Inter_600SemiBold;border:0;border-radius:10px;padding:12px 16px;margin:5px;cursor:pointer}
:lang(ta).web-login aside,:lang(ta).web-login input,:lang(ta) dialog.vsyk{font-family:Inter_400Regular,HindMadurai_400Regular,sans-serif}
.web-login:lang(ta) h1{font-family:HindMadurai_700Bold,sans-serif;font-size:clamp(32px,3.45vw,64px);line-height:1.3;letter-spacing:normal;max-width:none}
.web-login:lang(ta) aside p{font-size:18px;line-height:1.65;max-width:460px}
.web-login:lang(ta) input{font-family:Inter_400Regular,HindMadurai_400Regular,sans-serif!important;min-width:0}
.web-login:lang(ta) main div{letter-spacing:normal!important}
dialog.vsyk:lang(ta) h2,dialog.vsyk:lang(ta) button{font-family:HindMadurai_600SemiBold,sans-serif}
@media(max-width:420px){
  .web-login:lang(ta) main div{max-width:100%;overflow-wrap:anywhere}
  .web-login:lang(ta) main>div:nth-child(2){padding-inline:12px}
  .web-login:lang(ta) main input{font-size:15px}
  .web-login:lang(ta) main [role="link"]{text-align:center}
}
@media(max-height:600px){.web-login aside section{transform:none}.web-login aside{padding-block:16px;overflow-y:auto}.web-login aside .orb{display:none}}
@media(max-width:899px){.web-login aside,.workspace aside{display:none}.web-login main{padding:0}.workspace{width:100%}}
@media(prefers-reduced-motion:reduce){.web-login aside .orb{animation:none;transform:rotate(-28deg)}}
`;
export function WebStyles(){
  const {i18n}=useTranslation();
  useEffect(()=>{ document.documentElement.lang=i18n.language==='ta'?'ta-IN':'en-IN'; },[i18n.language]);
  useEffect(()=>{
    const sync=(event:StorageEvent)=>{
      if(event.key===null) {location.reload();return;}
      try {
      if(event.key==='vsyk-auth-session-v2' && (!event.newValue || !event.oldValue || JSON.parse(event.oldValue).user?.id!==JSON.parse(event.newValue).user?.id)) location.reload();
      } catch {location.reload()}
    };
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)location.reload()};
    window.addEventListener('storage',sync);window.addEventListener('pageshow',restore);
    return ()=>{window.removeEventListener('storage',sync);window.removeEventListener('pageshow',restore)};
  },[]);
  return <style>{css}{workspaceStyles}</style>;
}

export function SignIn({role,children}:{role:string;children:ReactNode}){
  const {t}=useTranslation();
  return <div className="web-login"><aside>
    <strong>VSYK CHITS</strong>
    <section key={role}>
      <h1>{t(`login.${role}Title`)}<br/><span>{t(`login.${role}Accent`)}</span></h1>
      <p>{t(`login.${role}Intro`)}</p>
    </section>
    <div>{t('login.company')}</div>
    <svg aria-hidden="true" className="orb" viewBox="-401 -401 802 802">
      {Array.from({length:23},(_,n)=>
        <ellipse key={n} cx="0" cy="0" rx={400*Math.sin((n+1)*Math.PI/46)} ry="400"/>)}
    </svg>
  </aside><main>{children}</main></div>
}
export function Workspace({admin=false,children}:{admin?:boolean;children:ReactNode}){
  const path=usePathname(),{t,i18n}=useTranslation();
  if(admin)return <AdminFrame>{children}</AdminFrame>;
  const links=[['',t('nav.home'),'home-outline'],['chits',t('nav.chits'),'layers-outline'],['member-auctions',t('nav.auctions'),'gavel'],['wallet',t('nav.wallet'),'receipt'],['profile',t('nav.profile'),'account-outline']];
  const base='/member';
  return <div className="workspace"><aside>
    <a href="/"><AppLogo size={34}/>VSYK CHITS</a>
    <small>{i18n.language==='ta'?'உறுப்பினர் பகுதி':'Member portal'}</small>
    {links.map(([slug,label,icon])=>{
      const href=base+(slug?'/'+slug:'');
      const active=path===href || !!slug && path.startsWith(href+'/') || slug==='wallet' && path.startsWith('/member/history/') || slug==='chits' && path.startsWith('/member/chit/');
      return <Link key={slug} href={href as any} asChild><a className={active?'active':''} aria-current={active?'page':undefined}><MaterialCommunityIcons name={icon as any} size={21} color={active?'#082a46':'#a1cedf'}/>{label}</a></Link>
    })}
    <a href="/" onClick={async e=>{e.preventDefault();await supabase.auth.signOut({scope:'local'});location.replace('/portal/login')}}><span aria-hidden="true"><MaterialCommunityIcons name="logout" size={19} color="#a1cedf"/></span><span>{t('profile.signOut')}</span></a>
  </aside><main>{children}</main></div>;
}
