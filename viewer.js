'use strict';

// Actual byte lengths and sampled SSIM from the app's JPEG 200 KB mode.
const samples = {
  selfie:  [415294, 192251, 0.9806508856474406],
  cat:     [274401, 183704, 0.9921695127691991],
  family:  [511947, 175246, 0.9753966938929356],
  scenery: [546415, 197222, 0.9750408315028478]
};
const el = id => document.getElementById(id);
const viewer = el('viewer');
const frame = viewer.querySelector('.frame');
const before = el('before');
const after = el('after');
const media = new URL('./', before.src);
const range = el('divider');
const thumbs = Array.from(viewer.querySelectorAll('[data-key]'));
const box = el('lightbox');
const tip = el('tip');
const hint = tip.textContent;
const clamp = (n, lo, hi) => Math.min(Math.max(lo,n),hi);
let scale = 1, dx = 0, dy = 0, sequence = 0;
let pan = null;
let key = 'selfie';

function paint() {
  const w = frame.clientWidth;
  const h = frame.clientHeight;
  const aspect = 1672 / 941;
  const maxX = Math.max(0, ((box.open ? Math.min(w,h*aspect) : w)*scale - w) / 2);
  const maxY = Math.max(0, ((box.open ? Math.min(h,w/aspect) : h)*scale - h) / 2);
  dx = clamp(dx,-maxX,maxX);
  dy = clamp(dy,-maxY,maxY);
  viewer.style.setProperty('--dx',dx+'px');
  viewer.style.setProperty('--dy',dy+'px');
  viewer.style.setProperty('--zoom',scale);
  frame.classList.toggle('enlarged',scale>1);
  el('minus').disabled = scale === 1;
  el('plus').disabled = scale === 4;
  el('reset').textContent = scale+'×';
  el('reset').setAttribute('aria-label',scale+'× '+el('reset').title);
  tip.textContent = scale>1 ? tip.dataset.pan : hint;
}
function zoom(next) {
  const factor = next / scale;
  dx *= factor;
  dy *= factor;
  scale = next;
  paint();
}
el('minus').onclick = () => zoom(Math.max(1,scale-0.5));
el('plus').onclick = () => zoom(Math.min(4,scale+0.5));
el('reset').onclick = () => zoom(1);
new ResizeObserver(paint).observe(frame);
function divide() {
  viewer.style.setProperty('--at',range.value+'%');
  range.setAttribute('aria-valuetext',range.value+'%');
}
range.oninput = divide;
frame.addEventListener('pointerdown', e => {
  if (scale === 1 || !e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
  const rect = frame.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const offset = x - rect.width * range.valueAsNumber/100;
  const onHandle = Math.abs(offset)<30;
  // Handle gestures outside the native range when zoomed to prevent a second
  // touch action on Android from moving the divider while panning.
  e.preventDefault();
  pan = {id:e.pointerId,x:e.clientX-dx,y:e.clientY-dy,onHandle,offset};
  frame.setPointerCapture(e.pointerId);
  frame.classList.toggle('dragging',!onHandle);
});
frame.addEventListener('pointermove', e => {
  if (!pan || pan.id !== e.pointerId) return;
  if (pan.onHandle) {
    const rect = frame.getBoundingClientRect();
    range.value = Math.round((e.clientX-rect.left-pan.offset)*100/rect.width);
    divide();
    return;
  }
  dx = e.clientX-pan.x;
  dy = e.clientY-pan.y;
  paint();
});
frame.addEventListener('lostpointercapture',e=>{
  if (pan?.id!==e.pointerId) return;
  pan = null;
  frame.classList.remove('dragging');
});
range.addEventListener('keydown',e=>{
  if (!e.shiftKey || scale===1 || !e.key.startsWith('Arrow')) return;
  e.preventDefault();
  if (e.key==='ArrowUp') dy+=36;
  if (e.key==='ArrowDown') dy-=36;
  if (e.key==='ArrowLeft') dx+=36;
  if (e.key==='ArrowRight') dx-=36;
  paint();
});

async function select(button) {
  const ticket = ++sequence;
  const id = button.dataset.key;
  if (key===id && before.naturalWidth && after.naturalWidth) {
    viewer.removeAttribute('aria-busy');
    paint();
    return;
  }
  viewer.setAttribute('aria-busy','true');
  const load = async suffix => {
    const img = new Image();
    img.src = new URL(id+suffix+'.jpg',media);
    await img.decode();
    return img;
  };
  try {
    const [a,b] = await Promise.all([load(''),load('-small')]);
    if (ticket!==sequence) return;
    before.src = a.src;
    after.src = b.src;
    before.alt = button.getAttribute('aria-label');
    after.width = b.naturalWidth;
    after.height = b.naturalHeight;
    const [source,compressed,ssim] = samples[id];
    el('orig').textContent = (source/1000).toFixed(1)+' KB';
    el('small').textContent = (compressed/1000).toFixed(1)+' KB';
    el('score').textContent = (ssim*100).toFixed(2)+'%';
    el('saved').textContent = (100-compressed/source*100).toFixed(1)+'%';
    thumbs.forEach(t=>t.setAttribute('aria-pressed',String(t===button)));
    key = id;
    range.value = 46;
    divide();
    zoom(1);
  } catch {
    if(ticket===sequence) tip.textContent=tip.dataset.error;
  } finally {
    if(ticket===sequence) viewer.removeAttribute('aria-busy');
  }
}
thumbs.forEach(t=>t.onclick=()=>select(t));
el('expand').onclick=()=>{
  el('demo').style.height=viewer.offsetHeight+'px';
  box.append(viewer);
  box.showModal();
  el('exit').focus({preventScroll:true});
  paint();
};
el('exit').onclick=()=>box.close();
box.addEventListener('close',()=>{
  el('demo').append(viewer);
  el('demo').style.height='';
  el('expand').focus({preventScroll:true});
  paint();
});
el('info').onclick=()=>{
  el('resolution').textContent='1,672 × 941 → '+after.naturalWidth+' × '+after.naturalHeight+' px';
  el('metrics').showModal();
};
document.querySelector('.qr').onclick=()=>el('install').showModal();
for(const dialog of document.querySelectorAll('dialog:not(#lightbox)')) {
  dialog.onclick=e=>{
    if (e.target!==dialog) return;
    const {left,top,right,bottom}=dialog.getBoundingClientRect();
    if (e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom) dialog.close();
  };
}
divide();
paint();
