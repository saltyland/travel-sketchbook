import { reader } from '../shared/reader.js';
import { decal } from '../shared/book.js';
document.querySelectorAll('#prepare article li,#meeting li').forEach((li,i)=>{
  const label=document.createElement('label');
  const box=document.createElement('input');
  box.type='checkbox';
  const checkKey=()=> 'demo-pack-'+(reader.id==='me'?'':reader.id+'-')+i;
  function loadCheck(){try{box.checked=localStorage.getItem(checkKey())==='1'}catch{box.checked=false}}
  loadCheck();
  window.addEventListener('travelerchange',loadCheck);
  box.onchange=()=>{try{localStorage.setItem(checkKey(),box.checked?'1':'0')}catch{}};
  const text=document.createElement('span');
  text.append(...li.childNodes);
  label.append(box,text);li.append(label);
});
document.querySelector('#prepare article:nth-child(2) h3')?.insertAdjacentHTML('beforeend',decal('rail'));
