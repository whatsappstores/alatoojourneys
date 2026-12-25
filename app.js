const $=s=>document.querySelector(s);
const nav=$('#nav'),menu=$('.menu'),dropdown=$('#tourMenu');
function toggleNav(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 if(!open)dropdown.open=false;
}
menu.onclick=()=>toggleNav(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
 if(!dropdown.contains(e.target)||e.target.closest('a'))dropdown.open=false;
 if(!menu.contains(e.target)&&(!nav.contains(e.target)||e.target.closest('a')))toggleNav(false);
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(dropdown.open){dropdown.open=false;dropdown.querySelector('summary').focus()}
 else if(nav.classList.contains('open')){toggleNav(false);menu.focus()}
});
document.addEventListener('focusin',e=>{
 if(!dropdown.contains(e.target))dropdown.open=false;
 if(!nav.contains(e.target)&&e.target!==menu)toggleNav(false);
});
$('.filters')?.addEventListener('click',e=>{
 if(!e.target.matches('button'))return;
 for(const b of e.currentTarget.children)b.setAttribute('aria-pressed',b===e.target);
 for(const card of document.querySelectorAll('.card'))card.hidden=e.target!==e.currentTarget.firstElementChild&&card.dataset.type!==e.target.textContent;
});
const dialog=$('dialog'),form=$('form');
function requestTour(){
 toggleNav(false);
 form.hidden=false;
 $('dialog section').hidden=true;
 form.elements.tour.selectedIndex=Array.from(form.elements.tour.options).findIndex(o=>o.defaultSelected);
 if(form.elements.tour.selectedIndex<0)form.elements.tour.selectedIndex=0;
 updateOccasion();
 dialog.showModal();
}
form.onsubmit=e=>{
 e.preventDefault();
 const data=new FormData(form);
 const choice=data.get('tour')==='Wedding Tours'?'We are planning a wedding trip. Our preference is '+data.get('occasion')+'.':form.elements.tour.selectedIndex?'I’m interested in your '+data.get('tour')+' tour.':'Could you help me choose a tour in Kyrgyzstan?';
 $('textarea').value='Hello Alatoo Journeys! '+choice+'\nPreferred dates: '+data.get('date')+'\nNumber of guests: '+data.get('guests')+'\nCould you confirm availability and pricing?';
 form.hidden=true;
 $('dialog section').hidden=false;
 $('#copy').textContent='Copy message';
 $('#copy').focus();
};
$('#copy').onclick=async e=>{
 try{await navigator.clipboard.writeText($('textarea').value);e.target.textContent='Copied'}
 catch{$('textarea').select();e.target.textContent='Copy the selected text'}
};

let leaveTimer;
const trigger=dropdown.querySelector('summary');
const desktop=matchMedia('(min-width:821px) and (any-hover:hover)');
dropdown.addEventListener('pointerenter', e=>{
 clearTimeout(leaveTimer);
 if(desktop.matches && e.pointerType==='mouse') dropdown.open=true;
});
dropdown.addEventListener('pointerleave', e=>{
 if(!desktop.matches || e.pointerType!=='mouse')return;
 leaveTimer=setTimeout(()=>{
  if(!dropdown.querySelector('a:focus-visible'))dropdown.open=false;
 },180);
});
trigger.addEventListener('click',e=>{
 if(desktop.matches && e.detail && e.pointerType==='mouse' && dropdown.open)e.preventDefault();
});
const party=$('#party');
if(party){
 const updateTotal=()=>{
  $('#total').textContent='KGS '+(Number(party.value)*Number(party.dataset.rate)).toLocaleString('en-US');
  form.elements.guests.value=party.value;
 };
 party.onchange=updateTotal;
 updateTotal();
}
if($("#expand")){
 $('#expand').onclick=()=>{
  const days=[...document.querySelectorAll('.stages details')];
  const open=days.some(d=>!d.open);
  days.forEach(d=>d.open=open);
 };
 const refresh=()=>$('#expand').textContent=$('.stages details:not([open])')?'Expand all days':'Collapse all days';
 document.querySelectorAll('.stages details').forEach(d=>d.ontoggle=refresh);
 refresh();
}
function updateOccasion(){
 $('#occasion').hidden=form.elements.tour.value!=='Wedding Tours';
}
form.elements.tour.onchange=updateOccasion;
