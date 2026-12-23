import api from './api';
let loading;
function loadCheckout(){
 if(window.Razorpay)return Promise.resolve();
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://checkout.razorpay.com/v1/checkout.js';
  script.onload=resolve;
  script.onerror=()=>{loading=null;reject(new Error('Cannot load payment provider. Check your connection.'))};
  document.head.appendChild(script);
 });
 return loading;
}
export async function onlinePayment(id){
 await loadCheckout();
 const base='/bookings/'+id;
 const {data:{data:options}}=await api.post(base+'/order');
 const proof=await new Promise((resolve,reject)=>{
  const gateway=new window.Razorpay({...options,name:'ParkingSpot',handler:resolve,
   modal:{ondismiss:()=>reject(new Error('Checkout closed. Check My Bookings before retrying.'))}});
  gateway.open();
 });
 const response=await api.post(base+'/verify-payment',proof);
 if(response.data.data.status!=='paid')throw new Error('Payment needs review. See notifications for your reference.');
}
