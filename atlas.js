function locationMap(id){
 const data=window.mapData[id];if(!data)return '';
 return data.map(([name,points],i)=>'<section class="atlas"><h3>'+(data.length>1?(i?'B · ':'A · '):'')+(name=='Tamil'?'Tamil Nadu coast':name)+' · '+points.length+' locations</h3><div data-set="'+id+'" data-region="'+i+'"></div><div class="pins">'+points.map((a,j)=>'<button type="button" onclick="pinChange(this,'+j+')">'+(j+1)+' '+a[0]+'</button>').join('')+'</div><small>Choose a place to isolate its pin. Regional features use one reference point. Use the printed map for boundaries, river courses and shaded areas.</small></section>').join('')
}
function pinChange(b,j){let a=b.closest('.atlas').querySelector('[data-set]');plotMap(a,j)}
function plotMap(el,sel=-1){
 let [name,pts]=mapData[el.dataset.set][el.dataset.region], [x,z,w,h,path]=COASTS[name],r=name=='World'?12:18
 let coords=pts.map(([s,l,b])=>[(l-x)*800/w,(z-b)*800/w])
 function pin(i){let [a,b]=coords[i];return '<g transform="translate('+a+','+b+')"><circle r="'+r+'" fill="#fdcb6a" stroke="#071c34" stroke-width="2"/><text fill="#09192b" font-family="Arial" font-size="'+r*1.26+'" font-weight="bold" y="'+r*.42+'" text-anchor="middle">'+(i+1)+'</text></g>'}
 let drill=sel==-2, target=drill?Math.floor(Math.random()*pts.length):sel
 el.innerHTML='<div style="overflow:auto"><svg role="img" aria-label="'+name+' location map" style="display:block;width:100%;max-height:58vh;height:auto;background:#081a31;border-radius:12px;touch-action:manipulation;cursor:crosshair" viewBox="0 0 800 '+h+'"><path d="'+path+'" fill="#2c6176" stroke="#b1edeb" stroke-width="1.4"/>'+(!drill?sel<0?pts.map((_,i)=>pin(i)).join(''):pin(sel):'')+'</svg></div><div class="pins"><button onclick="plotMap(this.parentNode.parentNode)">All pins</button><button onclick="plotMap(this.parentNode.parentNode,-2)">Test me</button><b>'+(drill?'Tap '+pts[target][0]:sel<0?'Tap a place below':pts[sel][0])+'</b></div>'
 let svg=el.querySelector('svg');svg.onclick=e=>{
 if(!drill){plotMap(el,-2);return}
 let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()), [a,b]=coords[target],near=Math.hypot(p.x-a,p.y-b)<(name=='World'?28:40)
 svg.insertAdjacentHTML('beforeend','<circle cx="'+p.x+'" cy="'+p.y+'" r="9" stroke="white" fill="#db4d7d"/>'+pin(target))
 el.querySelector('b').textContent=(near?'Close! ':'Compare your pink mark with the gold pin · ')+pts[target][0];drill=false
 }
}
new MutationObserver(rs=>{for(const r of rs)for(const a of r.addedNodes)if(a.nodeType===1)a.querySelectorAll('[data-set]:empty').forEach(e=>plotMap(e))}).observe(document.documentElement,{subtree:true,childList:true})
