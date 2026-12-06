const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-Aaan7vpr.js","assets/index-ByZIovw-.js","assets/index-BZTqm_8u.css"])))=>i.map(i=>d[i]);
import{c as le,a3 as fe,j as e,u as de,r as D,m as ee,N as he,a4 as ue,o as ge,v as ye,_ as ne,s as ie,B as Q,L as X,a5 as be,f as oe,a1 as je,T as ce,C as ve}from"./index-ByZIovw-.js";import{f as Z,b as ae,t as w,g as Ne,c as pe,d as we,a as Se}from"./receiptCurrency-x0qd2XPd.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ce=le("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fe=le("PackageCheck",[["path",{d:"m16 16 2 2 4-4",key:"gfu2re"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14",key:"e7tb2h"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}],["polyline",{points:"3.29 7 12 12 20.71 7",key:"ousv84"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12",key:"a4e8g8"}]]);function L(a){return a.replace(/[\u2013\u2014]/g,"-").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\u20B9/g,"Rs. ").replace(/\u00B7/g," | ").replace(/[^\x20-\x7E\xA0-\xFF]/g," ").trim()}function Y(a){return`Rs. ${new Intl.NumberFormat("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}).format((a||0)/100)}`}async function ke(a){var T;if(!a||!a.orderId||!((T=a.items)!=null&&T.length))throw new Error("Cannot generate receipt PDF without confirmed order details.");const{jsPDF:b}=await fe(async()=>{const{jsPDF:o}=await import("./jspdf.es.min-Aaan7vpr.js").then(d=>d.j);return{jsPDF:o}},__vite__mapDeps([0,1,2])),s=new b({orientation:"portrait",unit:"mm",format:"a4",compress:!1}),m=210,S=297,n=16,f=m-n*2,P=S-26,x=[35,63,18],j=[248,247,237],h=[41,43,34],p=[107,113,101],u=[217,212,195],R=[93,133,45],C=[255,255,255];let r=n;const I=(o=!1)=>{const d=o?18:30;if(s.setFillColor(...j),s.setDrawColor(...u),s.setLineWidth(.35),s.roundedRect(n,r,f,d,1.5,1.5,"FD"),s.setFillColor(...x),s.rect(n,r,2.2,d,"F"),o){s.setFont("times","bold"),s.setFontSize(12),s.setTextColor(...x),s.text("SMART FASHION STORES",n+7,r+11.2),s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...p),s.text(L(`ORDER RECEIPT #${a.orderId}`),m-n-5,r+11.2,{align:"right"}),r+=d+6;return}const W=n+12.5,G=r+15;s.setDrawColor(...x),s.setLineWidth(.45),s.circle(W,G,6.2,"S"),s.setFont("times","bold"),s.setFontSize(10.5),s.setTextColor(...x),s.text("SF",W,G+3.3,{align:"center"}),s.setFont("times","bold"),s.setFontSize(17),s.setTextColor(...x),s.text("SMART FASHION STORES",n+22,r+12.5),s.setFont("helvetica","normal"),s.setFontSize(7.8),s.setTextColor(...p),s.text("SMART LOOKS FOR SHARP WOMEN  |  INDIAN ETHNIC WEAR",n+22,r+18.2),s.setFont("helvetica","bold"),s.setFontSize(9.5),s.setTextColor(...x),s.text("ORDER CONFIRMATION",m-n-5,r+12.5,{align:"right"});const U=pe(a);s.setFont("helvetica","bold"),s.setFontSize(7.8),s.setTextColor(...R),s.text(U,m-n-5,r+18.2,{align:"right"}),r+=d+7},F=()=>{s.setFillColor(...x),s.rect(n,r,f,8.5,"F"),s.setFont("helvetica","bold"),s.setFontSize(8),s.setTextColor(...C),s.text("#",n+3,r+5.7),s.text("ITEM & SILHOUETTE",n+12,r+5.7),s.text("QTY",n+114,r+5.7,{align:"right"}),s.text("UNIT PRICE",n+144,r+5.7,{align:"right"}),s.text("AMOUNT",m-n-3,r+5.7,{align:"right"}),r+=10.5},g=(o,d=!1)=>{r+o<=P||(s.addPage(),r=n,I(!0),d&&F())};I(!1);const z=new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(a.createdAt||Date.now()));s.setFillColor(...C),s.setDrawColor(...u),s.setLineWidth(.3);const v=!!a.transactionId,E=v?24:18;s.roundedRect(n,r,f,E,1.2,1.2,"FD");const O=f/4,t=(o,d,W,G)=>{const U=n+4+o*O,K=r+5.2+d;s.setFont("helvetica","bold"),s.setFontSize(6.8),s.setTextColor(...p),s.text(W,U,K),s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...h);const J=s.splitTextToSize(L(G),O-6);s.text(J[0]||"",U,K+4.5)};t(0,0,"ORDER NUMBER",`#${a.orderId}`),t(1,0,"ORDER DATE",z),t(2,0,"ORDER STATUS",a.status||"Confirmed"),t(3,0,"CURRENCY","INR (Indian Rupee)"),v&&a.transactionId&&(s.setFont("helvetica","bold"),s.setFontSize(6.8),s.setTextColor(...p),s.text("TRANSACTION REF:",n+4,r+18.8),s.setFont("helvetica","normal"),s.setFontSize(8),s.setTextColor(...h),s.text(L(a.transactionId),n+35,r+18.8)),r+=E+6;const N=(f-6)/2,q=[a.customer.fullName,`${a.shippingAddress.line1}${a.shippingAddress.line2?`, ${a.shippingAddress.line2}`:""}`,`${a.shippingAddress.city}, ${a.shippingAddress.state} - ${a.shippingAddress.pincode}`,a.shippingAddress.country||"India",a.customer.email?`Email: ${a.customer.email}`:"",a.customer.phone?`Mobile: ${a.customer.countryCode?`${a.customer.countryCode} `:""}${a.customer.phone}`:""].filter(Boolean),y=[];q.forEach(o=>{const d=s.splitTextToSize(L(o),N-8);y.push(...d)});const V=[`Method: ${Z(a.paymentMethod)}`,`Payment Status: ${ae(a)}`,`Dispatch: ${a.shippingMethodLabel||(a.deliveryOption==="express"?"Express Priority":"Standard Dispatch")}`,a.billingAddress?`Billing: ${a.billingAddress.line1}, ${a.billingAddress.city} - ${a.billingAddress.pincode}`:"Billing: Same as shipping address",a.notes?`Instructions: ${a.notes}`:""].filter(Boolean),_=[];V.forEach(o=>{const d=s.splitTextToSize(L(o),N-8);_.push(...d)});const B=Math.max(y.length,_.length),H=Math.max(26,12+B*4.2+3);s.setFillColor(...C),s.setDrawColor(...u),s.roundedRect(n,r,N,H,1.2,1.2,"FD"),s.roundedRect(n+N+6,r,N,H,1.2,1.2,"FD"),s.setFont("helvetica","bold"),s.setFontSize(7.5),s.setTextColor(...x),s.text("CUSTOMER & SHIPPING ADDRESS",n+4,r+6),s.text("PAYMENT & FULFILLMENT",n+N+10,r+6),s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...h),y.forEach((o,d)=>{s.text(o,n+4,r+11.2+d*4.2)}),_.forEach((o,d)=>{s.text(o,n+N+10,r+11.2+d*4.2)}),r+=H+7,g(22,!1),F(),a.items.forEach((o,d)=>{var re;const W=s.splitTextToSize(L(o.name),94),G=[o.sku?`SKU: ${o.sku}`:null,(re=o.selectedColor)!=null&&re.name?`Colour: ${o.selectedColor.name}`:null,o.selectedSize?`Size: ${o.selectedSize}`:null].filter(Boolean).join(" | "),U=G?s.splitTextToSize(L(G),94):[],K=5+W.length*4.2+U.length*3.6+3;if(g(K+2,!0),d%2===1&&(s.setFillColor(...j),s.rect(n,r-3.2,f,K,"F")),s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...p),s.text(String(d+1).padStart(2,"0"),n+3,r+1),s.setFont("helvetica","bold"),s.setFontSize(8.8),s.setTextColor(...h),W.forEach((se,te)=>{s.text(se,n+12,r+1+te*4.2)}),U.length>0){s.setFont("helvetica","normal"),s.setFontSize(7.6),s.setTextColor(...p);const se=r+1+W.length*4.2;U.forEach((te,me)=>{s.text(te,n+12,se+me*3.6)})}const J=w(o.price),xe=J*Math.max(1,o.quantity);s.setFont("helvetica","normal"),s.setFontSize(8.5),s.setTextColor(...h),s.text(String(o.quantity),n+114,r+1,{align:"right"}),s.text(Y(J),n+144,r+1,{align:"right"}),s.setFont("helvetica","bold"),s.text(Y(xe),m-n-3,r+1,{align:"right"}),r+=K,s.setDrawColor(...u),s.setLineWidth(.2),s.line(n,r-2,m-n,r-2)}),r+=5;const k=[{label:"Subtotal",value:Y(w(a.subtotal))}];a.discount>0&&k.push({label:"Catalogue Savings",value:`-${Y(w(a.discount))}`,tone:"sage"}),a.couponDiscount>0&&k.push({label:`Coupon Discount${a.couponCode?` (${L(a.couponCode)})`:""}`,value:`-${Y(w(a.couponDiscount))}`,tone:"sage"}),k.push({label:"Delivery Charges",value:a.shipping>0?Y(w(a.shipping)):"Complimentary"}),k.push({label:"Applicable Taxes",value:a.tax&&a.tax>0?Y(w(a.tax)):"Inclusive of all taxes",tone:a.tax&&a.tax>0?void 0:"muted"}),k.push({label:"Final Order Total",value:Y(w(a.total)),tone:"total"});const A=88,c=m-n-A,M=k.length*6.8+10;g(M+16,!1),s.setFillColor(...j),s.setDrawColor(...u),s.setLineWidth(.35),s.roundedRect(c,r,A,M,1.5,1.5,"FD");let l=r+7;k.forEach(o=>{o.tone==="total"?(s.setDrawColor(...x),s.setLineWidth(.35),s.line(c+4,l-4,c+A-4,l-4),s.setFont("helvetica","bold"),s.setFontSize(9.8),s.setTextColor(...x)):o.tone==="sage"?(s.setFont("helvetica","normal"),s.setFontSize(8.4),s.setTextColor(...R)):o.tone==="muted"?(s.setFont("helvetica","normal"),s.setFontSize(8.2),s.setTextColor(...p)):(s.setFont("helvetica","normal"),s.setFontSize(8.4),s.setTextColor(...h)),s.text(o.label,c+5,l),s.text(o.value,c+A-5,l,{align:"right"}),l+=6.8}),s.setFont("times","italic"),s.setFontSize(10.5),s.setTextColor(...x),s.text("Thank you for choosing Smart Fashion Stores.",n,r+8),s.setFont("helvetica","normal"),s.setFontSize(8),s.setTextColor(...p);const i=s.splitTextToSize("We can't wait for you to experience your new ensemble. Keep this document for your records.",f-A-10);s.text(i,n,r+14);const $=s.getNumberOfPages();for(let o=1;o<=$;o++)s.setPage(o),s.setDrawColor(...u),s.setLineWidth(.25),s.line(n,S-17,m-n,S-17),s.setFont("helvetica","normal"),s.setFontSize(7.5),s.setTextColor(...p),s.text(`Smart Fashion Stores  |  Order Confirmation #${L(a.orderId)}`,n,S-11.5),s.text(`Page ${o} of ${$}`,m-n,S-11.5,{align:"right"});return{doc:s,filename:Ne(a.orderId)}}async function Te(a){const{doc:b,filename:s}=await ke(a);return b.save(s),s}function De({items:a,storeName:b="SMART FASHION STORES",receiptHeading:s="ORDER CONFIRMATION",orderNumber:m,orderDate:S,orderStatus:n="Confirmed",customerName:f,customerContact:P,shippingAddress:x,currency:j="INR",locale:h="en-IN",shipping:p=0,tax:u=0,discount:R=0,couponDiscount:C=0,couponCode:r,authoritativeTotalMinor:I,paymentLabel:F,paymentStatusLabel:g,transactionId:z,stampLabel:v="ORDER CONFIRMED",successMessage:E="Your order has been successfully placed.",supportingMessage:O="Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble.",compact:t=!1,className:N="",style:q}){const y=JSON.stringify([m,a,j,p,u,R,C,I,v,t]);return e.jsx(Re,{items:a,storeName:b,receiptHeading:s,orderNumber:m,orderDate:S,orderStatus:n,customerName:f,customerContact:P,shippingAddress:x,currency:j,locale:h,shipping:p,tax:u,discount:R,couponDiscount:C,couponCode:r,authoritativeTotalMinor:I,paymentLabel:F,paymentStatusLabel:g,transactionId:z,stampLabel:v,successMessage:E,supportingMessage:O,compact:t,className:N,style:q},y)}function Re({items:a,storeName:b,receiptHeading:s,orderNumber:m,orderDate:S,orderStatus:n,customerName:f,customerContact:P,shippingAddress:x,currency:j,locale:h,shipping:p,tax:u,discount:R,couponDiscount:C,couponCode:r,authoritativeTotalMinor:I,paymentLabel:F,paymentStatusLabel:g,transactionId:z,stampLabel:v,successMessage:E,supportingMessage:O,compact:t,className:N,style:q}){const y=de("(prefers-reduced-motion: reduce)"),[V,_]=D.useState(0),[B,H]=D.useState(!1),{subtotal:k,total:A}=we(a,p,u,C,I),c=new Intl.NumberFormat(h,{style:"currency",currency:j,minimumFractionDigits:2,maximumFractionDigits:2}),M=10**(c.resolvedOptions().maximumFractionDigits??2),l=i=>c.format(i/M);return e.jsx("div",{style:q,className:N,children:e.jsxs(ee.section,{initial:y?!1:{opacity:0,scale:.96,y:10},animate:{opacity:1,scale:1,y:0},transition:{duration:y?0:.45,ease:[.22,1,.36,1]},className:`sfs-receipt-checkout${t?" sfs-rt-compact":""}`,"aria-label":`${b} order confirmation receipt`,children:[e.jsx("style",{children:Ie}),e.jsxs("div",{className:"sfs-rt-printer","aria-hidden":"true",children:[e.jsxs("div",{className:"sfs-rt-printer-top",children:[e.jsx("span",{className:"sfs-rt-model",children:"ATELIER DISPATCH TERMINAL"}),e.jsxs("span",{className:"sfs-rt-led-group",children:[e.jsx("span",{className:"sfs-rt-led-label",children:"CONFIRMED"}),e.jsx("span",{className:"sfs-rt-light"})]})]}),e.jsx("div",{className:"sfs-rt-slot"})]}),e.jsx("div",{className:"sfs-rt-feed",children:e.jsxs("article",{className:`sfs-rt-paper${B||y?" sfs-rt-instant":""}`,children:[e.jsxs("header",{className:"sfs-rt-heading",children:[e.jsx("p",{className:"sfs-rt-brand",children:b}),e.jsx("h2",{className:"sfs-rt-title",children:s})]}),e.jsxs("div",{className:"sfs-rt-meta",children:[e.jsxs("div",{children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"ORDER NO."}),e.jsxs("span",{className:"sfs-rt-meta-v",children:["#",m]})]}),e.jsxs("div",{children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"STATUS"}),e.jsx("span",{className:"sfs-rt-meta-v",children:n})]}),e.jsxs("div",{className:"sfs-rt-meta-right",children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"DATE"}),e.jsx("span",{className:"sfs-rt-meta-v",children:S||"TODAY"})]})]}),(f||P||x||F||g||z)&&e.jsxs("div",{className:"sfs-rt-customer",children:[f&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"CUSTOMER"}),e.jsx("strong",{children:f})]}),P&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"CONTACT"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:P})]}),x&&e.jsxs("div",{className:"sfs-rt-cust-row sfs-rt-cust-full",children:[e.jsx("span",{children:"SHIP TO"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:x})]}),F&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"METHOD"}),e.jsx("span",{children:F})]}),g&&e.jsxs("div",{className:"sfs-rt-cust-row",children:[e.jsx("span",{children:"PAYMENT"}),e.jsx("strong",{children:g})]}),z&&e.jsxs("div",{className:"sfs-rt-cust-row sfs-rt-cust-full",children:[e.jsx("span",{children:"TXN REF"}),e.jsx("span",{className:"sfs-rt-wrap-right",children:z})]})]}),e.jsxs("div",{className:"sfs-rt-columns","aria-hidden":"true",children:[e.jsx("span",{children:"ITEM / DETAILS"}),e.jsx("span",{children:"AMOUNT"})]}),e.jsx("ul",{className:"sfs-rt-items",children:a.map((i,$)=>e.jsxs("li",{children:[e.jsx("span",{className:"sfs-rt-index",children:String($+1).padStart(2,"0")}),e.jsxs("div",{className:"sfs-rt-product",children:[e.jsx("span",{children:i.name}),e.jsxs("small",{children:[i.sku?`SKU: ${i.sku} · `:"",i.description?`${i.description} · `:"",l(i.price)," × ",i.quantity]})]}),e.jsx("span",{className:"sfs-rt-price",children:l(i.price*i.quantity)})]},`${i.id}-${$}`))}),e.jsxs("dl",{className:"sfs-rt-summary",children:[e.jsxs("div",{children:[e.jsx("dt",{children:"Subtotal"}),e.jsx("dd",{children:l(k)})]}),R>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsx("dt",{children:"Catalogue Savings"}),e.jsxs("dd",{children:["-",l(R)]})]}),C>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsxs("dt",{children:["Coupon ",r?`(${r})`:""]}),e.jsxs("dd",{children:["-",l(C)]})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Delivery Charges"}),e.jsx("dd",{children:p>0?l(p):"Complimentary"})]}),u>0&&e.jsxs("div",{children:[e.jsx("dt",{children:"Applicable Taxes"}),e.jsx("dd",{children:l(u)})]}),e.jsxs("div",{className:"sfs-rt-total",children:[e.jsx("dt",{children:"Final Order Total"}),e.jsx("dd",{children:l(A)})]})]}),e.jsx("div",{className:"sfs-rt-status",role:"status","aria-live":"polite","aria-atomic":"true",children:e.jsxs(ee.div,{initial:y||B?!1:{opacity:0,scale:.9},animate:{opacity:1,scale:1},transition:{delay:B||y?0:1.15,duration:y?0:.35,ease:[.22,1,.36,1]},children:[e.jsx("strong",{className:"sfs-rt-stamp",children:v}),e.jsx("span",{className:"sfs-rt-success-title",children:E}),e.jsx("span",{className:"sfs-rt-success-msg",children:O})]},`stamp-${V}`)})]},V)}),e.jsxs("button",{type:"button",className:"sfs-rt-reprint",onClick:i=>{H(i.detail===0),_($=>$+1)},children:[e.jsx(he,{className:"w-3 h-3","aria-hidden":"true"}),e.jsx("span",{children:"Replay print"})]})]})})}const Ie=`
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
`;function Oe(){var A;const a=ue(),[b]=ge(),s=de("(prefers-reduced-motion: reduce)"),{lastOrder:m,setLastOrder:S,clearCart:n,clearBuyNowItem:f}=ye(),P=(A=a.state)==null?void 0:A.order,x=b.get("gateway"),j=b.get("order_id"),h=b.get("order_key"),p=x==="phonepe"&&!!j&&!!h,[u,R]=D.useState(null),[C,r]=D.useState(p),[I,F]=D.useState(null),[g,z]=D.useState(!1),[v,E]=D.useState(null),O=D.useRef(!1);D.useEffect(()=>{if(!p||!j||!h)return;let c=!1;return(async()=>{r(!0),F(null);try{const l=await Se.getStatus({order_id:Number(j),order_key:h});if(c)return;if(l.is_paid&&l.order){const i=l.order,$={orderId:i.order_number||String(i.order_id),orderKey:h,createdAt:i.created_at||new Date().toISOString(),items:i.items.map(T=>({id:`${i.order_id}-${T.productId}`,productId:T.productId,slug:T.slug||T.productId,name:T.name,image:T.image||"/images/salwar-suit-emerald.jpg",price:T.price,selectedColor:{name:"Selected Shade",hex:"#233F12"},selectedSize:"Free Size",quantity:T.quantity,fabric:"Curated Ethnic Wear"})),subtotal:i.subtotal,discount:i.discount,couponDiscount:0,shipping:i.shipping,tax:i.tax,total:i.total,paymentMethod:"sfs_phonepe",paymentStatus:"paid",transactionId:i.transaction_id||void 0,deliveryOption:i.shipping_method.toLowerCase().includes("express")?"express":"standard",shippingMethodLabel:i.shipping_method||void 0,customer:{fullName:i.customer.fullName,email:i.customer.email,phone:i.customer.phone},shippingAddress:{line1:i.shipping_address.line1,line2:i.shipping_address.line2,city:i.shipping_address.city,state:i.shipping_address.state,pincode:i.shipping_address.pincode,country:"India"},mode:"cart",status:"Confirmed"};R($),S($),await n(),f()}else F(`Payment for Order #${l.order_id} could not be confirmed yet (status: ${l.status}). No fake confirmation was generated.`)}catch(l){c||F(l instanceof Error?l.message:"Unable to verify PhonePe transaction status.")}finally{c||r(!1)}})(),()=>{c=!0}},[p,j,h,S,n,f]);const t=u??P??m,N=D.useMemo(()=>t?t.items.map(c=>{var M;return{id:c.id,name:c.name,sku:c.sku,description:[(M=c.selectedColor)==null?void 0:M.name,c.selectedSize?`Size ${c.selectedSize}`:void 0].filter(Boolean).join(" · "),quantity:Math.max(1,c.quantity),price:w(c.price)}}):[],[t]),q=D.useMemo(()=>{if(t!=null&&t.createdAt)try{return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(t.createdAt))}catch{return}},[t==null?void 0:t.createdAt]),y=async()=>{if(!(!t||O.current||g)){O.current=!0,z(!0),E(null);try{const c=await Te(t);E({type:"success",message:`Receipt downloaded as ${c}`})}catch(c){E({type:"error",message:c instanceof Error?c.message:"Unable to generate PDF receipt. Please try again."})}finally{O.current=!1,z(!1)}}};if(C)return e.jsx("section",{className:"py-20 bg-ivory min-h-[75vh] flex items-center",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-md bg-white border border-border rounded-[6px] p-8 space-y-4",children:[e.jsx(ne,{className:"w-8 h-8 mx-auto animate-spin text-brand-green","aria-hidden":"true"}),e.jsx("h1",{className:"font-serif text-2xl font-medium text-ink",children:"Verifying Your Payment"}),e.jsx("p",{className:"font-sans text-xs sm:text-sm text-ink-secondary",children:"Confirming payment settlement with the gateway before printing your receipt…"})]})})});if(I)return e.jsx("section",{className:"py-16 bg-ivory min-h-[75vh]",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[6px] p-8 sm:p-10 space-y-5",children:[e.jsx(ie,{className:"w-10 h-10 mx-auto text-red-700","aria-hidden":"true"}),e.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"Payment Confirmation Pending"}),e.jsx("p",{className:"font-sans text-sm text-ink-secondary leading-relaxed",children:I}),e.jsxs("div",{className:"flex flex-wrap justify-center gap-3 pt-2",children:[e.jsx(Q,{asChild:!0,variant:"primary",children:e.jsx(X,{to:"/checkout",children:"Return to Checkout"})}),e.jsx(Q,{asChild:!0,variant:"outline",children:e.jsx(X,{to:"/orders",children:"Check My Orders"})})]})]})})});if(!t||t.items.length===0)return e.jsx("section",{className:"py-20 bg-ivory min-h-[70vh]",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10",children:[e.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"No recent order found"}),e.jsx("p",{className:"mt-2 font-sans text-sm text-ink-secondary",children:"Explore our curated collection and place an order through checkout."}),e.jsx(Q,{asChild:!0,variant:"primary",size:"lg",className:"mt-6",children:e.jsx(X,{to:"/shop",children:"Continue Shopping"})})]})})});const V=[t.customer.email,t.customer.phone?`${t.customer.countryCode?`${t.customer.countryCode} `:""}${t.customer.phone}`:""].filter(Boolean).join(" · "),_=`${t.shippingAddress.line1}${t.shippingAddress.line2?`, ${t.shippingAddress.line2}`:""}, ${t.shippingAddress.city}, ${t.shippingAddress.state} — ${t.shippingAddress.pincode}`,B=t.items.reduce((c,M)=>c+M.quantity,0),H=pe(t),k=t.shippingMethodLabel||(t.deliveryOption==="express"?"Express Priority":"Standard Dispatch");return e.jsx("section",{"aria-label":"Order Confirmation",className:"bg-ivory py-5 sm:py-6 lg:py-2.5 pb-24 lg:pb-3 lg:min-h-[calc(100dvh-112px)] lg:flex lg:items-center overflow-x-clip",children:e.jsx("div",{className:"mx-auto max-w-container px-4 sm:px-6 lg:px-8 w-full",children:e.jsxs("div",{className:"mx-auto max-w-[1140px] grid grid-cols-1 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-5 lg:gap-7 xl:gap-10 items-start lg:items-center",children:[e.jsxs("div",{className:"flex flex-col items-center",children:[e.jsxs(ee.div,{initial:s?!1:{opacity:0,y:8},animate:{opacity:1,y:0},transition:{duration:s?0:.35,ease:[.22,1,.36,1]},className:"w-full max-w-[536px] mb-2 flex items-start gap-2.5",children:[e.jsx("div",{className:"h-8 w-8 mt-0.5 rounded-full bg-white border border-brand-green/30 flex items-center justify-center text-brand-green shrink-0 shadow-sm",children:e.jsx(be,{className:"w-4 h-4","aria-hidden":"true"})}),e.jsxs("div",{className:"min-w-0",children:[e.jsxs("p",{className:"typo-label text-[10px] tracking-[0.18em] text-brand-secondary leading-none",children:["ORDER CONFIRMED · #",t.orderId]}),e.jsxs("h1",{className:"mt-0.5 font-serif text-[22px] sm:text-[26px] xl:text-[28px] font-medium leading-[1.1] text-ink truncate",children:["Thank You, ",t.customer.fullName]}),e.jsx("p",{className:"mt-0.5 font-sans text-[11.5px] text-ink-secondary leading-snug",children:"Your order is recorded and your official atelier confirmation receipt is printing below."})]})]}),e.jsx(De,{compact:!0,className:"w-full",items:N,storeName:"SMART FASHION STORES",receiptHeading:"ORDER CONFIRMATION",orderNumber:t.orderId,orderDate:q,orderStatus:t.status,customerName:t.customer.fullName,customerContact:V,shippingAddress:_,currency:"INR",locale:"en-IN",shipping:w(t.shipping),tax:w(t.tax??0),discount:w(t.discount),couponDiscount:w(t.couponDiscount),couponCode:t.couponCode,authoritativeTotalMinor:w(t.total),paymentLabel:Z(t.paymentMethod),paymentStatusLabel:ae(t),transactionId:t.transactionId,stampLabel:H,successMessage:"Your order has been successfully placed.",supportingMessage:"Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."})]}),e.jsxs(ee.div,{initial:s?!1:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{delay:s?0:.25,duration:s?0:.35,ease:[.22,1,.36,1]},className:"space-y-3",children:[e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-4 sm:p-5 shadow-[0_6px_24px_rgba(35,63,18,0.05)] space-y-3.5",children:[e.jsxs("div",{className:"flex items-start justify-between gap-3 border-b border-border/80 pb-3",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"inline-flex items-center px-2 py-0.5 rounded-[2px] border border-brand-green/35 bg-ivory font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-green",children:H}),e.jsxs("span",{className:"font-sans text-xs font-semibold text-ink",children:["#",t.orderId]})]}),e.jsxs("p",{className:"mt-1 font-sans text-xs text-ink-secondary truncate",children:[B," ",B===1?"piece":"pieces"," ·"," ",Z(t.paymentMethod)]})]}),e.jsxs("div",{className:"text-right shrink-0",children:[e.jsx("p",{className:"font-sans text-[10px] uppercase tracking-[0.12em] text-ink-secondary",children:"Final Total"}),e.jsx("p",{className:"font-serif text-xl sm:text-2xl font-semibold text-brand-green tabular-nums leading-tight",children:oe(t.total)})]})]}),e.jsx(Q,{type:"button",variant:"primary",size:"lg",disabled:g,"aria-busy":g,onClick:()=>void y(),className:"w-full h-11",children:g?e.jsxs(e.Fragment,{children:[e.jsx(ne,{className:"w-4 h-4 animate-spin","aria-hidden":"true"}),e.jsx("span",{children:"Generating PDF…"})]}):e.jsxs(e.Fragment,{children:[e.jsx(Ce,{className:"w-4 h-4","aria-hidden":"true"}),e.jsx("span",{children:"Download Receipt PDF"})]})}),e.jsxs("div",{className:"grid grid-cols-2 gap-2.5",children:[e.jsx(Q,{asChild:!0,variant:"outline",className:"h-10 px-3 text-xs sm:text-sm",children:e.jsxs(X,{to:`/orders/${t.orderId}`,children:[e.jsx("span",{className:"truncate",children:"View Order Details"}),e.jsx(je,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"})]})}),e.jsx(Q,{asChild:!0,variant:"outline",className:"h-10 px-3 text-xs sm:text-sm",children:e.jsx(X,{to:"/shop",className:"truncate",children:"Continue Shopping"})})]}),e.jsxs(X,{to:`/track-order?orderId=${t.orderId}`,className:"w-full h-9 rounded-[4px] border border-border/80 bg-ivory/60 hover:bg-ivory hover:border-brand-green/50 flex items-center justify-center gap-2 font-sans text-xs font-medium text-brand-green transition-colors",children:[e.jsx(ce,{className:"w-3.5 h-3.5","aria-hidden":"true"}),e.jsx("span",{children:"Track My Order"})]}),v&&e.jsxs("div",{role:v.type==="error"?"alert":"status",className:v.type==="error"?"rounded-[4px] border border-red-200 bg-red-50 px-3 py-2 font-sans text-xs text-red-800 flex items-center gap-2":"rounded-[4px] border border-brand-green/25 bg-ivory px-3 py-2 font-sans text-xs text-brand-green flex items-center gap-2",children:[v.type==="success"?e.jsx(ve,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}):e.jsx(ie,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{className:"truncate",children:v.message})]})]}),e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-1",children:[e.jsxs("p",{className:"font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[e.jsx(ce,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{children:"Delivery Destination"})]}),e.jsx("p",{className:"font-sans text-sm font-medium text-ink",children:t.customer.fullName}),e.jsx("p",{className:"font-sans text-xs text-ink-secondary leading-snug",children:_}),t.customer.phone&&e.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:["Mobile:"," ",t.customer.countryCode?`${t.customer.countryCode} `:"",t.customer.phone]})]}),e.jsxs("div",{className:"bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-2",children:[e.jsxs("p",{className:"font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5",children:[e.jsx(Fe,{className:"w-3.5 h-3.5 shrink-0","aria-hidden":"true"}),e.jsx("span",{children:"Dispatch & Payment Summary"})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-sans text-xs",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] uppercase tracking-[0.1em] text-ink-secondary",children:"Delivery Method"}),e.jsx("p",{className:"font-medium text-ink mt-0.5",children:k}),e.jsxs("p",{className:"text-ink-secondary",children:[t.shipping===0?"Complimentary":oe(t.shipping),t.estimatedDeliveryLabel?` · ${t.estimatedDeliveryLabel}`:""]})]}),e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] uppercase tracking-[0.1em] text-ink-secondary",children:"Payment Details"}),e.jsx("p",{className:"font-medium text-ink mt-0.5",children:Z(t.paymentMethod)}),e.jsx("p",{className:"text-ink-secondary",children:ae(t)})]})]}),t.notes&&e.jsxs("p",{className:"font-sans text-xs text-ink-secondary pt-1 border-t border-border/60",children:["Note: “",t.notes,"”"]})]})]})]})})})}export{Oe as default};
