const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-CLgrXSxc.js","assets/index-B5f5lr3d.js","assets/index-Bu9Vb2eq.css"])))=>i.map(i=>d[i]);
import{c as oe,a3 as xe,j as t,u as le,r as I,m as X,N as me,a4 as he,o as fe,v as ue,_ as re,s as ie,B as U,L as V,a5 as ge,a1 as ye,C as be,T as je}from"./index-B5f5lr3d.js";import{f as ee,b as te,t as C,g as ve,c as ce,d as Ne,a as we}from"./receiptCurrency-x0qd2XPd.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Se=oe("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ce=oe("PackageCheck",[["path",{d:"m16 16 2 2 4-4",key:"gfu2re"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14",key:"e7tb2h"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}],["polyline",{points:"3.29 7 12 12 20.71 7",key:"ousv84"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12",key:"a4e8g8"}]]);function P(s){return s.replace(/[\u2013\u2014]/g,"-").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\u20B9/g,"Rs. ").replace(/\u00B7/g," | ").replace(/[^\x20-\x7E\xA0-\xFF]/g," ").trim()}function H(s){return`Rs. ${new Intl.NumberFormat("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}).format((s||0)/100)}`}async function Fe(s){var ae;if(!s||!s.orderId||!((ae=s.items)!=null&&ae.length))throw new Error("Cannot generate receipt PDF without confirmed order details.");const{jsPDF:j}=await xe(async()=>{const{jsPDF:i}=await import("./jspdf.es.min-CLgrXSxc.js").then(d=>d.j);return{jsPDF:i}},__vite__mapDeps([0,1,2])),e=new j({orientation:"portrait",unit:"mm",format:"a4",compress:!1}),m=210,F=297,r=16,f=m-r*2,$=F-26,x=[35,63,18],v=[248,247,237],u=[41,43,34],p=[107,113,101],g=[217,212,195],R=[93,133,45],T=[255,255,255];let n=r;const E=(i=!1)=>{const d=i?18:30;if(e.setFillColor(...v),e.setDrawColor(...g),e.setLineWidth(.35),e.roundedRect(r,n,f,d,1.5,1.5,"FD"),e.setFillColor(...x),e.rect(r,n,2.2,d,"F"),i){e.setFont("times","bold"),e.setFontSize(12),e.setTextColor(...x),e.text("SMART FASHION STORES",r+7,n+11.2),e.setFont("helvetica","normal"),e.setFontSize(8.5),e.setTextColor(...p),e.text(P(`ORDER RECEIPT #${s.orderId}`),m-r-5,n+11.2,{align:"right"}),n+=d+6;return}const _=r+12.5,W=n+15;e.setDrawColor(...x),e.setLineWidth(.45),e.circle(_,W,6.2,"S"),e.setFont("times","bold"),e.setFontSize(10.5),e.setTextColor(...x),e.text("SF",_,W+3.3,{align:"center"}),e.setFont("times","bold"),e.setFontSize(17),e.setTextColor(...x),e.text("SMART FASHION STORES",r+22,n+12.5),e.setFont("helvetica","normal"),e.setFontSize(7.8),e.setTextColor(...p),e.text("SMART LOOKS FOR SHARP WOMEN  |  INDIAN ETHNIC WEAR",r+22,n+18.2),e.setFont("helvetica","bold"),e.setFontSize(9.5),e.setTextColor(...x),e.text("ORDER CONFIRMATION",m-r-5,n+12.5,{align:"right"});const B=ce(s);e.setFont("helvetica","bold"),e.setFontSize(7.8),e.setTextColor(...R),e.text(B,m-r-5,n+18.2,{align:"right"}),n+=d+7},k=()=>{e.setFillColor(...x),e.rect(r,n,f,8.5,"F"),e.setFont("helvetica","bold"),e.setFontSize(8),e.setTextColor(...T),e.text("#",r+3,n+5.7),e.text("ITEM & SILHOUETTE",r+12,n+5.7),e.text("QTY",r+114,n+5.7,{align:"right"}),e.text("UNIT PRICE",r+144,n+5.7,{align:"right"}),e.text("AMOUNT",m-r-3,n+5.7,{align:"right"}),n+=10.5},y=(i,d=!1)=>{n+i<=$||(e.addPage(),n=r,E(!0),d&&k())};E(!1);const O=new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(s.createdAt||Date.now()));e.setFillColor(...T),e.setDrawColor(...g),e.setLineWidth(.3);const N=!!s.transactionId,z=N?24:18;e.roundedRect(r,n,f,z,1.2,1.2,"FD");const A=f/4,a=(i,d,_,W)=>{const B=r+4+i*A,G=n+5.2+d;e.setFont("helvetica","bold"),e.setFontSize(6.8),e.setTextColor(...p),e.text(_,B,G),e.setFont("helvetica","normal"),e.setFontSize(8.5),e.setTextColor(...u);const Q=e.splitTextToSize(P(W),A-6);e.text(Q[0]||"",B,G+4.5)};a(0,0,"ORDER NUMBER",`#${s.orderId}`),a(1,0,"ORDER DATE",O),a(2,0,"ORDER STATUS",s.status||"Confirmed"),a(3,0,"CURRENCY","INR (Indian Rupee)"),N&&s.transactionId&&(e.setFont("helvetica","bold"),e.setFontSize(6.8),e.setTextColor(...p),e.text("TRANSACTION REF:",r+4,n+18.8),e.setFont("helvetica","normal"),e.setFontSize(8),e.setTextColor(...u),e.text(P(s.transactionId),r+35,n+18.8)),n+=z+6;const w=(f-6)/2,D=[s.customer.fullName,`${s.shippingAddress.line1}${s.shippingAddress.line2?`, ${s.shippingAddress.line2}`:""}`,`${s.shippingAddress.city}, ${s.shippingAddress.state} - ${s.shippingAddress.pincode}`,s.shippingAddress.country||"India",s.customer.email?`Email: ${s.customer.email}`:"",s.customer.phone?`Mobile: ${s.customer.countryCode?`${s.customer.countryCode} `:""}${s.customer.phone}`:""].filter(Boolean),L=[];D.forEach(i=>{const d=e.splitTextToSize(P(i),w-8);L.push(...d)});const K=[`Method: ${ee(s.paymentMethod)}`,`Payment Status: ${te(s)}`,`Dispatch: ${s.shippingMethodLabel||(s.deliveryOption==="express"?"Express Priority":"Standard Dispatch")}`,s.billingAddress?`Billing: ${s.billingAddress.line1}, ${s.billingAddress.city} - ${s.billingAddress.pincode}`:"Billing: Same as shipping address",s.notes?`Instructions: ${s.notes}`:""].filter(Boolean),M=[];K.forEach(i=>{const d=e.splitTextToSize(P(i),w-8);M.push(...d)});const Y=Math.max(L.length,M.length),c=Math.max(26,12+Y*4.2+3);e.setFillColor(...T),e.setDrawColor(...g),e.roundedRect(r,n,w,c,1.2,1.2,"FD"),e.roundedRect(r+w+6,n,w,c,1.2,1.2,"FD"),e.setFont("helvetica","bold"),e.setFontSize(7.5),e.setTextColor(...x),e.text("CUSTOMER & SHIPPING ADDRESS",r+4,n+6),e.text("PAYMENT & FULFILLMENT",r+w+10,n+6),e.setFont("helvetica","normal"),e.setFontSize(8.2),e.setTextColor(...u),L.forEach((i,d)=>{e.text(i,r+4,n+11.2+d*4.2)}),M.forEach((i,d)=>{e.text(i,r+w+10,n+11.2+d*4.2)}),n+=c+7,y(22,!1),k(),s.items.forEach((i,d)=>{var ne;const _=e.splitTextToSize(P(i.name),94),W=[i.sku?`SKU: ${i.sku}`:null,(ne=i.selectedColor)!=null&&ne.name?`Colour: ${i.selectedColor.name}`:null,i.selectedSize?`Size: ${i.selectedSize}`:null].filter(Boolean).join(" | "),B=W?e.splitTextToSize(P(W),94):[],G=5+_.length*4.2+B.length*3.6+3;if(y(G+2,!0),d%2===1&&(e.setFillColor(...v),e.rect(r,n-3.2,f,G,"F")),e.setFont("helvetica","normal"),e.setFontSize(8.2),e.setTextColor(...p),e.text(String(d+1).padStart(2,"0"),r+3,n+1),e.setFont("helvetica","bold"),e.setFontSize(8.8),e.setTextColor(...u),_.forEach((J,Z)=>{e.text(J,r+12,n+1+Z*4.2)}),B.length>0){e.setFont("helvetica","normal"),e.setFontSize(7.6),e.setTextColor(...p);const J=n+1+_.length*4.2;B.forEach((Z,pe)=>{e.text(Z,r+12,J+pe*3.6)})}const Q=C(i.price),de=Q*Math.max(1,i.quantity);e.setFont("helvetica","normal"),e.setFontSize(8.5),e.setTextColor(...u),e.text(String(i.quantity),r+114,n+1,{align:"right"}),e.text(H(Q),r+144,n+1,{align:"right"}),e.setFont("helvetica","bold"),e.text(H(de),m-r-3,n+1,{align:"right"}),n+=G,e.setDrawColor(...g),e.setLineWidth(.2),e.line(r,n-2,m-r,n-2)}),n+=5;const S=[{label:"Subtotal",value:H(C(s.subtotal))}];s.discount>0&&S.push({label:"Catalogue Savings",value:`-${H(C(s.discount))}`,tone:"sage"}),s.couponDiscount>0&&S.push({label:`Coupon Discount${s.couponCode?` (${P(s.couponCode)})`:""}`,value:`-${H(C(s.couponDiscount))}`,tone:"sage"}),S.push({label:"Delivery Charges",value:s.shipping>0?H(C(s.shipping)):"Complimentary"}),S.push({label:"Applicable Taxes",value:s.tax&&s.tax>0?H(C(s.tax)):"Inclusive of all taxes",tone:s.tax&&s.tax>0?void 0:"muted"}),S.push({label:"Final Order Total",value:H(C(s.total)),tone:"total"});const h=88,o=m-r-h,b=S.length*6.8+10;y(b+16,!1),e.setFillColor(...v),e.setDrawColor(...g),e.setLineWidth(.35),e.roundedRect(o,n,h,b,1.5,1.5,"FD");let l=n+7;S.forEach(i=>{i.tone==="total"?(e.setDrawColor(...x),e.setLineWidth(.35),e.line(o+4,l-4,o+h-4,l-4),e.setFont("helvetica","bold"),e.setFontSize(9.8),e.setTextColor(...x)):i.tone==="sage"?(e.setFont("helvetica","normal"),e.setFontSize(8.4),e.setTextColor(...R)):i.tone==="muted"?(e.setFont("helvetica","normal"),e.setFontSize(8.2),e.setTextColor(...p)):(e.setFont("helvetica","normal"),e.setFontSize(8.4),e.setTextColor(...u)),e.text(i.label,o+5,l),e.text(i.value,o+h-5,l,{align:"right"}),l+=6.8}),e.setFont("times","italic"),e.setFontSize(10.5),e.setTextColor(...x),e.text("Thank you for choosing Smart Fashion Stores.",r,n+8),e.setFont("helvetica","normal"),e.setFontSize(8),e.setTextColor(...p);const q=e.splitTextToSize("We can't wait for you to experience your new ensemble. Keep this document for your records.",f-h-10);e.text(q,r,n+14);const se=e.getNumberOfPages();for(let i=1;i<=se;i++)e.setPage(i),e.setDrawColor(...g),e.setLineWidth(.25),e.line(r,F-17,m-r,F-17),e.setFont("helvetica","normal"),e.setFontSize(7.5),e.setTextColor(...p),e.text(`Smart Fashion Stores  |  Order Confirmation #${P(s.orderId)}`,r,F-11.5),e.text(`Page ${i} of ${se}`,m-r,F-11.5,{align:"right"});return{doc:e,filename:ve(s.orderId)}}async function Te(s){const{doc:j,filename:e}=await Fe(s);return j.save(e),e}function ke({items:s,storeName:j="SMART FASHION STORES",receiptHeading:e="ORDER CONFIRMATION",orderNumber:m,orderDate:F,orderStatus:r="Confirmed",customerName:f,customerContact:$,shippingAddress:x,currency:v="INR",locale:u="en-IN",shipping:p=0,tax:g=0,discount:R=0,couponDiscount:T=0,couponCode:n,authoritativeTotalMinor:E,paymentLabel:k,paymentStatusLabel:y,transactionId:O,stampLabel:N="ORDER CONFIRMED",successMessage:z="Your order has been successfully placed.",supportingMessage:A="Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble.",className:a="",style:w}){const D=JSON.stringify([m,s,v,p,g,R,T,E,N]);return t.jsx(De,{items:s,storeName:j,receiptHeading:e,orderNumber:m,orderDate:F,orderStatus:r,customerName:f,customerContact:$,shippingAddress:x,currency:v,locale:u,shipping:p,tax:g,discount:R,couponDiscount:T,couponCode:n,authoritativeTotalMinor:E,paymentLabel:k,paymentStatusLabel:y,transactionId:O,stampLabel:N,successMessage:z,supportingMessage:A,className:a,style:w},D)}function De({items:s,storeName:j,receiptHeading:e,orderNumber:m,orderDate:F,orderStatus:r,customerName:f,customerContact:$,shippingAddress:x,currency:v,locale:u,shipping:p,tax:g,discount:R,couponDiscount:T,couponCode:n,authoritativeTotalMinor:E,paymentLabel:k,paymentStatusLabel:y,transactionId:O,stampLabel:N,successMessage:z,supportingMessage:A,className:a,style:w}){const D=le("(prefers-reduced-motion: reduce)"),[L,K]=I.useState(0),[M,Y]=I.useState(!1),{subtotal:c,total:S}=Ne(s,p,g,T,E),h=new Intl.NumberFormat(u,{style:"currency",currency:v,minimumFractionDigits:2,maximumFractionDigits:2}),o=10**(h.resolvedOptions().maximumFractionDigits??2),b=l=>h.format(l/o);return t.jsx("div",{style:w,className:a,children:t.jsxs(X.section,{initial:D?!1:{opacity:0,scale:.96,y:10},animate:{opacity:1,scale:1,y:0},transition:{duration:D?0:.45,ease:[.22,1,.36,1]},className:"sfs-receipt-checkout","aria-label":`${j} order confirmation receipt`,children:[t.jsx("style",{children:Ie}),t.jsxs("div",{className:"sfs-rt-printer","aria-hidden":"true",children:[t.jsxs("div",{className:"sfs-rt-printer-top",children:[t.jsx("span",{className:"sfs-rt-model",children:"ATELIER DISPATCH TERMINAL"}),t.jsxs("span",{className:"sfs-rt-led-group",children:[t.jsx("span",{className:"sfs-rt-led-label",children:"CONFIRMED"}),t.jsx("span",{className:"sfs-rt-light"})]})]}),t.jsx("div",{className:"sfs-rt-slot"})]}),t.jsx("div",{className:"sfs-rt-feed",children:t.jsxs("article",{className:`sfs-rt-paper${M||D?" sfs-rt-instant":""}`,children:[t.jsxs("header",{className:"sfs-rt-heading",children:[t.jsx("p",{className:"sfs-rt-brand",children:j}),t.jsx("h2",{className:"sfs-rt-title",children:e})]}),t.jsxs("div",{className:"sfs-rt-meta",children:[t.jsxs("div",{children:[t.jsx("span",{className:"sfs-rt-meta-k",children:"ORDER NO."}),t.jsxs("span",{className:"sfs-rt-meta-v",children:["#",m]})]}),t.jsxs("div",{children:[t.jsx("span",{className:"sfs-rt-meta-k",children:"STATUS"}),t.jsx("span",{className:"sfs-rt-meta-v",children:r})]}),t.jsxs("div",{className:"sfs-rt-meta-right",children:[t.jsx("span",{className:"sfs-rt-meta-k",children:"DATE"}),t.jsx("span",{className:"sfs-rt-meta-v",children:F||"TODAY"})]})]}),(f||$||x||k||y||O)&&t.jsxs("div",{className:"sfs-rt-customer",children:[f&&t.jsxs("div",{children:[t.jsx("span",{children:"CUSTOMER"}),t.jsx("strong",{children:f})]}),$&&t.jsxs("div",{children:[t.jsx("span",{children:"CONTACT"}),t.jsx("span",{children:$})]}),x&&t.jsxs("div",{children:[t.jsx("span",{children:"SHIP TO"}),t.jsx("span",{className:"sfs-rt-wrap-right",children:x})]}),k&&t.jsxs("div",{children:[t.jsx("span",{children:"METHOD"}),t.jsx("span",{children:k})]}),y&&t.jsxs("div",{children:[t.jsx("span",{children:"PAYMENT STATUS"}),t.jsx("strong",{children:y})]}),O&&t.jsxs("div",{children:[t.jsx("span",{children:"TXN REF"}),t.jsx("span",{className:"sfs-rt-wrap-right",children:O})]})]}),t.jsxs("div",{className:"sfs-rt-columns","aria-hidden":"true",children:[t.jsx("span",{children:"ITEM / DETAILS"}),t.jsx("span",{children:"AMOUNT"})]}),t.jsx("ul",{className:"sfs-rt-items",children:s.map((l,q)=>t.jsxs("li",{children:[t.jsx("span",{className:"sfs-rt-index",children:String(q+1).padStart(2,"0")}),t.jsxs("div",{className:"sfs-rt-product",children:[t.jsx("span",{children:l.name}),t.jsxs("small",{children:[l.sku?`SKU: ${l.sku} · `:"",l.description?`${l.description} · `:"",b(l.price)," × ",l.quantity]})]}),t.jsx("span",{className:"sfs-rt-price",children:b(l.price*l.quantity)})]},`${l.id}-${q}`))}),t.jsxs("dl",{className:"sfs-rt-summary",children:[t.jsxs("div",{children:[t.jsx("dt",{children:"Subtotal"}),t.jsx("dd",{children:b(c)})]}),R>0&&t.jsxs("div",{className:"sfs-rt-savings",children:[t.jsx("dt",{children:"Catalogue Savings"}),t.jsxs("dd",{children:["-",b(R)]})]}),T>0&&t.jsxs("div",{className:"sfs-rt-savings",children:[t.jsxs("dt",{children:["Coupon ",n?`(${n})`:""]}),t.jsxs("dd",{children:["-",b(T)]})]}),t.jsxs("div",{children:[t.jsx("dt",{children:"Delivery Charges"}),t.jsx("dd",{children:p>0?b(p):"Complimentary"})]}),g>0&&t.jsxs("div",{children:[t.jsx("dt",{children:"Applicable Taxes"}),t.jsx("dd",{children:b(g)})]}),t.jsxs("div",{className:"sfs-rt-total",children:[t.jsx("dt",{children:"Final Order Total"}),t.jsx("dd",{children:b(S)})]})]}),t.jsx("div",{className:"sfs-rt-status",role:"status","aria-live":"polite","aria-atomic":"true",children:t.jsxs(X.div,{initial:D||M?!1:{opacity:0,scale:.9},animate:{opacity:1,scale:1},transition:{delay:M||D?0:1.15,duration:D?0:.35,ease:[.22,1,.36,1]},children:[t.jsx("strong",{className:"sfs-rt-stamp",children:N}),t.jsx("span",{className:"sfs-rt-success-title",children:z}),t.jsx("span",{className:"sfs-rt-success-msg",children:A})]},`stamp-${L}`)})]},L)}),t.jsxs("button",{type:"button",className:"sfs-rt-reprint",onClick:l=>{Y(l.detail===0),K(q=>q+1)},children:[t.jsx(me,{className:"w-3 h-3","aria-hidden":"true"}),t.jsx("span",{children:"Replay print"})]})]})})}const Ie=`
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
@media (max-width: 420px) {
  .sfs-rt-feed {
    width: 90%;
  }
  .sfs-rt-paper {
    padding: 18px 14px 20px;
  }
  .sfs-rt-product {
    font-size: 11px;
  }
  .sfs-rt-price {
    font-size: 11px;
  }
}
`;function Oe(){var Y;const s=he(),[j]=fe(),e=le("(prefers-reduced-motion: reduce)"),{lastOrder:m,setLastOrder:F,clearCart:r,clearBuyNowItem:f}=ue(),$=(Y=s.state)==null?void 0:Y.order,x=j.get("gateway"),v=j.get("order_id"),u=j.get("order_key"),p=x==="phonepe"&&!!v&&!!u,[g,R]=I.useState(null),[T,n]=I.useState(p),[E,k]=I.useState(null),[y,O]=I.useState(!1),[N,z]=I.useState(null),A=I.useRef(!1);I.useEffect(()=>{if(!p||!v||!u)return;let c=!1;return(async()=>{n(!0),k(null);try{const h=await we.getStatus({order_id:Number(v),order_key:u});if(c)return;if(h.is_paid&&h.order){const o=h.order,b={orderId:o.order_number||String(o.order_id),orderKey:u,createdAt:o.created_at||new Date().toISOString(),items:o.items.map(l=>({id:`${o.order_id}-${l.productId}`,productId:l.productId,slug:l.slug||l.productId,name:l.name,image:l.image||"/images/salwar-suit-emerald.jpg",price:l.price,selectedColor:{name:"Selected Shade",hex:"#233F12"},selectedSize:"Free Size",quantity:l.quantity,fabric:"Curated Ethnic Wear"})),subtotal:o.subtotal,discount:o.discount,couponDiscount:0,shipping:o.shipping,tax:o.tax,total:o.total,paymentMethod:"sfs_phonepe",paymentStatus:"paid",transactionId:o.transaction_id||void 0,deliveryOption:o.shipping_method.toLowerCase().includes("express")?"express":"standard",shippingMethodLabel:o.shipping_method||void 0,customer:{fullName:o.customer.fullName,email:o.customer.email,phone:o.customer.phone},shippingAddress:{line1:o.shipping_address.line1,line2:o.shipping_address.line2,city:o.shipping_address.city,state:o.shipping_address.state,pincode:o.shipping_address.pincode,country:"India"},mode:"cart",status:"Confirmed"};R(b),F(b),r(),f()}else k(`Payment for Order #${h.order_id} could not be confirmed yet (status: ${h.status}). No fake confirmation was generated.`)}catch(h){c||k(h instanceof Error?h.message:"Unable to verify PhonePe transaction status.")}finally{c||n(!1)}})(),()=>{c=!0}},[p,v,u,F,r,f]);const a=g??$??m,w=I.useMemo(()=>a?a.items.map(c=>{var S;return{id:c.id,name:c.name,sku:c.sku,description:[(S=c.selectedColor)==null?void 0:S.name,c.selectedSize?`Size ${c.selectedSize}`:void 0].filter(Boolean).join(" · "),quantity:Math.max(1,c.quantity),price:C(c.price)}}):[],[a]),D=I.useMemo(()=>{if(a!=null&&a.createdAt)try{return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(a.createdAt))}catch{return}},[a==null?void 0:a.createdAt]),L=async()=>{if(!(!a||A.current||y)){A.current=!0,O(!0),z(null);try{const c=await Te(a);z({type:"success",message:`Receipt downloaded as ${c}`})}catch(c){z({type:"error",message:c instanceof Error?c.message:"Unable to generate PDF receipt. Please try again."})}finally{A.current=!1,O(!1)}}};if(T)return t.jsx("section",{className:"py-20 bg-ivory min-h-[75vh] flex items-center",children:t.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:t.jsxs("div",{className:"mx-auto max-w-md bg-white border border-border rounded-[6px] p-8 space-y-4",children:[t.jsx(re,{className:"w-8 h-8 mx-auto animate-spin text-brand-green","aria-hidden":"true"}),t.jsx("h1",{className:"font-serif text-2xl font-medium text-ink",children:"Verifying Your Payment"}),t.jsx("p",{className:"font-sans text-xs sm:text-sm text-ink-secondary",children:"Confirming payment settlement with the gateway before printing your receipt…"})]})})});if(E)return t.jsx("section",{className:"py-16 bg-ivory min-h-[75vh]",children:t.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:t.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[6px] p-8 sm:p-10 space-y-5",children:[t.jsx(ie,{className:"w-10 h-10 mx-auto text-red-700","aria-hidden":"true"}),t.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"Payment Confirmation Pending"}),t.jsx("p",{className:"font-sans text-sm text-ink-secondary leading-relaxed",children:E}),t.jsxs("div",{className:"flex flex-wrap justify-center gap-3 pt-2",children:[t.jsx(U,{asChild:!0,variant:"primary",children:t.jsx(V,{to:"/checkout",children:"Return to Checkout"})}),t.jsx(U,{asChild:!0,variant:"outline",children:t.jsx(V,{to:"/orders",children:"Check My Orders"})})]})]})})});if(!a||a.items.length===0)return t.jsx("section",{className:"py-20 bg-ivory min-h-[70vh]",children:t.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:t.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10",children:[t.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"No recent order found"}),t.jsx("p",{className:"mt-2 font-sans text-sm text-ink-secondary",children:"Explore our curated collection and place an order through checkout."}),t.jsx(U,{asChild:!0,variant:"primary",size:"lg",className:"mt-6",children:t.jsx(V,{to:"/shop",children:"Continue Shopping"})})]})})});const K=[a.customer.email,a.customer.phone?`${a.customer.countryCode?`${a.customer.countryCode} `:""}${a.customer.phone}`:""].filter(Boolean).join(" · "),M=`${a.shippingAddress.line1}${a.shippingAddress.line2?`, ${a.shippingAddress.line2}`:""}, ${a.shippingAddress.city}, ${a.shippingAddress.state} — ${a.shippingAddress.pincode}`;return t.jsx("section",{className:"py-8 sm:py-14 bg-ivory min-h-[82vh] pb-24 lg:pb-16 overflow-x-clip",children:t.jsx("div",{className:"mx-auto max-w-container px-4 sm:px-6 lg:px-8",children:t.jsxs("div",{className:"mx-auto max-w-3xl space-y-8",children:[t.jsxs(X.div,{initial:e?!1:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:e?0:.4,ease:[.22,1,.36,1]},className:"text-center space-y-2.5",children:[t.jsx("div",{className:"h-12 w-12 mx-auto rounded-full bg-white border border-brand-green/30 flex items-center justify-center text-brand-green shadow-sm",children:t.jsx(ge,{className:"w-6 h-6","aria-hidden":"true"})}),t.jsxs("p",{className:"typo-label text-[11px] tracking-[0.2em] text-brand-secondary",children:["Order Confirmed · #",a.orderId]}),t.jsxs("h1",{className:"font-serif text-[30px] sm:text-[42px] font-medium leading-[1.1] text-ink",children:["Thank You, ",a.customer.fullName]}),t.jsx("p",{className:"font-sans text-xs sm:text-sm text-ink-secondary max-w-xl mx-auto",children:"Your order is recorded and your official atelier confirmation receipt is printing below."})]}),t.jsx("div",{className:"pt-1",children:t.jsx(ke,{items:w,storeName:"SMART FASHION STORES",receiptHeading:"ORDER CONFIRMATION",orderNumber:a.orderId,orderDate:D,orderStatus:a.status,customerName:a.customer.fullName,customerContact:K,shippingAddress:M,currency:"INR",locale:"en-IN",shipping:C(a.shipping),tax:C(a.tax??0),discount:C(a.discount),couponDiscount:C(a.couponDiscount),couponCode:a.couponCode,authoritativeTotalMinor:C(a.total),paymentLabel:ee(a.paymentMethod),paymentStatusLabel:te(a),transactionId:a.transactionId,stampLabel:ce(a),successMessage:"Your order has been successfully placed.",supportingMessage:"Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."})}),t.jsxs(X.div,{initial:e?!1:{opacity:0,y:8},animate:{opacity:1,y:0},transition:{delay:e?0:.45,duration:e?0:.35,ease:[.22,1,.36,1]},className:"bg-white border border-border rounded-[6px] p-5 sm:p-6 space-y-4",children:[t.jsxs("div",{className:"flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3",children:[t.jsx(U,{type:"button",variant:"primary",size:"lg",disabled:y,"aria-busy":y,onClick:()=>void L(),className:"w-full sm:w-auto h-12",children:y?t.jsxs(t.Fragment,{children:[t.jsx(re,{className:"w-4 h-4 animate-spin","aria-hidden":"true"}),t.jsx("span",{children:"Generating PDF…"})]}):t.jsxs(t.Fragment,{children:[t.jsx(Se,{className:"w-4 h-4","aria-hidden":"true"}),t.jsx("span",{children:"Download Receipt PDF"})]})}),t.jsx(U,{asChild:!0,variant:"outline",size:"lg",className:"w-full sm:w-auto h-12",children:t.jsxs(V,{to:`/orders/${a.orderId}`,children:[t.jsx("span",{children:"View Order Details"}),t.jsx(ye,{className:"w-4 h-4","aria-hidden":"true"})]})}),t.jsx(U,{asChild:!0,variant:"outline",size:"lg",className:"w-full sm:w-auto h-12",children:t.jsx(V,{to:`/track-order?orderId=${a.orderId}`,children:"Track My Order"})}),t.jsx(U,{asChild:!0,variant:"outline",size:"lg",className:"w-full sm:w-auto sm:ml-auto h-12",children:t.jsx(V,{to:"/shop",children:"Continue Shopping"})})]}),N&&t.jsxs("div",{role:N.type==="error"?"alert":"status",className:N.type==="error"?"rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs text-red-800 flex items-center gap-2":"rounded-[4px] border border-brand-green/25 bg-ivory px-3.5 py-2.5 font-sans text-xs text-brand-green flex items-center gap-2",children:[N.type==="success"?t.jsx(be,{className:"w-4 h-4 shrink-0","aria-hidden":"true"}):t.jsx(ie,{className:"w-4 h-4 shrink-0","aria-hidden":"true"}),t.jsx("span",{children:N.message})]})]}),t.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-4",children:[t.jsxs("div",{className:"bg-white border border-border rounded-[4px] p-5 space-y-1.5",children:[t.jsxs("p",{className:"font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[t.jsx(je,{className:"w-3.5 h-3.5","aria-hidden":"true"}),t.jsx("span",{children:"Delivery Destination"})]}),t.jsx("p",{className:"font-sans text-sm font-medium text-ink pt-1",children:a.customer.fullName}),t.jsx("p",{className:"font-sans text-xs text-ink-secondary",children:M}),a.customer.phone&&t.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:["Mobile:"," ",a.customer.countryCode?`${a.customer.countryCode} `:"",a.customer.phone]})]}),t.jsxs("div",{className:"bg-white border border-border rounded-[4px] p-5 space-y-1.5",children:[t.jsxs("p",{className:"font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[t.jsx(Ce,{className:"w-3.5 h-3.5","aria-hidden":"true"}),t.jsx("span",{children:"Dispatch & Payment Summary"})]}),t.jsx("p",{className:"font-sans text-sm font-medium text-ink pt-1",children:a.shippingMethodLabel||(a.deliveryOption==="express"?"Express Priority":"Standard Dispatch")}),t.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:[ee(a.paymentMethod)," · ",te(a)]}),a.estimatedDeliveryLabel&&t.jsx("p",{className:"font-sans text-xs text-brand-secondary",children:a.estimatedDeliveryLabel}),a.notes&&t.jsxs("p",{className:"font-sans text-xs text-ink-secondary pt-0.5",children:["Instructions: “",a.notes,"”"]})]})]})]})})})}export{Oe as default};
