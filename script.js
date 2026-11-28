const totalPages = 23;
let currentPage = 1;
const image = document.querySelector('#pageImage');
const prev = document.querySelector('#prevButton');
const next = document.querySelector('#nextButton');
const home = document.querySelector('#homeButton');
const line = document.querySelector('#lineButton');
const status = document.querySelector('#pageStatus');
const progress = document.querySelector('#progressBar');
let scale = 1, offsetX = 0, offsetY = 0, pointers = new Map(), startDistance = 0, startScale = 1, lastPoint = null;

function applyZoom() {
  image.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  image.classList.toggle('is-zoomed', scale > 1);
}
function resetZoom() { scale = 1; offsetX = 0; offsetY = 0; applyZoom(); }
function distance() { const p=[...pointers.values()]; return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); }
function renderPage(page) {
  currentPage = Math.max(1, Math.min(totalPages, page));
  image.src = `assets/pages/${currentPage}.png`;
  image.alt = `貢旗社區導覽第 ${currentPage} 頁`;
  status.textContent = `第 ${currentPage} / ${totalPages} 頁`;
  progress.style.width = `${(currentPage / totalPages) * 100}%`;
  prev.disabled = currentPage === 1; next.disabled = currentPage === totalPages;
  line.hidden = currentPage !== totalPages; resetZoom();
  history.replaceState({ page: currentPage }, '', `#page-${currentPage}`);
}
prev.addEventListener('click', () => renderPage(currentPage - 1));
next.addEventListener('click', () => renderPage(currentPage + 1));
home.addEventListener('click', () => renderPage(1));
image.addEventListener('pointerdown', e => { image.setPointerCapture(e.pointerId); pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); lastPoint={x:e.clientX,y:e.clientY}; if(pointers.size===2){startDistance=distance();startScale=scale;} });
image.addEventListener('pointermove', e => { if(!pointers.has(e.pointerId)) return; pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(pointers.size===2 && startDistance){ scale=Math.min(3,Math.max(1,startScale*distance()/startDistance)); } else if(scale>1 && lastPoint){ offsetX += e.clientX-lastPoint.x; offsetY += e.clientY-lastPoint.y; } lastPoint={x:e.clientX,y:e.clientY}; applyZoom(); });
['pointerup','pointercancel','pointerleave'].forEach(type=>image.addEventListener(type,e=>{pointers.delete(e.pointerId);if(pointers.size<2)startDistance=0;if(pointers.size===0)lastPoint=null;}));
window.addEventListener('popstate', () => renderPage(Number(location.hash.replace('#page-', '')) || 1));
document.addEventListener('keydown', e => { if(e.key==='ArrowLeft')renderPage(currentPage-1); if(e.key==='ArrowRight')renderPage(currentPage+1); if(e.key==='Home')renderPage(1); });
renderPage(Number(location.hash.replace('#page-', '')) || 1);
