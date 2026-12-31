(function () {
 'use strict';
 const form=document.getElementById('position-form'),output=document.getElementById('tool-result');
 if(!form||!output||!window.RexMath)return;
 const field=name=>form.elements.namedItem(name);
 const show=(n,d=2)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:d}).format(n);
 const read=name=>{const raw=field(name).value.trim();if(!raw)throw new Error('Fill in every field.');const x=Number(raw);if(!Number.isFinite(x))throw new Error('Use plain numbers only.');return x;};
 const render=(title,big,lines)=>{const h=document.createElement('h2');h.textContent=title;const s=document.createElement('strong');s.textContent=big;output.replaceChildren(h,s,...lines.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));};
 // A result from old inputs must not sit next to new ones.
 const reset=()=>{output.className='tool-result';const h=document.createElement('h2');h.textContent='Volume to enter in MT5';const p=document.createElement('p');p.textContent='Inputs changed. Select Calculate lot size.';output.replaceChildren(h,p);};
 form.addEventListener('input',event=>{
  if(event.target.name==='symbol'){field('contract').value=event.target.value;['entry','stop'].forEach(n=>{field(n).value='';});}
  if(event.target.name==='contract')field('symbol').value=['100','100000'].includes(event.target.value)?event.target.value:'';
  reset();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();output.className='tool-result';
  try{
   const entry=RexMath.number(read('entry'),'Entry price'),stop=RexMath.number(read('stop'),'Stop loss price'),minimum=RexMath.number(read('minimum'),'Minimal volume');
   if(entry===stop)throw new Error('Entry and stop loss cannot be the same price.');
   const contract=read('contract'),rate=read('rate'),costs=read('costs'),distance=Number(Math.abs(entry-stop).toFixed(8));
   const r=RexMath.position(read('equity'),read('risk'),distance,contract,rate,read('step'),costs);
   const side=stop<entry?'Buy':'Sell',smallest=minimum*(distance*contract*rate+costs);
   if(r.lots<minimum-1e-9){render('Volume to enter in MT5','0 lots',['Your risk budget is '+show(r.budget)+'. The smallest trade ('+show(minimum,8)+' lots) would lose about '+show(smallest)+' at this stop.','Skip this trade or find a closer stop that still makes sense. Do not round up.']);return;}
   render('Volume to enter in MT5',show(r.lots,8)+' lots',[side+' with a stop '+show(distance,8)+' away from entry.','Risk budget: '+show(r.budget)+'. Planned loss if the stop is hit: about '+show(r.plannedLoss)+'.','Rounded down to your volume step.']);
  }catch(error){output.className='tool-result error';output.textContent=error.message;}
  const box=output.getBoundingClientRect();if(box.top<0||box.bottom>window.innerHeight)output.scrollIntoView({block:'center'});
 });
})();
