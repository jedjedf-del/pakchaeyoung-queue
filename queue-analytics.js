(()=>{"use strict";
if(location.hostname!=="jedjedf-del.github.io"||!["/pakchaeyoung-queue/","/pakchaeyoung-queue/index.html"].includes(location.pathname))return;
const id="G-3NYBPP17C5",key="pakchaeyoung_queue_analytics_consent_v1",canonical="https://jedjedf-del.github.io/pakchaeyoung-queue/index.html";
const panel=document.getElementById("queue-analytics-choice"),settings=document.getElementById("queue-analytics-settings");
if(!panel||!settings)return;
let choice=null,started=false;try{choice=localStorage.getItem(key)}catch(_){}
const remember=v=>{choice=v;try{localStorage.setItem(key,v)}catch(_){}};
function start(){
 if(choice!=="granted")return;
 window["ga-disable-"+id]=false;
 if(started){window.gtag("consent","update",{analytics_storage:"granted"});return;}
 started=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
 window.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.gtag("js",new Date());
 let referrer="";try{if(document.referrer)referrer=new URL(document.referrer).origin+"/"}catch(_){}
 const safe={page_location:canonical,page_title:"คิวออนไลน์ลูกค้า พัคแชยอง Hair Studio",page_referrer:referrer};
 window.gtag("config",id,{...safe,allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false,cookie_path:"/pakchaeyoung-queue/",cookie_prefix:"pcq"});
 window.gtag("event","page_view",{...safe,send_to:id});
 window.gtag("event","view_queue",{...safe,send_to:id});
 const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;document.head.appendChild(script);
}
function stop(){
 window["ga-disable-"+id]=true;if(started)window.gtag("consent","update",{analytics_storage:"denied"});
 for(const entry of document.cookie.split(";")){const name=entry.split("=")[0].trim();if(name==="pcq_ga"||name.startsWith("pcq_ga_")||name==="_pcq_ga"||name.startsWith("_pcq_ga_"))for(const domain of ["","; domain=jedjedf-del.github.io"])document.cookie=name+"=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/pakchaeyoung-queue/"+domain;}
}
document.getElementById("queue-analytics-accept").addEventListener("click",()=>{remember("granted");panel.hidden=true;start()});
document.getElementById("queue-analytics-decline").addEventListener("click",()=>{remember("denied");panel.hidden=true;stop()});
settings.addEventListener("click",()=>{panel.hidden=false});
if(choice==="granted")start();else if(choice!=="denied")panel.hidden=false;
})();