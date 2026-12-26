{
const $=i=>document.getElementById(i),base=document.body.dataset.base,num=document.body.dataset.wa,KEY='maaji-list';
const rs=n=>'₹'+n.toLocaleString('en-IN'),qn=v=>Math.min(9999,Math.max(1,parseInt(v)||1));
const link=t=>`https://wa.me/${num}?text=${encodeURIComponent(t)}`;
let list=[];const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));list=Array.isArray(x)?x:[]}catch{}};load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}$('count').textContent=list.length};
const el=(t,p={},...k)=>{const x=Object.assign(document.createElement(t),p);x.append(...k);return x};
const msg=()=>{const n=$('cname').value.trim(),c=$('ccity').value.trim();return['Hello Maaji team, please share availability and best price for:','',...list.map((x,i)=>`${i+1}. ${x.name}${x.label?', '+x.label:''} (${x.code}) x ${x.qty}`),...(n||c?['',[n&&'Name: '+n,c&&'City: '+c].filter(Boolean).join('\n')]:[])].join('\n')};
const upd=()=>{$('send').href=link(msg())};
function draw(){
  save();$('sendbox').hidden=!list.length;
  $('items').replaceChildren(...(list.length?list.map((x,i)=>{
    const q=el('input',{type:'number',min:1,max:9999,value:x.qty,inputMode:'numeric',ariaLabel:'Quantity of '+x.name,onchange(){x.qty=qn(q.value);q.value=x.qty;save();upd()}});
    return el('div',{className:'it'},el('img',{src:window.IMG?.[x.slug+'.webp']||`${base}img/${x.slug}.webp`,alt:'',width:64,height:64}),el('div',{},el('b',{textContent:x.name}),el('small',{textContent:[x.label,x.code].filter(Boolean).join(' · ')})),el('div',{},q,el('button',{type:'button',textContent:'Remove',ariaLabel:'Remove '+x.name,onclick(){list.splice(i,1);draw()}})));
  }):[el('div',{className:'empty'},el('p',{textContent:'Your list is empty. Open a product and add the sizes you need.'}),el('a',{className:'btn',href:base+'products.html',textContent:'See all products'}))]));
  upd();
}
let tm;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('toast').classList.remove('on'),2200)};
$('openlist').onclick=()=>{load();draw();$('list').showModal()};$('closelist').onclick=()=>$('list').close();
$('list').onclick=e=>{if(e.target===$('list'))$('list').close()};
$('cname').oninput=$('ccity').oninput=upd;save();
addEventListener('storage',e=>{if(e.key===KEY){load();$('count').textContent=list.length}});
addEventListener('pageshow',()=>{load();$('count').textContent=list.length});

function init(){
if($('grid')){
  const cards=[...$('grid').children],chips=[...document.querySelectorAll('[data-f]')];let cat='';
  const pick=()=>{const h=location.hash.slice(1);cat=chips.some(b=>b.dataset.f===h)?h:'';const on=chips.find(b=>b.dataset.f===cat);on.parentNode.scrollLeft=cat?on.offsetLeft-20:0};pick();
  const run=()=>{const w=$('q').value.toLowerCase().replace(/(\d)\s*(mm|kg|inch)\b/g,'$1 $2').split(/\s+/).filter(Boolean);let n=0;
    for(const c of cards){const ok=(!cat||c.dataset.c===cat)&&w.every(x=>c.dataset.s.includes(x)||(x.length>3&&x.endsWith('s')&&c.dataset.s.includes(x.slice(0,-1))));c.hidden=!ok;n+=ok}
    chips.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===cat));$('found').textContent=n===1?'1 product':n+' products';$('none').hidden=n>0;};
  chips.forEach(b=>b.onclick=()=>{cat=b.dataset.f;try{history.replaceState(null,'','#'+(cat||'products'))}catch{}run()});$('q').oninput=run;run();
  if(!window.IMG)addEventListener('hashchange',()=>{pick();$('q').value='';run();scrollTo(0,0)});
}
if($('pd')){
  const p=JSON.parse($('pd').textContent),cur=()=>p.v[+(document.querySelector('[name=v]:checked')?.value||0)];
  const show=()=>{const v=cur(),q=qn($('qty').value);$('code').textContent=v.code;if($('mrp'))$('mrp').textContent=rs(v.mrp);if($('dim'))$('dim').textContent=v.dim;
    $('ask').href=link(`Hello Maaji team, please share availability and best price for:\n\n${p.name}${v.label?', '+v.label:''} (${v.code}) x ${q}`)};
  document.querySelectorAll('[name=v]').forEach(r=>r.onchange=show);$('qty').oninput=show;$('qty').onchange=()=>{$('qty').value=qn($('qty').value);show()};
  $('add').onclick=()=>{load();const v=cur(),q=qn($('qty').value),o=list.find(x=>x.slug===p.slug&&x.code===v.code&&x.label===v.label);
    if(o)o.qty=qn(o.qty+q);else list.push({slug:p.slug,name:p.name,label:v.label,code:v.code,qty:q});save();toast('Added to your list')};
  show();
}
}
if(window.IMG)window.initPage=init;else init();
}
