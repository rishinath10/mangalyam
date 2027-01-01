// Every frame is a pure function of time, so a video renders the same twice.
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,a,d)=>C((t-a)/d);
const out=x=>1-Math.pow(1-x,3), io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>1+2.3*Math.pow(x-1,3)+1.3*Math.pow(x-1,2);
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const set=(e,o,tf)=>{e.style.opacity=o;if(tf!==undefined)e.style.transform=tf};
const pop=(e,t,a,d=.38)=>{const p=P(t,a,d);set(e,C(p*3),`translateY(${(1-back(p))*46}px) scale(${.86+.14*back(p)})`)};
const scene=(q,t,a,b,f=.22)=>{const e=$(q);const on=t>=a-.001&&t<b;e.style.display=on?"block":"none";if(on)e.style.opacity=a===0?C((b-t)/f):Math.min(P(t,a,f),C((b-t)/f));return on};
