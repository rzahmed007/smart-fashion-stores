const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-CZ1PEaCo.js","assets/index-Mu3qRGXc.js","assets/vendor-react-DPi1MQhD.js","assets/vendor-ui-B39l4scw.js","assets/vendor-icons-C9qTdUNh.js","assets/vendor-motion-B2u2kjEf.js","assets/vendor-gsap-DdEiTQuA.js","assets/index-DwX-zAVw.css"])))=>i.map(i=>d[i]);
import{j as e,r as R,c as me,h as fe,L as V}from"./vendor-react-DPi1MQhD.js";import{_ as he,u as le,g as ue,B as J,f as ne}from"./index-Mu3qRGXc.js";import{f as Z,b as ae,t as S,g as ge,c as de,d as ye,a as be}from"./receiptCurrency-CQCy99ZE.js";import{m as ee}from"./vendor-motion-B2u2kjEf.js";import{m as je,L as ie,r as oe,E as ve,J as Ne,g as we,l as ce,k as Se,K as Ce}from"./vendor-icons-C9qTdUNh.js";import"./vendor-ui-B39l4scw.js";import"./vendor-gsap-DdEiTQuA.js";function L(t){return t.replace(/[\u2013\u2014]/g,"-").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\u20B9/g,"Rs. ").replace(/\u00B7/g," | ").replace(/[^\x20-\x7E\xA0-\xFF]/g," ").trim()}function U(t){return`Rs. ${new Intl.NumberFormat("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}).format((t||0)/100)}`}async function Fe(t){var Q;if(!t||!t.orderId||!((Q=t.items)!=null&&Q.length))throw new Error("Cannot generate receipt PDF without confirmed order details.");const{jsPDF:j}=await he(async()=>{const{jsPDF:i}=await import("./jspdf.es.min-CZ1PEaCo.js").then(d=>d.j);return{jsPDF:i}},__vite__mapDeps([0,1,2,3,4,5,6,7])),s=new j({orientation:"portrait",unit:"mm",format:"a4",compress:!1}),f=210,C=297,n=16,h=f-n*2,M=C-26,m=[35,63,18],v=[248,247,237],u=[41,43,34],p=[107,113,101],g=[217,212,195],I=[93,133,45],F=[255,255,255];let r=n;const z=(i=!1)=>{const d=i?18:30;if(s.setFillColor(...v),s.setDrawColor(...g),s.setLineWidth(.35),s.roundedRect(n,r,h,d,1.5,1.5,"FD"),s.setFillColor(...m),s.rect(n,r,2.2,d,"F"),i){s.setFont("times","bold"),s.setFontSize(12),s.setTextColor(...m),s.text("SMART FASHION STORES",n+7,r+11.2),s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...p),s.text(L(`ORDER RECEIPT #${t.orderId}`),f-n-5,r+11.2,{align:"right"}),r+=d+6;return}const H=n+12.5,q=r+15;s.setDrawColor(...m),s.setLineWidth(.45),s.circle(H,q,6.2,"S"),s.setFont("times","bold"),s.setFontSize(10.5),s.setTextColor(...m),s.text("SF",H,q+3.3,{align:"center"}),s.setFont("times","bold"),s.setFontSize(17),s.setTextColor(...m),s.text("SMART FASHION STORES",n+22,r+12.5),s.setFont("helvetica","normal"),s.setFontSize(7.8),s.setTextColor(...p),s.text("SMART LOOKS FOR SHARP WOMEN  |  INDIAN ETHNIC WEAR",n+22,r+18.2),s.setFont("helvetica","bold"),s.setFontSize(9.5),s.setTextColor(...m),s.text("ORDER CONFIRMATION",f-n-5,r+12.5,{align:"right"});const W=de(t);s.setFont("helvetica","bold"),s.setFontSize(7.8),s.setTextColor(...I),s.text(W,f-n-5,r+18.2,{align:"right"}),r+=d+7},T=()=>{s.setFillColor(...m),s.rect(n,r,h,8.5,"F"),s.setFont("helvetica","bold"),s.setFontSize(8),s.setTextColor(...F),s.text("#",n+3,r+5.7),s.text("ITEM & SILHOUETTE",n+12,r+5.7),s.text("QTY",n+114,r+5.7,{align:"right"}),s.text("UNIT PRICE",n+144,r+5.7,{align:"right"}),s.text("AMOUNT",f-n-3,r+5.7,{align:"right"}),r+=10.5},y=(i,d=!1)=>{r+i<=M||(s.addPage(),r=n,z(!0),d&&T())};z(!1);const E=new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(t.createdAt||Date.now()));s.setFillColor(...F),s.setDrawColor(...g),s.setLineWidth(.3);const N=!!t.transactionId,O=N?24:18;s.roundedRect(n,r,h,O,1.2,1.2,"FD");const A=h/4,a=(i,d,H,q)=>{const W=n+4+i*A,K=r+5.2+d;s.setFont("helvetica","bold"),s.setFontSize(6.8),s.setTextColor(...p),s.text(H,W,K),s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...u);const X=s.splitTextToSize(L(q),A-6);s.text(X[0]||"",W,K+4.5)};a(0,0,"ORDER NUMBER",`#${t.orderId}`),a(1,0,"ORDER DATE",E),a(2,0,"ORDER STATUS",t.status||"Confirmed"),a(3,0,"CURRENCY","INR (Indian Rupee)"),N&&t.transactionId&&(s.setFont("helvetica","bold"),s.setFontSize(6.8),s.setTextColor(...p),s.text("TRANSACTION REF:",n+4,r+18.8),s.setFont("helvetica","normal"),s.setFontSize(8),s.setTextColor(...u),s.text(L(t.transactionId),n+35,r+18.8)),r+=O+6;const w=(h-6)/2,$=[t.customer.fullName,`${t.shippingAddress.line1}${t.shippingAddress.line2?`, ${t.shippingAddress.line2}`:""}`,`${t.shippingAddress.city}, ${t.shippingAddress.state} - ${t.shippingAddress.pincode}`,t.shippingAddress.country||"India",t.customer.email?`Email: ${t.customer.email}`:"",t.customer.phone?`Mobile: ${t.customer.countryCode?`${t.customer.countryCode} `:""}${t.customer.phone}`:""].filter(Boolean),b=[];$.forEach(i=>{const d=s.splitTextToSize(L(i),w-8);b.push(...d)});const G=[`Method: ${Z(t.paymentMethod)}`,`Payment Status: ${ae(t)}`,`Dispatch: ${t.shippingMethodLabel||(t.deliveryOption==="express"?"Express Priority":"Standard Dispatch")}`,t.billingAddress?`Billing: ${t.billingAddress.line1}, ${t.billingAddress.city} - ${t.billingAddress.pincode}`:"Billing: Same as shipping address",t.notes?`Instructions: ${t.notes}`:""].filter(Boolean),Y=[];G.forEach(i=>{const d=s.splitTextToSize(L(i),w-8);Y.push(...d)});const _=Math.max(b.length,Y.length),B=Math.max(26,12+_*4.2+3);s.setFillColor(...F),s.setDrawColor(...g),s.roundedRect(n,r,w,B,1.2,1.2,"FD"),s.roundedRect(n+w+6,r,w,B,1.2,1.2,"FD"),s.setFont("helvetica","bold"),s.setFontSize(7.5),s.setTextColor(...m),s.text("CUSTOMER & SHIPPING ADDRESS",n+4,r+6),s.text("PAYMENT & FULFILLMENT",n+w+10,r+6),s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...u),b.forEach((i,d)=>{s.text(i,n+4,r+11.2+d*4.2)}),Y.forEach((i,d)=>{s.text(i,n+w+10,r+11.2+d*4.2)}),r+=B+7,y(22,!1),T(),t.items.forEach((i,d)=>{var re;const H=s.splitTextToSize(L(i.name),94),q=[i.sku?`SKU: ${i.sku}`:null,(re=i.selectedColor)!=null&&re.name?`Colour: ${i.selectedColor.name}`:null,i.selectedSize?`Size: ${i.selectedSize}`:null].filter(Boolean).join(" | "),W=q?s.splitTextToSize(L(q),94):[],K=5+H.length*4.2+W.length*3.6+3;if(y(K+2,!0),d%2===1&&(s.setFillColor(...v),s.rect(n,r-3.2,h,K,"F")),s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...p),s.text(String(d+1).padStart(2,"0"),n+3,r+1),s.setFont("helvetica","bold"),s.setFontSize(8.8),s.setTextColor(...u),H.forEach((se,te)=>{s.text(se,n+12,r+1+te*4.2)}),W.length>0){s.setFont("helvetica","normal"),s.setFontSize(7.6),s.setTextColor(...p);const se=r+1+H.length*4.2;W.forEach((te,xe)=>{s.text(te,n+12,se+xe*3.6)})}const X=S(i.price),pe=X*Math.max(1,i.quantity);s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...u),s.text(String(i.quantity),n+114,r+1,{align:"right"}),s.text(U(X),n+144,r+1,{align:"right"}),s.setFont("helvetica","bold"),s.text(U(pe),f-n-3,r+1,{align:"right"}),r+=K,s.setDrawColor(...g),s.setLineWidth(.2),s.line(n,r-2,f-n,r-2)}),r+=5;const k=[{label:"Subtotal",value:U(S(t.subtotal))}];t.discount>0&&k.push({label:"Catalogue Savings",value:`-${U(S(t.discount))}`,tone:"sage"}),t.couponDiscount>0&&k.push({label:`Coupon Discount${t.couponCode?` (${L(t.couponCode)})`:""}`,value:`-${U(S(t.couponDiscount))}`,tone:"sage"}),k.push({label:"Delivery Charges",value:t.shipping>0?U(S(t.shipping)):"Complimentary"}),k.push({label:"Applicable Taxes",value:t.tax&&t.tax>0?U(S(t.tax)):"Inclusive of all taxes",tone:t.tax&&t.tax>0?void 0:"muted"}),k.push({label:"Final Order Total",value:U(S(t.total)),tone:"total"});const P=88,D=f-n-P,c=k.length*6.8+10;y(c+16,!1),s.setFillColor(...v),s.setDrawColor(...g),s.setLineWidth(.35),s.roundedRect(D,r,P,c,1.5,1.5,"FD");let x=r+7;k.forEach(i=>{i.tone==="total"?(s.setDrawColor(...m),s.setLineWidth(.35),s.line(D+4,x-4,D+P-4,x-4),s.setFont("helvetica","bold"),s.setFontSize(9.8),s.setTextColor(...m)):i.tone==="sage"?(s.setFont("helvetica","normal"),s.setFontSize(8.4),s.setTextColor(...I)):i.tone==="muted"?(s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...p)):(s.setFont("helvetica","normal"),s.setFontSize(8.4),s.setTextColor(...u)),s.text(i.label,D+5,x),s.text(i.value,D+P-5,x,{align:"right"}),x+=6.8}),s.setFont("times","italic"),s.setFontSize(10.5),s.setTextColor(...m),s.text("Thank you for choosing Smart Fashion Stores.",n,r+8),s.setFont("helvetica","normal"),s.setFontSize(8),s.setTextColor(...p);const l=s.splitTextToSize("We can't wait for you to experience your new ensemble. Keep this document for your records.",h-P-10);s.text(l,n,r+14);const o=s.getNumberOfPages();for(let i=1;i<=o;i++)s.setPage(i),s.setDrawColor(...g),s.setLineWidth(.25),s.line(n,C-17,f-n,C-17),s.setFont("helvetica","normal"),s.setFontSize(7.5),s.setTextColor(...p),s.text(`Smart Fashion Stores  |  Order Confirmation #${L(t.orderId)}`,n,C-11.5),s.text(`Page ${i} of ${o}`,f-n,C-11.5,{align:"right"});return{doc:s,filename:ge(t.orderId)}}async function Te(t){const{doc:j,filename:s}=await Fe(t);return j.save(s),s}function ke({items:t,storeName:j="SMART FASHION STORES",receiptHeading:s="ORDER CONFIRMATION",orderNumber:f,orderDate:C,orderStatus:n="Confirmed",customerName:h,customerContact:M,shippingAddress:m,currency:v="INR",locale:u="en-IN",shipping:p=0,tax:g=0,discount:I=0,couponDiscount:F=0,couponCode:r,authoritativeTotalMinor:z,paymentLabel:T,paymentStatusLabel:y,transactionId:E,stampLabel:N="ORDER CONFIRMED",successMessage:O="Your order has been successfully placed.",supportingMessage:A="Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble.",compact:a=!1,className:w="",style:$}){const b=JSON.stringify([f,t,v,p,g,I,F,z,N,a]);return e.jsx(De,{items:t,storeName:j,receiptHeading:s,orderNumber:f,orderDate:C,orderStatus:n,customerName:h,customerContact:M,shippingAddress:m,currency:v,locale:u,shipping:p,tax:g,discount:I,couponDiscount:F,couponCode:r,authoritativeTotalMinor:z,paymentLabel:T,paymentStatusLabel:y,transactionId:E,stampLabel:N,successMessage:O,supportingMessage:A,compact:a,className:w,style:$},b)}function De({items:t,storeName:j,receiptHeading:s,orderNumber:f,orderDate:C,orderStatus:n,customerName:h,customerContact:M,shippingAddress:m,currency:v,locale:u,shipping:p,tax:g,discount:I,couponDiscount:F,couponCode:r,authoritativeTotalMinor:z,paymentLabel:T,paymentStatusLabel:y,transactionId:E,stampLabel:N,successMessage:O,supportingMessage:A,compact:a,className:w,style:$}){const b=le("(prefers-reduced-motion: reduce)"),[G,Y]=R.useState(0),[_,B]=R.useState(!1),{subtotal:k,total:P}=ye(t,p,g,F,z),D=new Intl.NumberFormat(u,{style:"currency",currency:v,minimumFractionDigits:2,maximumFractionDigits:2}),c=10**(D.resolvedOptions().maximumFractionDigits??2),x=l=>D.format(l/c);return e.jsx("div",{style:$,className:w,children:e.jsxs(ee.section,{initial:b?!1:{opacity:0,scale:.96,y:10},animate:{opacity:1,scale:1,y:0},transition:{duration:b?0:.45,ease:[.22,1,.36,1]},className:`sfs-receipt-checkout${a?" sfs-rt-compact":""}`,"aria-label":`${j} order confirmation receipt`,children:[e.jsx("style",{children:Re}),e.jsxs("div",{className:"sfs-rt-printer","aria-hidden":"true",children:[e.jsxs("div",{className:"sfs-rt-printer-top",children:[e.jsx("span",{className:"sfs-rt-model",children:"ATELIER DISPATCH TERMINAL"}),e.jsxs("span",{className:"sfs-rt-led-group",children:[e.jsx("span",{className:"sfs-rt-led-label",children:"CONFIRMED"}),e.jsx("span",{className:"sfs-rt-light"})]})]}),e.jsx("div",{className:"sfs-rt-slot"})]}),e.jsx("div",{className:"sfs-rt-feed",children:e.jsxs("article",{className:`sfs-rt-paper${_||b?" sfs-rt-instant":""}`,children:[e.jsxs("header",{className:"sfs-rt-heading",children:[e.jsx("p",{className:"sfs-rt-brand",children:j}),e.jsx("h2",{className:"sfs-rt-title",children:s})]}),e.jsxs("div",{className:"sfs-rt-meta",children:[e.jsxs("div",{children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"ORDER NO."}),e.jsxs("span",{className:"sfs-rt-meta-v",children:["#",f]})]}),e.jsxs("div",{children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"STATUS"}),e.jsx("span",{className:"sfs-rt-meta-v",children:n})]}),e.jsxs("div",{className:"sfs-rt-meta-right",children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"DATE"}),e.jsx("span",{className:"sfs-rt-meta-v",children:C||"TODAY"})]})]}),(h||M||m||T||y||E)&&e.jsxs("div",{className:"sfs-rt-customer",children:[h&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"CUSTOMER"}),e.jsx("strong",{children:h})]}),M&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"CONTACT"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:M})]}),m&&e.jsxs("div",{className:"sfs-rt-cust-row sfs-rt-cust-full",children:[e.jsx("span",{children:"SHIP TO"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:m})]}),T&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"METHOD"}),e.jsx("span",{children:T})]}),y&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"PAYMENT"}),e.jsx("strong",{children:y})]}),E&&e.jsxs("div",{className:"sfs-rt-cust-row sfs-rt-cust-full",children:[e.jsx("span",{children:"TXN REF"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:E})]})]}),e.jsxs("div",{className:"sfs-rt-columns","aria-hidden":"true",children:[e.jsx("span",{children:"ITEM / DETAILS"}),e.jsx("span",{children:"AMOUNT"})]}),e.jsx("ul",{className:"sfs-rt-items",children:t.map((l,o)=>e.jsxs("li",{children:[e.jsx("span",{className:"sfs-rt-index",children:String(o+1).padStart(2,"0")}),e.jsxs("div",{className:"sfs-rt-product",children:[e.jsx("span",{children:l.name}),e.jsxs("small",{children:[l.sku?`SKU: ${l.sku} · `:"",l.description?`${l.description} · `:"",x(l.price)," × ",l.quantity]})]}),e.jsx("span",{className:"sfs-rt-price",children:x(l.price*l.quantity)})]},`${l.id}-${o}`))}),e.jsxs("dl",{className:"sfs-rt-summary",children:[e.jsxs("div",{children:[e.jsx("dt",{children:"Subtotal"}),e.jsx("dd",{children:x(k)})]}),I>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsx("dt",{children:"Catalogue Savings"}),e.jsxs("dd",{children:["-",x(I)]})]}),F>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsxs("dt",{children:["Coupon ",r?`(${r})`:""]}),e.jsxs("dd",{children:["-",x(F)]})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Delivery Charges"}),e.jsx("dd",{children:p>0?x(p):"Complimentary"})]}),g>0&&e.jsxs("div",{children:[e.jsx("dt",{children:"Applicable Taxes"}),e.jsx("dd",{children:x(g)})]}),e.jsxs("div",{className:"sfs-rt-total",children:[e.jsx("dt",{children:"Final Order Total"}),e.jsx("dd",{children:x(P)})]})]}),e.jsx("div",{className:"sfs-rt-status",role:"status","aria-live":"polite","aria-atomic":"true",children:e.jsxs(ee.div,{initial:b||_?!1:{opacity:0,scale:.9},animate:{opacity:1,scale:1},transition:{delay:_||b?0:1.15,duration:b?0:.35,ease:[.22,1,.36,1]},children:[e.jsx("strong",{className:"sfs-rt-stamp",children:N}),e.jsx("span",{className:"sfs-rt-success-title",children:O}),e.jsx("span",{className:"sfs-rt-success-msg",children:A})]},`stamp-${G}`)})]},G)}),e.jsxs("button",{type:"button",className:"sfs-rt-reprint",onClick:l=>{B(l.detail===0),Y(o=>o+1)},children:[e.jsx(je,{className:"w-3 h-3","aria-hidden":"true"}),e.jsx("span",{children:"Replay print"})]})]})})}const Re=`
.sfs-receipt-checkout {
  --sfs-green: #233F12;
  --sfs-sage: #5D852D;
  --sfs-ink: #292B22;
  --sfs-muted: #6B7165;
  width: min(100%, 480px);
  margin-inline: auto;
  position: relative;
  isolation: isolate;
  color: var(--sfs-ink);
  font-family: 'Courier New', Courier, monospace;
  -webkit-font-smoothing: antialiased;
}
.sfs-receipt-checkout * {
  box-sizing: border-box;
}
.sfs-rt-printer {
  height: 78px;
  position: relative;
  z-index: 3;
  border-radius: 10px;
  border: 1px solid #c9c7be;
  background: linear-gradient(
    180deg,
    #f1f0ea 0%,
    #d4d1c7 8%,
    #ebe9e1 22%,
    #dcd9cf 62%,
    #cbc7bc 94%,
    #b7b3a8 100%
  );
  box-shadow:
    0 3px 6px rgba(35, 63, 18, 0.08),
    0 14px 28px rgba(35, 63, 18, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
}
.sfs-rt-printer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px 0;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
}
.sfs-rt-model {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: #5c6157;
}
.sfs-rt-led-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.sfs-rt-led-label {
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #5c6157;
}
.sfs-rt-light {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6da344;
  box-shadow: 0 0 6px rgba(93, 133, 45, 0.85);
}
.sfs-rt-slot {
  position: absolute;
  left: 7%;
  right: 7%;
  top: 40px;
  height: 8px;
  border-radius: 999px;
  background: #1c2219;
  box-shadow:
    0 -1px 2px rgba(0, 0, 0, 0.35),
    0 1px 1px rgba(255, 255, 255, 0.7),
    inset 0 2px 3px rgba(0, 0, 0, 0.9);
}
.sfs-rt-feed {
  position: relative;
  z-index: 4;
  margin: -34px auto 0;
  width: 85%;
  overflow: hidden;
  padding-bottom: 18px;
  filter: drop-shadow(0 14px 16px rgba(35, 63, 18, 0.15));
  pointer-events: none;
}
.sfs-rt-paper {
  pointer-events: auto;
  background-color: #f8f7ed;
  background-image:
    linear-gradient(180deg, rgba(180, 176, 165, 0.42) 0, rgba(236, 234, 224, 0.7) 10px, #fdfcf6 34px, #f8f7ed 72%, #efede1 100%),
    repeating-linear-gradient(0deg, rgba(35, 63, 18, 0.014) 0px, rgba(35, 63, 18, 0.014) 1px, transparent 1px, transparent 4px);
  padding: 22px 20px 24px;
  border-inline: 1px solid rgba(217, 212, 195, 0.8);
  clip-path: polygon(
    0 0,
    100% 0,
    100% calc(100% - 8px),
    97.5% 100%,
    95% calc(100% - 8px),
    92.5% 100%,
    90% calc(100% - 8px),
    87.5% 100%,
    85% calc(100% - 8px),
    82.5% 100%,
    80% calc(100% - 8px),
    77.5% 100%,
    75% calc(100% - 8px),
    72.5% 100%,
    70% calc(100% - 8px),
    67.5% 100%,
    65% calc(100% - 8px),
    62.5% 100%,
    60% calc(100% - 8px),
    57.5% 100%,
    55% calc(100% - 8px),
    52.5% 100%,
    50% calc(100% - 8px),
    47.5% 100%,
    45% calc(100% - 8px),
    42.5% 100%,
    40% calc(100% - 8px),
    37.5% 100%,
    35% calc(100% - 8px),
    32.5% 100%,
    30% calc(100% - 8px),
    27.5% 100%,
    25% calc(100% - 8px),
    22.5% 100%,
    20% calc(100% - 8px),
    17.5% 100%,
    15% calc(100% - 8px),
    12.5% 100%,
    10% calc(100% - 8px),
    7.5% 100%,
    5% calc(100% - 8px),
    2.5% 100%,
    0 calc(100% - 8px)
  );
  animation: sfs-rt-feed 1450ms cubic-bezier(0.77, 0, 0.175, 1) both;
}
.sfs-rt-instant {
  animation: none;
}
@keyframes sfs-rt-feed {
  from {
    transform: translateY(calc(-100% + 14px));
  }
  to {
    transform: translateY(0);
  }
}
.sfs-rt-heading {
  text-align: center;
  padding-bottom: 10px;
}
.sfs-rt-brand {
  margin: 0;
  font-family: var(--font-display), 'Cormorant Garamond', Georgia, serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--sfs-green);
}
.sfs-rt-title {
  margin: 4px 0 0;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--sfs-sage);
}
.sfs-rt-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  border-block: 1.5px dashed #b9b4a3;
  padding: 7px 0;
  font-size: 10px;
  letter-spacing: 0.04em;
}
.sfs-rt-meta-right {
  text-align: right;
}
.sfs-rt-meta-k {
  display: block;
  font-size: 8.5px;
  color: var(--sfs-muted);
}
.sfs-rt-meta-v {
  display: block;
  font-weight: 700;
  color: var(--sfs-ink);
  margin-top: 1px;
  overflow-wrap: anywhere;
}
.sfs-rt-customer {
  padding: 8px 0;
  border-bottom: 1px dashed #d5d0c0;
  font-size: 10px;
  display: grid;
  gap: 4px;
}
.sfs-rt-customer > div {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.sfs-rt-customer > div > span:first-child {
  color: var(--sfs-muted);
  flex-shrink: 0;
  white-space: nowrap;
}
.sfs-rt-wrap-right {
  text-align: right;
  overflow-wrap: anywhere;
}
.sfs-rt-columns {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--sfs-muted);
  margin-top: 10px;
}
.sfs-rt-items {
  list-style: none;
  padding: 0;
  margin: 4px 0 8px;
}
.sfs-rt-items li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px dotted #e3dfd1;
}
.sfs-rt-items li:last-child {
  border-bottom: 0;
}
.sfs-rt-index {
  font-size: 10px;
  color: var(--sfs-muted);
  padding-top: 2px;
}
.sfs-rt-product {
  flex: 1;
  min-width: 0;
  font-size: 11.5px;
  line-height: 1.35;
  font-weight: 600;
}
.sfs-rt-product > span {
  display: block;
  overflow-wrap: anywhere;
}
.sfs-rt-product small {
  display: block;
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--sfs-muted);
  margin-top: 2px;
}
.sfs-rt-price {
  font-size: 11.5px;
  font-weight: 700;
  padding-top: 1px;
  white-space: nowrap;
}
.sfs-rt-summary {
  border-top: 1.5px dashed #b9b4a3;
  margin: 0;
  padding: 8px 0 6px;
  font-size: 11px;
}
.sfs-rt-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 5px 0;
}
.sfs-rt-summary dd {
  margin: 0;
  font-weight: 600;
}
.sfs-rt-savings {
  color: var(--sfs-sage);
}
.sfs-rt-summary .sfs-rt-total {
  font-weight: 700;
  font-size: 14.5px;
  border-top: 1px solid #c9c4b4;
  margin-top: 9px;
  padding-top: 10px;
  color: var(--sfs-ink);
}
.sfs-rt-status {
  font-size: 10.5px;
  line-height: 1.45;
  text-align: center;
  margin: 12px 0 4px;
}
.sfs-rt-stamp {
  display: inline-block;
  margin: 0 auto 8px;
  padding: 4px 12px;
  border: 2px solid var(--sfs-green);
  border-radius: 3px;
  color: var(--sfs-green);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2em;
}
.sfs-rt-success-title {
  display: block;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--sfs-ink);
}
.sfs-rt-success-msg {
  display: block;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  color: var(--sfs-muted);
  font-size: 10.5px;
  margin-top: 3px;
  line-height: 1.45;
}
.sfs-rt-reprint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 4px auto 0;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--sfs-muted);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  padding: 6px 12px;
  transition: color 150ms ease;
}
.sfs-rt-reprint:hover {
  color: var(--sfs-green);
}
@media (prefers-reduced-motion: reduce) {
  .sfs-rt-paper {
    animation: none;
  }
}
/* Compact one-screen desktop preset preserving full content & readability */
.sfs-rt-compact {
  width: min(100%, 536px);
}
.sfs-rt-compact .sfs-rt-printer {
  height: 46px;
  border-radius: 8px;
}
.sfs-rt-compact .sfs-rt-printer-top {
  padding: 5px 14px 0;
}
.sfs-rt-compact .sfs-rt-slot {
  top: 23px;
  height: 6px;
}
.sfs-rt-compact .sfs-rt-feed {
  margin: -18px auto 0;
  width: 94%;
  padding-bottom: 6px;
}
.sfs-rt-compact .sfs-rt-paper {
  padding: 10px 15px 12px;
}
.sfs-rt-compact .sfs-rt-heading {
  padding-bottom: 4px;
}
.sfs-rt-compact .sfs-rt-brand {
  font-size: 15.5px;
  letter-spacing: 0.12em;
}
.sfs-rt-compact .sfs-rt-title {
  margin-top: 1px;
  font-size: 8.5px;
}
.sfs-rt-compact .sfs-rt-meta {
  padding: 4px 0;
  font-size: 9.5px;
}
.sfs-rt-compact .sfs-rt-meta-k {
  font-size: 7.5px;
}
.sfs-rt-compact .sfs-rt-customer {
  padding: 4px 0;
  gap: 2px 10px;
  font-size: 9.5px;
}
@media (min-width: 640px) {
  .sfs-rt-compact .sfs-rt-customer {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sfs-rt-compact .sfs-rt-cust-full {
    grid-column: 1 / -1;
  }
}
.sfs-rt-compact .sfs-rt-columns {
  margin-top: 4px;
  font-size: 9px;
}
.sfs-rt-compact .sfs-rt-items {
  margin: 1px 0 3px;
}
.sfs-rt-compact .sfs-rt-items li {
  padding: 3px 0;
}
.sfs-rt-compact .sfs-rt-product {
  font-size: 10.5px;
  line-height: 1.22;
}
.sfs-rt-compact .sfs-rt-product small {
  font-size: 9px;
  margin-top: 1px;
}
.sfs-rt-compact .sfs-rt-price {
  font-size: 10.5px;
}
.sfs-rt-compact .sfs-rt-summary {
  padding: 4px 0 2px;
  font-size: 9.5px;
}
.sfs-rt-compact .sfs-rt-summary > div {
  margin: 1.5px 0;
}
.sfs-rt-compact .sfs-rt-summary .sfs-rt-total {
  font-size: 12.5px;
  margin-top: 4px;
  padding-top: 4px;
}
.sfs-rt-compact .sfs-rt-status {
  margin: 5px 0 1px;
}
.sfs-rt-compact .sfs-rt-stamp {
  margin-bottom: 3px;
  padding: 2px 9px;
  font-size: 9.5px;
  letter-spacing: 0.16em;
}
.sfs-rt-compact .sfs-rt-success-title {
  font-size: 10px;
}
.sfs-rt-compact .sfs-rt-success-msg {
  font-size: 9px;
  margin-top: 1px;
  line-height: 1.25;
}
.sfs-rt-compact .sfs-rt-reprint {
  margin-top: 0;
  padding: 2px 10px;
  font-size: 9.5px;
}
@media (max-width: 420px) {
  .sfs-rt-feed,
  .sfs-rt-compact .sfs-rt-feed {
    width: 92%;
  }
  .sfs-rt-paper,
  .sfs-rt-compact .sfs-rt-paper {
    padding: 15px 13px 17px;
  }
}
`;function Pe(){var D;const t=me(),[j]=fe(),s=le("(prefers-reduced-motion: reduce)"),{lastOrder:f,setLastOrder:C,clearCart:n,clearBuyNowItem:h}=ue(),M=(D=t.state)==null?void 0:D.order,m=j.get("gateway"),v=j.get("order_id"),u=j.get("order_key"),p=m==="phonepe"&&!!v&&!!u,[g,I]=R.useState(null),[F,r]=R.useState(p),[z,T]=R.useState(null),[y,E]=R.useState(!1),[N,O]=R.useState(null),A=R.useRef(!1);R.useEffect(()=>{if(!p||!v||!u)return;let c=!1;return(async()=>{r(!0),T(null);try{const l=await be.getStatus({order_id:Number(v),order_key:u});if(c)return;if(l.is_paid&&l.order){const o=l.order,Q={orderId:o.order_number||String(o.order_id),orderKey:u,createdAt:o.created_at||new Date().toISOString(),items:o.items.map(i=>({id:`${o.order_id}-${i.productId}`,productId:i.productId,slug:i.slug||i.productId,name:i.name,image:i.image||"/images/salwar-suit-emerald.jpg",price:i.price,selectedColor:{name:"Selected Shade",hex:"#233F12"},selectedSize:"Free Size",quantity:i.quantity,fabric:"Curated Ethnic Wear"})),subtotal:o.subtotal,discount:o.discount,couponDiscount:0,shipping:o.shipping,tax:o.tax,total:o.total,paymentMethod:"sfs_phonepe",paymentStatus:"paid",transactionId:o.transaction_id||void 0,deliveryOption:o.shipping_method.toLowerCase().includes("express")?"express":"standard",shippingMethodLabel:o.shipping_method||void 0,customer:{fullName:o.customer.fullName,email:o.customer.email,phone:o.customer.phone},shippingAddress:{line1:o.shipping_address.line1,line2:o.shipping_address.line2,city:o.shipping_address.city,state:o.shipping_address.state,pincode:o.shipping_address.pincode,country:"India"},mode:"cart",status:"Confirmed"};I(Q),C(Q),await n(),h()}else T(`Payment for Order #${l.order_id} could not be confirmed yet (status: ${l.status}). No fake confirmation was generated.`)}catch(l){c||T(l instanceof Error?l.message:"Unable to verify PhonePe transaction status.")}finally{c||r(!1)}})(),()=>{c=!0}},[p,v,u,C,n,h]);const a=g??M??f,w=R.useMemo(()=>a?a.items.map(c=>{var x;return{id:c.id,name:c.name,sku:c.sku,description:[(x=c.selectedColor)==null?void 0:x.name,c.selectedSize?`Size ${c.selectedSize}`:void 0].filter(Boolean).join(" · "),quantity:Math.max(1,c.quantity),price:S(c.price)}}):[],[a]),$=a==null?void 0:a.createdAt,b=R.useMemo(()=>{if($)try{return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(new Date($))}catch{return}},[$]),G=async()=>{if(!(!a||A.current||y)){A.current=!0,E(!0),O(null);try{const c=await Te(a);O({type:"success",message:`Receipt downloaded as ${c}`})}catch(c){O({type:"error",message:c instanceof Error?c.message:"Unable to generate PDF receipt. Please try again."})}finally{A.current=!1,E(!1)}}};if(F)return e.jsx("section",{className:"py-20 bg-ivory min-h-[75vh] flex items-center",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-md bg-white border border-border rounded-[6px] p-8 space-y-4",children:[e.jsx(ie,{className:"w-8 h-8 mx-auto animate-spin text-brand-green","aria-hidden":"true"}),e.jsx("h1",{className:"font-serif text-2xl font-medium text-ink",children:"Verifying Your Payment"}),e.jsx("p",{className:"font-sans text-xs sm:text-sm text-ink-secondary",children:"Confirming payment settlement with the gateway before printing your receipt…"})]})})});if(z)return e.jsx("section",{className:"py-16 bg-ivory min-h-[75vh]",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[6px] p-8 sm:p-10 space-y-5",children:[e.jsx(oe,{className:"w-10 h-10 mx-auto text-red-700","aria-hidden":"true"}),e.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"Payment Confirmation Pending"}),e.jsx("p",{className:"font-sans text-sm text-ink-secondary leading-relaxed",children:z}),e.jsxs("div",{className:"flex flex-wrap justify-center gap-3 pt-2",children:[e.jsx(J,{asChild:!0,variant:"primary",children:e.jsx(V,{to:"/checkout",children:"Return to Checkout"})}),e.jsx(J,{asChild:!0,variant:"outline",children:e.jsx(V,{to:"/orders",children:"Check My Orders"})})]})]})})});if(!a||a.items.length===0)return e.jsx("section",{className:"py-20 bg-ivory min-h-[70vh]",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10",children:[e.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"No recent order found"}),e.jsx("p",{className:"mt-2 font-sans text-sm text-ink-secondary",children:"Explore our curated collection and place an order through checkout."}),e.jsx(J,{asChild:!0,variant:"primary",size:"lg",className:"mt-6",children:e.jsx(V,{to:"/shop",children:"Continue Shopping"})})]})})});const Y=[a.customer.email,a.customer.phone?`${a.customer.countryCode?`${a.customer.countryCode} `:""}${a.customer.phone}`:""].filter(Boolean).join(" · "),_=`${a.shippingAddress.line1}${a.shippingAddress.line2?`, ${a.shippingAddress.line2}`:""}, ${a.shippingAddress.city}, ${a.shippingAddress.state} — ${a.shippingAddress.pincode}`,B=a.items.reduce((c,x)=>c+x.quantity,0),k=de(a),P=a.shippingMethodLabel||(a.deliveryOption==="express"?"Express Priority":"Standard Dispatch");return e.jsx("section",{"aria-label":"Order Confirmation",className:"bg-ivory py-5 sm:py-6 lg:py-2.5 pb-24 lg:pb-3 lg:min-h-[calc(100dvh-112px)] lg:flex lg:items-center overflow-x-clip",children:e.jsx("div",{className:"mx-auto max-w-container px-4 sm:px-6 lg:px-8 w-full",children:e.jsxs("div",{className:"mx-auto max-w-[1140px] grid grid-cols-1 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-5 lg:gap-7 xl:gap-10 items-start lg:items-center",children:[e.jsxs("div",{className:"flex flex-col items-center",children:[e.jsxs(ee.div,{initial:s?!1:{opacity:0,y:8},animate:{opacity:1,y:0},transition:{duration:s?0:.35,ease:[.22,1,.36,1]},className:"w-full max-w-[536px] mb-2 flex items-start gap-2.5",children:[e.jsx("div",{className:"h-8 w-8 mt-0.5 rounded-full bg-white border border-brand-green/30 flex items-center justify-center text-brand-green shrink-0 shadow-sm",children:e.jsx(ve,{className:"w-4 h-4","aria-hidden":"true"})}),e.jsxs("div",{className:"min-w-0",children:[e.jsxs("p",{className:"typo-label text-[10px] tracking-[0.18em] text-brand-secondary leading-none",children:["ORDER CONFIRMED · #",a.orderId]}),e.jsxs("h1",{className:"mt-0.5 font-serif text-[22px] sm:text-[26px] xl:text-[28px] font-medium leading-[1.1] text-ink truncate",children:["Thank You, ",a.customer.fullName]}),e.jsx("p",{className:"mt-0.5 font-sans text-[11.5px] text-ink-secondary leading-snug",children:"Your order is recorded and your official atelier confirmation receipt is printing below."})]})]}),e.jsx(ke,{compact:!0,className:"w-full",items:w,storeName:"SMART FASHION STORES",receiptHeading:"ORDER CONFIRMATION",orderNumber:a.orderId,orderDate:b,orderStatus:a.status,customerName:a.customer.fullName,customerContact:Y,shippingAddress:_,currency:"INR",locale:"en-IN",shipping:S(a.shipping),tax:S(a.tax??0),discount:S(a.discount),couponDiscount:S(a.couponDiscount),couponCode:a.couponCode,authoritativeTotalMinor:S(a.total),paymentLabel:Z(a.paymentMethod),paymentStatusLabel:ae(a),transactionId:a.transactionId,stampLabel:k,successMessage:"Your order has been successfully placed.",supportingMessage:"Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."})]}),e.jsxs(ee.div,{initial:s?!1:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{delay:s?0:.25,duration:s?0:.35,ease:[.22,1,.36,1]},className:"space-y-3",children:[e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-4 sm:p-5 shadow-[0_6px_24px_rgba(35,63,18,0.05)] space-y-3.5",children:[e.jsxs("div",{className:"flex items-start justify-between gap-3 border-b border-border/80 pb-3",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"inline-flex items-center px-2 py-0.5 rounded-[2px] border border-brand-green/35 bg-ivory font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-green",children:k}),e.jsxs("span",{className:"font-sans text-xs font-semibold text-ink",children:["#",a.orderId]})]}),e.jsxs("p",{className:"mt-1 font-sans text-xs text-ink-secondary truncate",children:[B," ",B===1?"piece":"pieces"," ·"," ",Z(a.paymentMethod)]})]}),e.jsxs("div",{className:"text-right shrink-0",children:[e.jsx("p",{className:"font-sans text-[10px] uppercase tracking-[0.12em] text-ink-secondary",children:"Final Total"}),e.jsx("p",{className:"font-serif text-xl sm:text-2xl font-semibold text-brand-green tabular-nums leading-tight",children:ne(a.total)})]})]}),e.jsx(J,{type:"button",variant:"primary",size:"lg",disabled:y,"aria-busy":y,onClick:()=>void G(),className:"w-full h-11",children:y?e.jsxs(e.Fragment,{children:[e.jsx(ie,{className:"w-4 h-4 animate-spin","aria-hidden":"true"}),e.jsx("span",{children:"Generating PDF…"})]}):e.jsxs(e.Fragment,{children:[e.jsx(Ne,{className:"w-4 h-4","aria-hidden":"true"}),e.jsx("span",{children:"Download Receipt PDF"})]})}),e.jsxs("div",{className:"grid grid-cols-2 gap-2.5",children:[e.jsx(J,{asChild:!0,variant:"outline",className:"h-10 px-3 text-xs sm:text-sm",children:e.jsxs(V,{to:`/orders/${a.orderId}`,children:[e.jsx("span",{className:"truncate",children:"View Order Details"}),e.jsx(we,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"})]})}),e.jsx(J,{asChild:!0,variant:"outline",className:"h-10 px-3 text-xs sm:text-sm",children:e.jsx(V,{to:"/shop",className:"truncate",children:"Continue Shopping"})})]}),e.jsxs(V,{to:`/track-order?orderId=${a.orderId}`,className:"w-full h-9 rounded-[4px] border border-border/80 bg-ivory/60 hover:bg-ivory hover:border-brand-green/50 flex items-center justify-center gap-2 font-sans text-xs font-medium text-brand-green transition-colors",children:[e.jsx(ce,{className:"w-3.5 h-3.5","aria-hidden":"true"}),e.jsx("span",{children:"Track My Order"})]}),N&&e.jsxs("div",{role:N.type==="error"?"alert":"status",className:N.type==="error"?"rounded-[4px] border border-red-200 bg-red-50 px-3 py-2 font-sans text-xs text-red-800 flex items-center gap-2":"rounded-[4px] border border-brand-green/25 bg-ivory px-3 py-2 font-sans text-xs text-brand-green flex items-center gap-2",children:[N.type==="success"?e.jsx(Se,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}):e.jsx(oe,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{className:"truncate",children:N.message})]})]}),e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-1",children:[e.jsxs("p",{className:"font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[e.jsx(ce,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{children:"Delivery Destination"})]}),e.jsx("p",{className:"font-sans text-sm font-medium text-ink",children:a.customer.fullName}),e.jsx("p",{className:"font-sans text-xs text-ink-secondary leading-snug",children:_}),a.customer.phone&&e.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:["Mobile:"," ",a.customer.countryCode?`${a.customer.countryCode} `:"",a.customer.phone]})]}),e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-2",children:[e.jsxs("p",{className:"font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[e.jsx(Ce,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{children:"Dispatch & Payment Summary"})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-sans text-xs",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] uppercase tracking-[0.1em] text-ink-secondary",children:"Delivery Method"}),e.jsx("p",{className:"font-medium text-ink mt-0.5",children:P}),e.jsxs("p",{className:"text-ink-secondary",children:[a.shipping===0?"Complimentary":ne(a.shipping),a.estimatedDeliveryLabel?` · ${a.estimatedDeliveryLabel}`:""]})]}),e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] uppercase tracking-[0.1em] text-ink-secondary",children:"Payment Details"}),e.jsx("p",{className:"font-medium text-ink mt-0.5",children:Z(a.paymentMethod)}),e.jsx("p",{className:"text-ink-secondary",children:ae(a)})]})]}),a.notes&&e.jsxs("p",{className:"font-sans text-xs text-ink-secondary pt-1 border-t border-border/60",children:["Note: “",a.notes,"”"]})]})]})]})})})}export{Pe as default};
