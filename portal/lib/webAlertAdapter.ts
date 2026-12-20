import i18n from './i18n';
import { Alert } from 'react-native';
export function installWebAlertAdapter() {
  if(typeof document==='undefined')return;
  Alert.alert=(title,message,buttons,options)=>{
    const modal=document.createElement('dialog');
    modal.className='vsyk';
    const heading=document.createElement('h2'), body=document.createElement('p');
    heading.textContent=title; body.textContent=message||'';
    modal.append(heading,body);
    const choices=buttons?.length?buttons:[{text:i18n.t('common.ok')}];
    for(const action of choices){
      const button=document.createElement('button');
      button.textContent=action.text||i18n.t('common.ok');
      button.style.background=action.style==='destructive'?'#ac203d':action.style==='cancel'?'#edf3fa':'#01789e';
      button.style.color=action.style==='cancel'?'#15324d':'white';
      button.onclick=()=>{modal.close();action.onPress?.()};
      if(action.style==='cancel')button.autofocus=true;
      modal.append(button);
    }
    modal.oncancel=e=>{
      e.preventDefault();
      if(options?.cancelable===false)return;
      modal.close();
      const cancel=choices.find(b=>b.style==='cancel');
      if(cancel)cancel.onPress?.();else options?.onDismiss?.();
    };
    modal.onclose=()=>modal.remove();
    document.body.append(modal);modal.showModal();
  };
}
