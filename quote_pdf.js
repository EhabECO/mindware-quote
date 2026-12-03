/* Mindware Sales Quotation: shared by the stand app (Mindvidia) and the public download page.
   MWQ.pdf(data, logoUrl) -> Promise<Blob>; MWQ.link(base, data) -> URL with the quote packed in the #fragment;
   MWQ.unpack(fragment) -> data. Needs jsPDF, jspdf-autotable and fflate loaded first. */
(function(){
const SHORT=[[/HGX B300 8-GPU/,"HGX B300 8-GPU server"],[/GB300 NVL72 rack/,"GB300 NVL72 rack"],[/RTX PRO 6000 Blackwell Server/,"8x RTX PRO 6000 server"],[/High-performance AI storage/,"AI storage, all-flash (TB)"],[/Capacity storage tier/,"Capacity storage (TB)"],[/800G compute fabric/,"800G fabric switch"],[/400G Spectrum-X/,"400G Ethernet switch"],[/Fabric optics/,"Optics and cables"],[/Management and front-end/,"Management switch"],[/NVIDIA AI Enterprise/,"NVIDIA AI Enterprise (GPU/yr)"],[/DGX Spark/,"DGX Spark dev kit"],[/Keysight/,"Network validation (Keysight)"],[/Facility readiness/,"Facility readiness assessment"],[/Secure Agent Assessment/,"Secure Agent Assessment"],[/guardrails/i,"Agent guardrails (OpenShell)"],[/Human-approval/,"Agent approval and audit workflow"],[/Managed SOC/,"Managed SOC (yr)"],[/SIEM/,"SIEM integration (Splunk)"],[/Network detection/,"NDR (Vectra)"],[/Cyber recovery/,"Cyber recovery (Rubrik, TB)"],[/Privileged access/,"PAM and MFA (RSA)"],[/Design, deployment/,"Design and deployment"],[/colocation, power/i,"Colocation (kW/yr)"],[/operations \(/,"Managed operations (yr)"],[/Reserved GPU capacity/,"Reserved GPUaaS (GPU/yr)"],[/Managed AI storage/,"Managed storage (TB/yr)"],[/onboarding/,"GPUaaS onboarding"]];
const shortItem=t=>{const m=SHORT.find(x=>x[0].test(t));return m?m[1]:t.slice(0,40)};
const PRODUCT=[[/HGX|NVL72|RTX PRO|AI Enterprise|DGX Spark|fabric switch|Spectrum-X|optics|Management and front-end|guardrails/i,"NVIDIA"],[/storage/i,"DDN"],[/Keysight/i,"Keysight"],[/SIEM|Splunk/i,"Splunk"],[/NDR|Vectra/i,"Vectra"],[/Cyber recovery|Rubrik/i,"Rubrik"],[/RSA|Privileged/i,"RSA"],[/GPU capacity|GPUaaS|Managed AI storage/i,"Mindware AI Cloud partner"]];
const productOf=t=>{const m=PRODUCT.find(x=>x[0].test(t));return m?m[1]:"Mindware Services"};
const MW={navy:[27,60,140],blue:[41,128,201],cyan:[41,169,224],ink:[33,37,41],mute:[108,117,125],line:[214,222,232],band:[238,244,251]};
const logos={};
async function logoData(url){if(!url)return null;if(logos[url])return logos[url];try{const r=await fetch(url);if(!r.ok)return null;const b=await r.blob();
  logos[url]=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ok(null);f.readAsDataURL(b)});return logos[url]}catch(e){return null}}
const pUSD=n=>"USD "+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtD=d=>d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
function total(d){return d.lines.reduce((t,l)=>t+Math.round(Math.round(l.price*100)/100*l.qty*100)/100,0)}
async function pdf(d,logoUrl){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error("PDF library missing");
  const b=d,v=d.name||d.company?d:null,C=d.cfg||{},doc=new J({unit:"mm",format:"a4",compress:true});
  if(typeof doc.autoTable!=="function")throw new Error("PDF table plugin missing");
  const W=210,M=14,today=d.date?new Date(d.date+"T12:00:00"):new Date(),until=new Date(today.getTime()+10*864e5),ref=d.ref,logo=await logoData(logoUrl);
  doc.setProperties({title:`Mindware Sales Quotation ${ref}`,subject:"Budgetary quotation",author:C.name+", "+C.org,creator:"Mindvidia, GITEX Global 2026"});
  const F=(st,sz,c)=>{doc.setFont("helvetica",st);doc.setFontSize(sz);doc.setTextColor(...(c||MW.ink))};
  // header
  if(logo)doc.addImage(logo,"JPEG",M,12,46,22.8);
  F("bold",20,MW.navy);doc.text("SALES QUOTATION",W-M,20,{align:"right"});
  F("normal",9.5,MW.mute);doc.text("Budgetary  |  Quote # "+ref,W-M,26,{align:"right"});
  doc.text(fmtD(today),W-M,31,{align:"right"});
  doc.setDrawColor(...MW.navy);doc.setLineWidth(.8);doc.line(M,39,W-M,39);doc.setDrawColor(...MW.cyan);doc.setLineWidth(.8);doc.line(M+((W-2*M)*.62),39,W-M,39);
  // info blocks
  const L=[["Addressed to",v?v.name:"—"],["Title",v&&v.role?v.role:"—"],["End user",v&&v.company?v.company:"—"],["Country","UAE"],["Email",v&&v.email?v.email:"—"],["Telephone",v&&v.phone?v.phone:"—"],["Prepared by",C.name]];
  const R=[["Date",fmtD(today)],["Valid until",fmtD(until)],["Payment terms","In advance"],["Currency","USD"],["Incoterm","DDP"],["Lead time","TBC (NVIDIA allocation)"],["PO addressed to","Mindware Technologies"]];
  const box=(x,y,w,title,rows)=>{doc.setFillColor(...MW.band);doc.roundedRect(x,y,w,8+R.length*6.2,1.5,1.5,"F");
    F("bold",8.5,MW.navy);doc.text(title.toUpperCase(),x+4,y+5.5);
    rows.forEach((r,i)=>{const yy=y+11.5+i*6.2;F("normal",8.5,MW.mute);doc.text(r[0],x+4,yy);F("bold",9,MW.ink);doc.text(doc.splitTextToSize(String(r[1]),w-40)[0],x+36,yy)})};
  box(M,45,(W-2*M)*.5-3,"Customer",L);box(M+(W-2*M)*.5+3,45,(W-2*M)*.5-3,"Quotation details",R);
  // items
  const lines=b.lines;let total=0;
  const rows=lines.map((l,i)=>{const unit=Math.round(l.price*100)/100,tot=Math.round(unit*l.qty*100)/100;total+=tot;
    return [i+1,shortItem(l.item),l.item,Number(l.qty).toLocaleString("en-US"),pUSD(unit).slice(4),pUSD(tot).slice(4),productOf(l.item),l.kind==="annual"?"Annual":"One-time"]});
  doc.autoTable({startY:45+8+R.length*6.2+7,margin:{left:M,right:M,bottom:22},
    head:[["#","Item","Description","Qty","Unit price (USD)","Total (USD)","Vendor","Invoicing"]],body:rows,
    foot:[[{content:"Total excluding VAT",colSpan:5,styles:{halign:"right"}},{content:pUSD(total),colSpan:3,styles:{halign:"left"}}]],showFoot:"lastPage",
    theme:"grid",styles:{font:"helvetica",fontSize:7.8,cellPadding:{top:2,bottom:2,left:1.8,right:1.8},textColor:MW.ink,lineColor:MW.line,lineWidth:.2,valign:"top",overflow:"linebreak"},
    headStyles:{fillColor:MW.navy,textColor:255,fontStyle:"bold",fontSize:7.8,valign:"middle"},
    footStyles:{fillColor:MW.band,textColor:MW.navy,fontStyle:"bold",fontSize:10,cellPadding:3},
    alternateRowStyles:{fillColor:[247,250,254]},
    columnStyles:{0:{cellWidth:7,halign:"center"},1:{cellWidth:32,fontStyle:"bold",textColor:MW.navy},2:{cellWidth:"auto",textColor:[73,80,87]},3:{cellWidth:11,halign:"right"},4:{cellWidth:21,halign:"right"},5:{cellWidth:23,halign:"right",fontStyle:"bold"},6:{cellWidth:19},7:{cellWidth:17}}});
  let y=doc.lastAutoTable.finalY+7;const need=h=>{if(y+h>297-24){doc.addPage();y=20}};
  // notes
  const sec=(t)=>{need(14);F("bold",9.5,MW.navy);doc.text(t,M,y);doc.setDrawColor(...MW.cyan);doc.setLineWidth(.4);doc.line(M,y+1.6,M+18,y+1.6);y+=6};
  const para=(t,sz=8.4,c)=>{F("normal",sz,c||MW.ink);const ls=doc.splitTextToSize(t,W-2*M-4);need(ls.length*4+1);doc.text(ls,M,y);y+=ls.length*3.9+1.2};
  const bullet=t=>{F("normal",8.2,MW.ink);const ls=doc.splitTextToSize(t,W-2*M-6);need(ls.length*3.8+1);doc.setFillColor(...MW.cyan);doc.circle(M+1.2,y-1.1,.7,"F");doc.text(ls,M+4,y);y+=ls.length*3.7+1.3};
  sec("Special notes");
  [`Budgetary quotation from the GITEX Global 2026 advisor session (${b.gpus} GPUs, ${b.platform}). Final pricing follows a Mindware solution workshop.`,
   "Annual items show the first-year price and are invoiced yearly.","LPP is required for each end user.","Supply only, unless services are listed above.","The full end-user details must be stated on the purchase order."].forEach(bullet);
  y+=3;sec("End-user details");
  const eu=[["Company",v&&v.company||""],["Street address",""],["PO Box",""],["City",""],["Country","UAE"],["Contact person",v&&v.name||""],["Email",v&&v.email||""],["Telephone",v&&v.phone||""]];
  need(eu.length/2*6.5+4);const cw=(W-2*M)/2;
  eu.forEach((r,i)=>{const x=M+(i%2)*cw,yy=y+Math.floor(i/2)*6.5;F("normal",8.2,MW.mute);doc.text(r[0],x,yy);
    doc.setDrawColor(...MW.line);doc.setLineWidth(.2);doc.line(x+26,yy+1,x+cw-6,yy+1);F("bold",8.6,MW.ink);if(r[1])doc.text(String(r[1]).slice(0,48),x+27,yy)});
  y+=Math.ceil(eu.length/2)*6.5+4;
  sec("Terms and conditions");
  ["Prices include shipping charges.","Prices exclude customs duty and taxes (including withholding taxes), excise, duties or other government charges. Any such taxes now or hereafter imposed on sales, shipment or payments are for the buyer's account and will be added to the purchase price.",
   "All orders must include the full end-user details and the full ship-to address.","Due to the current geopolitical situation, air freight may increase due to war and fuel surcharges beyond our control. Any such surcharges will be notified through our channel managers.",
   "Purchase order, proforma invoice or quotation confirmation: if signed and/or stamped by the client or confirmed by email, this quotation is binding and acts as a purchase order."].forEach(bullet);
  y+=4;need(16);F("bold",10,MW.navy);doc.text("Thank you for your business!",M,y);y+=5;
  para("For any enquiry about this quotation, please contact:",8.4,MW.mute);F("bold",9,MW.ink);doc.text(`${C.name}, ${C.title}, ${C.org}`,M,y);y+=4.4;F("normal",8.6,MW.blue);doc.text(`${C.phone}   |   ${C.email}`,M,y);y+=4;
  // footer on every page
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(...MW.line);doc.setLineWidth(.3);doc.line(M,297-15,W-M,297-15);
    F("normal",7.5,MW.mute);doc.text(`${C.org} Technologies  |  ${C.name}  |  ${C.phone}  |  ${C.email}`,M,297-10);doc.text(`Quote ${ref}  ·  Page ${i} of ${n}`,W-M,297-10,{align:"right"})}
  return doc.output("blob")}
/* compact packing: v1 array, deflate-raw, base64url */
const KEYS=["ref","date","name","role","company","email","phone","platform","gpus"],CK=["name","title","org","phone","email"];
function b64u(u8){let s="";for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(t){t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function pack(d){const a=[1,...KEYS.map(k=>d[k]??""),d.lines.map(l=>[l.item,l.qty,Math.round(l.price*100)/100,l.kind==="annual"?1:0]),CK.map(k=>(d.cfg||{})[k]||"")];
  return b64u(fflate.deflateSync(fflate.strToU8(JSON.stringify(a)),{level:9}))}
function clean(t){t=String(t||"");try{t=decodeURIComponent(t)}catch(e){}return t.replace(/^[#?]/,"").replace(/^(q|p)=/i,"").replace(/[^A-Za-z0-9_-]/g,"")}
function unpack(t){const a=JSON.parse(fflate.strFromU8(fflate.inflateSync(unb64u(clean(t)))));if(!Array.isArray(a)||a[0]!==1)throw new Error("unknown format");
  const d={};KEYS.forEach((k,i)=>d[k]=a[i+1]);d.gpus=+d.gpus||0;const L=a[KEYS.length+1]||[],c=a[KEYS.length+2]||[];
  d.lines=L.map(x=>({item:String(x[0]),qty:+x[1]||0,price:+x[2]||0,kind:x[3]?"annual":"once"}));d.cfg={};CK.forEach((k,i)=>d.cfg[k]=String(c[i]||""));return d}

/* v2 compact link: catalogue codes instead of text, so the whole URL stays under ~195 characters
   (phones cut contact-card links at 200). APPEND ONLY: never reorder or edit existing entries. */
const CAT=[["Server, 8x RTX PRO 6000 Blackwell Server Edition",150000],["NVIDIA GB300 NVL72 rack (72 Blackwell Ultra GPUs, liquid-cooled)",4000000],["Server, NVIDIA HGX B300 8-GPU",700000],
["High-performance AI storage, DDN-class all-flash (usable TB)",400],["Capacity storage tier for datasets and checkpoints (usable TB)",160],["400G Spectrum-X Ethernet switches",30000],
["800G compute fabric switches (Quantum-X800 InfiniBand or Spectrum-X Ethernet)",60000],["Fabric optics and cables (per GPU)",1500],["Management and front-end switches",15000],
["NVIDIA AI Enterprise subscription (per GPU per year)",4500,1],["NVIDIA DGX Spark developer workstations",4000],["Network validation and acceptance testing (Keysight)",35000],
["Facility readiness assessment: power and liquid cooling",40000],["Secure Agent Assessment: tool permissions, egress, audit evidence",25000],
["Agent runtime guardrails and policy (NVIDIA OpenShell, NeMo Guardrails)",45000],["Human-approval and audit-evidence workflow for agents",30000],
["AI telemetry integration into existing SIEM (e.g. Splunk)",80000],["SIEM integration of AI telemetry (e.g. Splunk)",80000],["Network detection and response for the AI fabric (e.g. Vectra)",60000],
["Managed SOC onboarding and monitoring (per year)",120000,1],["Cyber recovery for models, vector stores and data (e.g. Rubrik), per protected TB",300],
["Privileged access and MFA for agents and administrators (e.g. RSA)",30000],["Design, deployment and integration (8% of infrastructure)",null],
["In-country colocation, power and space (per year)",2400,1],["Co-managed operations (10% of capex per year)",null,1],["Fully managed operations (15% of capex per year)",null,1],
["Reserved GPU capacity, RTX PRO-class (100% of 8,760 h)",15768,1],["Reserved GPU capacity, RTX PRO-class (60% of 8,760 h)",9460.8,1],
["Reserved GPU capacity, Blackwell Ultra-class (100% of 8,760 h)",39420,1],["Reserved GPU capacity, Blackwell Ultra-class (60% of 8,760 h)",23652,1],
["Managed AI storage (usable TB, per year)",180,1],["GPU as a Service onboarding and integration",30000]];
const PLAT=["NVIDIA RTX PRO 6000 Blackwell servers","NVIDIA GB300 NVL72","NVIDIA HGX B300"],RAW=500,D0=Date.UTC(2026,0,1);
function W(){const b=[];return{b,u(n){n=Math.max(0,Math.round(n));while(n>127){b.push(n%128|128);n=Math.floor(n/128)}b.push(n)},s(t){const u=fflate.strToU8(String(t||""));this.u(u.length);for(const x of u)b.push(x)}}}
function Rd(u8){let i=0;return{u(){let n=0,m=1,x;do{if(i>=u8.length)throw new Error("short data");x=u8[i++];n+=(x&127)*m;m*=128}while(x&128);return n},s(){const n=this.u();if(i+n>u8.length)throw new Error("short data");const t=fflate.strFromU8(u8.subarray(i,i+n));i+=n;return t}}}
function pack2(d,nameMax=20,coMax=28){const w=W();w.u(2);w.u(Math.round((Date.parse(d.date+"T00:00:00Z")-D0)/864e5));
  const m=/([0-9A-Z]{1,6})$/.exec(String(d.ref).toUpperCase());w.u(m?parseInt(m[1],36):0);
  w.s(String(d.name||"").slice(0,nameMax));w.s(String(d.company||"").slice(0,coMax));w.u(d.gpus);
  const pi=PLAT.indexOf(d.platform);w.u(pi<0?RAW:pi);if(pi<0)w.s(d.platform);
  w.u(d.lines.length);for(const l of d.lines){let k=CAT.findIndex(c=>c[0]===l.item);const raw=k<0;if(raw)k=RAW;
    const def=raw?null:CAT[k][1],hasP=def==null||Math.abs(def-l.price)>.005,frac=Math.abs(l.qty-Math.round(l.qty))>1e-9;
    w.u(k*4+(hasP?2:0)+(frac?1:0));if(raw){w.s(l.item);w.u(l.kind==="annual"?1:0)}
    w.u(frac?l.qty*100:l.qty);if(hasP)w.u(l.price*100)}
  return b64u(new Uint8Array(w.b))}
function unpack2(t){const r=Rd(unb64u(clean(t)));if(r.u()!==2)throw new Error("unknown format");const d={};
  d.date=new Date(D0+r.u()*864e5).toISOString().slice(0,10);d.ref="MW-GTX26-"+r.u().toString(36).toUpperCase().padStart(5,"0");
  d.name=r.s();d.company=r.s();d.role="";d.email="";d.phone="";d.gpus=r.u();const pi=r.u();d.platform=pi===RAW?r.s():(PLAT[pi]||"");
  const n=r.u();d.lines=[];for(let j=0;j<n;j++){const h=r.u(),k=h>>2,hasP=h&2,frac=h&1;let item,kind;
    if(k===RAW){item=r.s();kind=r.u()?"annual":"capex"}else{const c=CAT[k];if(!c)throw new Error("unknown item");item=c[0];kind=c[2]?"annual":"capex"}
    const q=r.u(),qty=frac?q/100:q,price=hasP?r.u()/100:CAT[k][1];d.lines.push({item,qty,price,kind})}
  d.cfg={};return d}
function link2(base,d,max=195){base=base.replace(/[?#].*$/,"")+"?q=";let u=base+pack2(d);if(u.length<=max)return u;
  u=base+pack2(d,0);if(u.length<=max)return u;for(let c=24;c>=0;c-=4){u=base+pack2(d,0,c);if(u.length<=max)return u}return ""}
function link(base,d){return link2(base,d)}
window.MWQ={pdf,link,pack,unpack,pack2,unpack2,CAT,total,shortItem,productOf,pUSD,fmtD};
})();
