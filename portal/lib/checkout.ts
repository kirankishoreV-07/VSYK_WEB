type Proof = { razorpay_order_id:string; razorpay_payment_id:string; razorpay_signature:string };
type Gateway = new (config:object) => {open():void};
let loading:Promise<Gateway> | undefined;
function load(){
  if (!loading) loading = new Promise<Gateway>((resolve,reject)=>{
    const script=document.createElement('script');
    const timer=setTimeout(()=>reject(Error('Checkout timed out')),15000);
    script.src='https://checkout.razorpay.com/v1/checkout.js';
    script.onload=()=>{clearTimeout(timer);resolve((window as Window & {Razorpay?:Gateway}).Razorpay!)};
    script.onerror=()=>{clearTimeout(timer);reject(Error('Checkout unavailable'))};
    document.head.append(script);
  }).catch(e=>{loading=undefined;throw e});
  return loading;
}
export async function checkout(options:object){
  const Gateway=await load();
  return new Promise<Proof>((resolve,reject)=>{
    new Gateway({...options,handler:resolve,modal:{ondismiss:()=>reject(Error('Checkout dismissed'))}}).open();
  });
}
