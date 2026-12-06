import{c as B,j as e,u as L,r as j,m as A,V as G,a4 as V,x as Q,B as k,L as S,a5 as J,f as K,U as W,o as Z}from"./index-QH0X0r7Q.js";import{I as X}from"./info-B-tv-i7V.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=B("PackageCheck",[["path",{d:"m16 16 2 2 4-4",key:"gfu2re"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14",key:"e7tb2h"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}],["polyline",{points:"3.29 7 12 12 20.71 7",key:"ousv84"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12",key:"a4e8g8"}]]);function ee(a,c=0,d=0,l=0){const s=t=>Number.isSafeInteger(t)&&t>=0;if(!a.length||!s(c)||!s(d)||!s(l)||a.some(t=>!s(t.price)||!Number.isSafeInteger(t.quantity)||t.quantity<1))throw new Error("Provide at least one item, positive integer quantities, and non-negative integer amounts.");const r=a.reduce((t,p)=>t+p.quantity*p.price,0),o=Math.max(0,r-l+c+d);if(!Number.isSafeInteger(o))throw new Error("Receipt total exceeds the supported range.");return{subtotal:r,total:o}}function se({items:a,storeName:c="SMART FASHION STORES",receiptHeading:d="ORDER CONFIRMATION",orderNumber:l="000128",orderDate:s,customerName:r,customerContact:o,currency:t="INR",locale:p="en-IN",shipping:i=0,tax:h=0,discount:u=0,couponDiscount:g=0,couponCode:v,paymentLabel:b,stampLabel:O="ORDER CONFIRMED",mode:N="interactive",onPay:y,successMessage:C="Your order has been successfully recorded.",className:I="",style:R}){const x=JSON.stringify([a,t,i,h,u,g,l,N]);return e.jsx(te,{items:a,storeName:c,receiptHeading:d,orderNumber:l,orderDate:s,customerName:r,customerContact:o,currency:t,locale:p,shipping:i,tax:h,discount:u,couponDiscount:g,couponCode:v,paymentLabel:b,stampLabel:O,mode:N,onPay:y,successMessage:C,className:I,style:R},x)}function te({items:a,storeName:c,receiptHeading:d,orderNumber:l,orderDate:s,customerName:r,customerContact:o,currency:t,locale:p,shipping:i,tax:h,discount:u,couponDiscount:g,couponCode:v,paymentLabel:b,stampLabel:O,mode:N,onPay:y,successMessage:C,className:I,style:R}){const x=L("(prefers-reduced-motion: reduce)"),[m,M]=j.useState(N==="confirmation"?"paid":"idle"),[E,q]=j.useState(0),[P,Y]=j.useState(!1),z=j.useRef(!1),{subtotal:F,total:T}=ee(a,i,h,g),$=new Intl.NumberFormat(p,{style:"currency",currency:t,minimumFractionDigits:2,maximumFractionDigits:2}),U=10**($.resolvedOptions().maximumFractionDigits??2),f=n=>$.format(n/U);async function H(){if(!(z.current||!y)){z.current=!0,M("paying");try{await y({orderNumber:l,items:a.map(n=>({...n})),subtotal:F,shipping:i,tax:h,discount:u,couponDiscount:g,total:T,currency:t}),M("paid")}catch{z.current=!1,M("error")}}}return e.jsx("div",{style:R,className:I,children:e.jsxs(A.section,{initial:x?!1:{opacity:0,scale:.96,y:10},animate:{opacity:1,scale:1,y:0},transition:{duration:x?0:.45,ease:[.22,1,.36,1]},className:"sfs-receipt-checkout","aria-label":`${c} order confirmation receipt`,children:[e.jsx("style",{children:re}),e.jsxs("div",{className:"sfs-rt-printer","aria-hidden":"true",children:[e.jsxs("div",{className:"sfs-rt-printer-top",children:[e.jsx("span",{className:"sfs-rt-model",children:"ATELIER DISPATCH TERMINAL"}),e.jsxs("span",{className:"sfs-rt-led-group",children:[e.jsx("span",{className:"sfs-rt-led-label",children:"READY"}),e.jsx("span",{className:"sfs-rt-light"})]})]}),e.jsx("div",{className:"sfs-rt-slot"})]}),e.jsx("div",{className:"sfs-rt-feed",children:e.jsxs("article",{className:`sfs-rt-paper${P||x?" sfs-rt-instant":""}`,children:[e.jsxs("header",{className:"sfs-rt-heading",children:[e.jsx("p",{className:"sfs-rt-brand",children:c}),e.jsx("h2",{className:"sfs-rt-title",children:d})]}),e.jsxs("div",{className:"sfs-rt-meta",children:[e.jsxs("div",{children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"ORDER NO."}),e.jsx("span",{className:"sfs-rt-meta-v",children:l})]}),e.jsxs("div",{className:"text-right",children:[e.jsx("span",{className:"sfs-rt-meta-k",children:"DATE"}),e.jsx("span",{className:"sfs-rt-meta-v",children:s||"TODAY"})]})]}),(r||o||b)&&e.jsxs("div",{className:"sfs-rt-customer",children:[r&&e.jsxs("div",{children:[e.jsx("span",{children:"CUSTOMER"}),e.jsx("strong",{children:r})]}),o&&e.jsxs("div",{children:[e.jsx("span",{children:"CONTACT"}),e.jsx("span",{children:o})]}),b&&e.jsxs("div",{children:[e.jsx("span",{children:"PAYMENT"}),e.jsx("span",{children:b})]})]}),e.jsxs("div",{className:"sfs-rt-columns","aria-hidden":"true",children:[e.jsx("span",{children:"ITEM / SILHOUETTE"}),e.jsx("span",{children:"AMOUNT"})]}),e.jsx("ul",{className:"sfs-rt-items",children:a.map((n,w)=>e.jsxs("li",{children:[e.jsx("span",{className:"sfs-rt-index",children:String(w+1).padStart(2,"0")}),e.jsxs("div",{className:"sfs-rt-product",children:[e.jsx("span",{children:n.name}),e.jsxs("small",{children:[n.description?`${n.description} · `:"","QTY ",n.quantity]})]}),e.jsx("span",{className:"sfs-rt-price",children:f(n.price*n.quantity)})]},`${n.id}-${w}`))}),e.jsxs("dl",{className:"sfs-rt-summary",children:[e.jsxs("div",{children:[e.jsx("dt",{children:"Subtotal"}),e.jsx("dd",{children:f(F)})]}),u>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsx("dt",{children:"Catalogue Savings"}),e.jsxs("dd",{children:["-",f(u)]})]}),g>0&&e.jsxs("div",{className:"sfs-rt-savings",children:[e.jsxs("dt",{children:["Promo ",v?`(${v})`:""]}),e.jsxs("dd",{children:["-",f(g)]})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Delivery"}),e.jsx("dd",{children:i>0?f(i):"Complimentary"})]}),h>0&&e.jsxs("div",{children:[e.jsx("dt",{children:"Taxes (GST)"}),e.jsx("dd",{children:f(h)})]}),e.jsxs("div",{className:"sfs-rt-total",children:[e.jsx("dt",{children:"Total Payable"}),e.jsx("dd",{children:f(T)})]})]}),m!=="paid"&&y&&e.jsx("button",{type:"button",className:"sfs-rt-pay",onClick:H,disabled:m==="paying","aria-busy":m==="paying",children:m==="paying"?"Processing…":`${m==="error"?"Try again":"Confirm Order"} · ${f(T)}`}),e.jsxs("div",{className:"sfs-rt-status",role:"status","aria-live":"polite","aria-atomic":"true",children:[m==="paid"&&e.jsxs(A.div,{initial:x?!1:{opacity:0,scale:.88},animate:{opacity:1,scale:1},transition:{delay:P||x?0:1.15,duration:x?0:.35,ease:[.22,1,.36,1]},children:[e.jsx("strong",{className:"sfs-rt-stamp",children:O}),e.jsx("span",{className:"sfs-rt-success-msg",children:C})]},`stamp-${E}`),m==="error"&&"Payment did not complete. Please try again."]})]},E)}),e.jsxs("button",{type:"button",className:"sfs-rt-reprint",disabled:m==="paying",onClick:n=>{Y(n.detail===0),q(w=>w+1)},children:[e.jsx(G,{className:"w-3 h-3","aria-hidden":"true"}),e.jsx("span",{children:"Replay print"})]})]})})}const re=`
.sfs-receipt-checkout {
  --sfs-green: #263F12;
  --sfs-sage: #5D852D;
  --sfs-ink: #26351F;
  --sfs-muted: #6B7165;
  width: min(100%, 460px);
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
    0 3px 6px rgba(38, 53, 31, 0.08),
    0 14px 28px rgba(38, 53, 31, 0.14),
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
  width: 84%;
  overflow: hidden;
  padding-bottom: 18px;
  filter: drop-shadow(0 14px 16px rgba(38, 53, 31, 0.16));
  pointer-events: none;
}
.sfs-rt-paper {
  pointer-events: auto;
  background-color: #fbfaf2;
  background-image:
    linear-gradient(180deg, rgba(180, 176, 165, 0.42) 0, rgba(236, 234, 224, 0.7) 10px, #fdfcf6 34px, #faf8ee 72%, #f1efe3 100%),
    repeating-linear-gradient(0deg, rgba(38, 53, 31, 0.014) 0px, rgba(38, 53, 31, 0.014) 1px, transparent 1px, transparent 4px);
  padding: 22px 20px 24px;
  border-inline: 1px solid rgba(217, 212, 195, 0.7);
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
  display: flex;
  justify-content: space-between;
  gap: 8px;
  border-block: 1.5px dashed #b9b4a3;
  padding: 7px 0;
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.sfs-rt-meta-k {
  display: block;
  font-size: 9px;
  color: var(--sfs-muted);
}
.sfs-rt-meta-v {
  display: block;
  font-weight: 700;
  color: var(--sfs-ink);
  margin-top: 1px;
}
.sfs-rt-customer {
  padding: 7px 0;
  border-bottom: 1px dashed #d5d0c0;
  font-size: 10.5px;
  display: grid;
  gap: 3px;
}
.sfs-rt-customer > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.sfs-rt-customer > div > span:first-child {
  color: var(--sfs-muted);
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
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.03em;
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
  font-size: 15px;
  border-top: 1px solid #c9c4b4;
  margin-top: 9px;
  padding-top: 10px;
  color: var(--sfs-ink);
}
.sfs-rt-pay {
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  display: block;
  width: 100%;
  border: 0;
  border-radius: 4px;
  padding: 13px 16px;
  margin-top: 10px;
  color: #fff;
  background: var(--sfs-green);
  cursor: pointer;
  transition: transform 140ms ease, background 160ms ease;
}
.sfs-rt-pay:hover:not(:disabled) {
  background: #1e320e;
}
.sfs-rt-pay:disabled {
  opacity: 0.65;
  cursor: default;
}
.sfs-rt-status {
  font-size: 10.5px;
  line-height: 1.45;
  text-align: center;
  margin: 12px 0 4px;
}
.sfs-rt-stamp {
  display: inline-block;
  margin: 0 auto 6px;
  padding: 4px 12px;
  border: 2px solid var(--sfs-green);
  border-radius: 3px;
  color: var(--sfs-green);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2em;
}
.sfs-rt-success-msg {
  display: block;
  color: var(--sfs-muted);
  font-size: 10px;
  margin-top: 2px;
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
.sfs-rt-reprint:hover:not(:disabled) {
  color: var(--sfs-green);
}
@media (prefers-reduced-motion: reduce) {
  .sfs-rt-paper {
    animation: none;
  }
}
@media (max-width: 420px) {
  .sfs-rt-feed {
    width: 88%;
  }
  .sfs-rt-paper {
    padding: 18px 16px 20px;
  }
}
`;function D(a){return Math.max(0,Math.round(a*100))}function ne(){var o;const a=V(),c=Q(t=>t.lastOrder),d=L("(prefers-reduced-motion: reduce)"),s=((o=a.state)==null?void 0:o.order)??c,r=j.useMemo(()=>{if(!s)return null;const t=s.items.map(i=>({id:i.id,name:i.name,description:`${i.selectedColor.name.toUpperCase()} · SIZE ${i.selectedSize}`,quantity:i.quantity,price:D(i.price)})),p=new Date(s.createdAt).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});return{items:t,formattedDate:p,shippingPaise:D(s.shipping),discountPaise:D(s.discount||0),couponDiscountPaise:D(s.couponDiscount||0)}},[s]);return!s||!r?e.jsx("section",{className:"py-20 bg-ivory min-h-[70vh]",children:e.jsx("div",{className:"mx-auto max-w-container px-4 text-center",children:e.jsxs("div",{className:"mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10",children:[e.jsx("h1",{className:"font-serif text-3xl font-medium text-ink",children:"No recent order found"}),e.jsx("p",{className:"mt-2 font-sans text-sm text-ink-secondary",children:"Explore our curated Indian ethnic wear silhouettes and complete checkout to view your confirmation receipt."}),e.jsx(k,{asChild:!0,variant:"primary",size:"lg",className:"mt-6",children:e.jsx(S,{to:"/shop",children:"Continue Shopping"})})]})})}):e.jsx("section",{className:"py-8 sm:py-14 bg-ivory min-h-[80vh] pb-24 lg:pb-16 overflow-x-clip",children:e.jsx("div",{className:"mx-auto max-w-container px-4 sm:px-6 lg:px-8",children:e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start",children:[e.jsx("div",{className:"lg:col-span-5 xl:col-span-5 flex flex-col items-center",children:e.jsx(se,{mode:"confirmation",storeName:"SMART FASHION STORES",receiptHeading:"ORDER CONFIRMATION",orderNumber:s.orderId,orderDate:r.formattedDate,customerName:s.customer.fullName,customerContact:s.customer.email,currency:"INR",locale:"en-IN",items:r.items,discount:r.discountPaise,couponDiscount:r.couponDiscountPaise,couponCode:s.couponCode,shipping:r.shippingPaise,tax:0,paymentLabel:s.paymentMethod==="cod"?"Cash on Delivery (Demo)":"Online / UPI (Demo)",stampLabel:"ORDER CONFIRMED",successMessage:"Recorded in local demo order history."})}),e.jsxs(A.div,{initial:d?!1:{opacity:0,y:14},animate:{opacity:1,y:0},transition:{duration:d?0:.45,delay:d?0:.2,ease:[.22,1,.36,1]},className:"lg:col-span-7 xl:col-span-7 bg-white border border-border rounded-[4px] p-6 sm:p-9 space-y-6",children:[e.jsxs("div",{className:"border-b border-border pb-6",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-ivory border border-brand-green/25 text-brand-green font-sans text-[11px] font-medium uppercase tracking-[0.14em]",children:[e.jsx(J,{className:"w-3.5 h-3.5","aria-hidden":"true"}),e.jsxs("span",{children:["Order Status: ",s.status]})]}),e.jsx("h1",{className:"mt-3 font-serif text-[30px] sm:text-[38px] font-medium leading-[1.12] text-ink",children:"Your order has been successfully placed."}),e.jsx("p",{className:"mt-2.5 font-sans text-sm sm:text-[15px] leading-relaxed text-ink-secondary",children:"Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."})]}),s.isDemo&&e.jsxs("div",{className:"rounded-[4px] border border-brand-green/25 bg-ivory/70 px-4 py-3 flex items-start gap-2.5",children:[e.jsx(X,{className:"w-4 h-4 text-brand-green shrink-0 mt-0.5","aria-hidden":"true"}),e.jsxs("p",{className:"font-sans text-xs text-ink-secondary leading-relaxed",children:[e.jsx("strong",{className:"text-ink",children:"Client Demonstration Order:"})," Saved locally in your browser for order preview and tracking. No real payment or courier dispatch has been charged."]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-4 bg-ivory/60 border border-border rounded-[4px] p-4 font-sans text-xs",children:[e.jsxs("div",{children:[e.jsx("p",{className:"uppercase tracking-[0.12em] text-ink-secondary text-[10px]",children:"Order Number"}),e.jsx("p",{className:"mt-1 text-sm font-semibold text-brand-green",children:s.orderId})]}),e.jsxs("div",{children:[e.jsx("p",{className:"uppercase tracking-[0.12em] text-ink-secondary text-[10px]",children:"Dispatch Method"}),e.jsx("p",{className:"mt-1 text-sm font-medium text-ink",children:s.deliveryOption==="express"?"Express Priority":"Standard Dispatch"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"uppercase tracking-[0.12em] text-ink-secondary text-[10px]",children:"Final Amount"}),e.jsx("p",{className:"mt-1 text-sm font-semibold text-ink tabular-nums",children:K(s.total)})]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"border border-border rounded-[4px] p-4 space-y-1",children:[e.jsxs("p",{className:"font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5",children:[e.jsx(W,{className:"w-3.5 h-3.5 text-brand-green","aria-hidden":"true"}),e.jsx("span",{children:"Delivery Address"})]}),e.jsx("p",{className:"font-sans text-sm font-medium text-ink pt-1",children:s.customer.fullName}),e.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:[s.shippingAddress.line1,s.shippingAddress.line2?`, ${s.shippingAddress.line2}`:""]}),e.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:[s.shippingAddress.city,", ",s.shippingAddress.state," —"," ",s.shippingAddress.pincode]})]}),e.jsxs("div",{className:"border border-border rounded-[4px] p-4 space-y-1",children:[e.jsxs("p",{className:"font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5",children:[e.jsx(_,{className:"w-3.5 h-3.5 text-brand-green","aria-hidden":"true"}),e.jsx("span",{children:"Fulfillment & Note"})]}),s.estimatedDeliveryLabel&&e.jsx("p",{className:"font-sans text-xs font-medium text-brand-green pt-1",children:s.estimatedDeliveryLabel}),e.jsxs("p",{className:"font-sans text-xs text-ink-secondary",children:["Updates associated with ",s.customer.email]}),s.notes&&e.jsxs("p",{className:"font-sans text-xs text-ink-secondary pt-0.5",children:["Note: “",s.notes,"”"]})]})]}),e.jsxs("div",{className:"pt-2 border-t border-border flex flex-col sm:flex-row flex-wrap gap-3",children:[e.jsx(k,{asChild:!0,variant:"primary",size:"lg",className:"w-full sm:w-auto",children:e.jsxs(S,{to:`/orders/${s.orderId}`,children:[e.jsx("span",{children:"View Order Details"}),e.jsx(Z,{className:"w-4 h-4","aria-hidden":"true"})]})}),e.jsx(k,{asChild:!0,variant:"outline",size:"lg",className:"w-full sm:w-auto",children:e.jsx(S,{to:`/track-order?orderId=${s.orderId}`,children:"Track My Order"})}),e.jsx(k,{asChild:!0,variant:"outline",size:"lg",className:"w-full sm:w-auto sm:ml-auto",children:e.jsx(S,{to:"/shop",children:"Continue Shopping"})})]})]})]})})})}export{ne as default};
