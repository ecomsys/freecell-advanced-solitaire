import{n as e,r as t,t as n}from"./viewport-BTCmaHax.js";var r=[`hearts`,`diamonds`,`clubs`,`spades`],i={hearts:`red`,diamonds:`red`,clubs:`black`,spades:`black`};function a(){let e=[],t=0;for(let n of r)for(let r=1;r<=13;r++)e.push({id:`card_${t++}`,suit:n,rank:r,color:i[n]});return e}function o(e){let t=[...e];for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}function s(){return{columns:Array.from({length:8},()=>[]),freeCells:[null,null,null,null],foundations:{hearts:[],diamonds:[],clubs:[],spades:[]},cardLocation:new Map}}function c(e,t){let n=0;for(let r of t)e.columns[n].push(r),e.cardLocation.set(r.id,{type:`column`,columnIndex:n}),n++,n>7&&(n=0)}function l(e,t,n){e.cardLocation.set(t,n)}function u(e){return Object.values(e.foundations).reduce((e,t)=>e+t.length,0)===52}function d(e){switch(e){case 1:return`A`;case 11:return`J`;case 12:return`Q`;case 13:return`K`;default:return String(e)}}function f(e){switch(e){case`hearts`:return`♥`;case`diamonds`:return`♦`;case`clubs`:return`♣`;case`spades`:return`♠`}}function p(e){return e.suit===`hearts`||e.suit===`diamonds`}function m(e,t){return!t||!e?!1:e.rank===t.rank-1&&e.color!==t.color}function h(e,t){if(!t)return!1;if(t.length===0)return e.rank===1;let n=t[t.length-1];return n?e.suit===n.suit&&e.rank===n.rank+1:!1}function g(e,t){return e?e[t]===null:!1}function _(e){if(!e)return!1;let{type:t,sourceCard:n,sourceStack:r,target:i,index:a,state:o}=e;switch(t){case`column`:{let e=i.length>0?i[i.length-1]:null;if(!e){if(r&&r.length>1)for(let e=0;e<r.length-1;e++){let t=r[e],n=r[e+1];if(t.rank!==n.rank+1||t.color===n.color)return!1}return!0}let t=null;if(r&&r.length>0){t=r[0];for(let e=0;e<r.length-1;e++){let t=r[e],n=r[e+1];if(t.rank!==n.rank+1||t.color===n.color)return!1}}else if(n)t=n;else return!1;return m(t,e)}case`foundation`:return n?h(n,i):!1;case`freecell`:return!n||typeof a!=`number`?!1:g(i,a);default:return!1}}function v(e,t){if(!e||e.length===0)return{foundation:!1,freecell:!1,column:!1};let n=e[0],r={foundation:!1,freecell:!1,column:!1};for(let e of t.columns){let t=e[e.length-1]||null;if(!t){r.column=!0;continue}n.rank===t.rank-1&&n.color!==t.color&&(r.column=!0)}if(e.length===1&&(r.freecell=t.freeCells.some(e=>e===null)),e.length===1){let e=t.foundations[n.suit];r.foundation=h(n,e)}return r}function y(e){let t=e.freeCells.filter(e=>e===null).length,n=e.columns.filter(e=>e.length===0).length;return(1+t)*2**n}function b(e,t,n=1/0){if(!e||t<0||t>=e.length)return[];let r=[];for(let i=t;i<e.length&&!(r.length>=n);i++){let t=e[i];if(r.push(t),i<e.length-1){let n=e[i+1];if(t.rank!==n.rank+1||t.color===n.color)break}}for(let e=0;e<r.length-1;e++)if(r[e].rank!==r[e+1].rank+1||r[e].color===r[e+1].color)return[];return r}function x(e,t,n,r){let i=document.createElement(`div`);if(i.__cardId=e.id,i.className=`
    w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
    h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
    rounded-md lg:rounded-xl
    bg-white
    shadow-lg
    border
    border-black/20
    px-0.5 py-0 md:p-1.5
    absolute
    left-1/2
    -translate-x-1/2
    cursor-pointer
    select-none
    flex
    flex-col
    justify-between    
  `,t!==-1&&r&&r.state){let e=r.state.columns[t];if(e&&e.length>0){let t=b(e,n,y(r.state));if(t.length>0&&t[t.length-1]===e[e.length-1]){let e=v(t,r.state);e.foundation||e.freecell?i.classList.add(`card-draggable-ready`):e.column&&i.classList.add(`card-draggable-column`)}}}let a=p(e),o=24/16;o=window.innerWidth>=1536?38/16:window.innerWidth>=1280||window.innerWidth>=1040?32/16:window.innerWidth>=880?30/16:window.innerWidth>=722?28/16:window.innerWidth>=568?26/16:window.innerWidth>=455?24/16:22/16,i.style.top=`${n*o}rem`;let s=`text-sm`,c=`text-4xl`;window.innerWidth>=1536?(s=`text-xl`,c=`text-6xl`):window.innerWidth>=1280?(s=`text-lg`,c=`text-5xl`):window.innerWidth>=1040?(s=`text-md`,c=`text-5xl`):window.innerWidth>=880?(s=`text-md`,c=`text-4xl`):window.innerWidth>=722?(s=`text-md`,c=`text-5xl`):window.innerWidth>=568?(s=`text-sm`,c=`text-3xl`):window.innerWidth>=455&&(s=`text-xs`,c=`text-2xl`),i.innerHTML=`
    <div class="font-bold ${s} ${a?`text-red-600`:`text-black`}">
      ${d(e.rank)}${f(e.suit)}
    </div>
    <div class="self-center ${c} ${a?`text-red-600`:`text-black`}">
      ${f(e.suit)}
    </div>
    <div class="font-bold self-end rotate-180 ${s} ${a?`text-red-600`:`text-black`}">
      ${d(e.rank)}${f(e.suit)}
    </div>
  `;function l(i){if(r?.dragging||i.touches&&i.touches.length>1)return;r?.handleTouchStart&&r.handleTouchStart(i);let a,o;i.touches?(a=i.touches[0].clientX,o=i.touches[0].clientY):(a=i.clientX,o=i.clientY),r.selectCard(e,t,n,{clientX:a,clientY:o}),r.dragging&&(i.preventDefault(),i.stopPropagation())}return i.addEventListener(`mousedown`,l),i.addEventListener(`touchstart`,l,{passive:!1}),i}var S=!1;function C(){if(S)return;S=!0;let e=document.createElement(`div`);e.className=`
    fixed inset-0 bg-black/70 flex items-center justify-center z-[10000]
    animate-in fade-in duration-300
  `,e.innerHTML=`
    <div class="bg-white rounded-2xl p-8 text-center max-w-md mx-4 animate-in zoom-in-95 duration-300">
      <div class="text-6xl mb-4">🎉</div>
      <h2 class="text-3xl font-bold text-green-700 mb-2">Победа!</h2>
      <p class="text-gray-600 mb-6">Вы собрали все карты в дома!</p>
      <button id="win-new-game" class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl transition">
        Новая игра
      </button>
    </div>
  `,document.body.appendChild(e),document.getElementById(`win-new-game`)?.addEventListener(`click`,()=>{e.remove(),S=!1,location.reload()}),e.addEventListener(`click`,t=>{t.target===e&&(e.remove(),S=!1)})}function w(e,t){let n=document.querySelector(`#columns`),r=document.querySelector(`#free-cells`),i=document.querySelector(`#foundations`);!n||!r||!i||(n.innerHTML=``,r.innerHTML=``,i.innerHTML=``,e.columns.forEach((e,r)=>{let i=document.createElement(`div`);i.className=`
      relative
      min-h-[15rem] sm:min-h-[28rem] 
      overflow-visible
    `,e.forEach((e,n)=>{let a=x(e,r,n,t);i.appendChild(a)});let a=window.innerWidth,o=24/16;o=a>=1536?38/16:a>=1280||a>=1040?32/16:a>=880?30/16:a>=722?28/16:a>=568?26/16:a>=455?24/16:22/16;let s=e.length*o+5;i.style.minHeight=`${Math.max(15,s)}rem`,n.appendChild(i)}),e.freeCells.forEach((n,i)=>{let a=document.createElement(`div`);if(a.className=`
      w-card-null mob:w-card-xs  xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
      h-card-null mob:h-card-xs  xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 

      rounded-md lg:rounded-xl
      border-2 border-dashed
      border-white/40
      bg-white/10
      relative
      flex
      items-center
      justify-center
    `,a.addEventListener(`click`,r=>{r.target.closest(`[class*="rounded-xl"]`)&&n||t.dragging&&(t.moveToFreeCell(i),w(e,t))}),n){let e=x(n,-1,0,t);a.appendChild(e)}else a.innerHTML=`
        <div class="flex flex-col gap-0 text-md sm:text-2xl md:text-3xl opacity-40 leading-[0.9] font-bold tracking-widest select-none pointer-events-none">
          <span>F</span>
          <span>r</span>
          <span>e</span>
          <span>e</span>
        </div>`;r.appendChild(a)}),Object.entries(e.foundations).forEach(([n,r])=>{let a=document.createElement(`div`);a.dataset.suit=n,a.className=`
      w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
      h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
      rounded-md lg:rounded-xl
      border-2 border-dashed
      border-yellow-300/50
      bg-yellow-200/10
      relative
      flex
      items-center
      justify-center     
    `,a.addEventListener(`click`,()=>{t.dragging&&(t.moveToFoundation(),w(e,t))});let o=r[r.length-1];if(o){let e=x(o,-1,0,t);a.appendChild(e)}else{let e=f(n);a.innerHTML=`
        <div class="flex items-center justify-center w-full h-full text-4xl sm:text-6xl md:text-7xl opacity-70 select-none pointer-events-none ${n===`hearts`||n===`diamonds`?`text-red-500/70`:`text-gray-900/70`}">
          ${e}
        </div>`}i.appendChild(a)}),u(e)&&C())}var T=new class{constructor(){this.sounds={},this.enabled=!0}async loadSound(e,t){return new Promise(n=>{let r=new Audio(t);r.preload=`auto`,this.sounds[e]=r,n()})}play(e){if(!this.enabled)return;let t=this.sounds[e];if(t){let e=t.cloneNode();e.volume=.5,e.play().catch(e=>console.log(`Audio play error:`,e))}}toggle(){return this.enabled=!this.enabled,this.enabled}},E=class{constructor(e){this.state=e,this.dragging=null,this.dragEl=null,this.animating=!1,this.isAutoMoving=!1,this.touchStartX=0,this.touchStartY=0,this.isVerticalDrag=!1,this.lastAutoScroll=0,this.lastDragX=0,this.lastDragY=0,this.dragCenterOffset=null}handleTouchStart(e){e.touches&&(this.touchStartX=e.touches[0].clientX,this.touchStartY=e.touches[0].clientY,this.isVerticalDrag=!1)}isPageScroll(e){if(!e.touches||!this.dragging)return!1;let t=e.touches[0].clientX,n=e.touches[0].clientY,r=Math.abs(n-this.touchStartY),i=Math.abs(t-this.touchStartX);return r>15&&r>i}selectCard(e,t,n,r){if(this.isAutoMoving)return;if(t===-1){let t=this.state.freeCells.findIndex(t=>t?.id===e.id);if(t!==-1){this.dragging={stack:[e],from:{type:`freecell`,freeCellIndex:t}},this.createDragElement([e],r.clientX,r.clientY);return}}let i=this.state.columns[t];if(!i)return;let a=b(i,n,y(this.state));a.length===0||a[a.length-1]!==i[i.length-1]||(this.dragging={stack:a,from:{type:`column`,columnIndex:t,cardIndex:n}},this.createDragElement(a,r.clientX,r.clientY))}createDragElement(e,t,n){if(!e||e.length===0)return;let r=document.querySelector(`#drag-layer`);if(!r)return;let i=document.createElement(`div`);i.className=`fixed z-[9999] pointer-events-none`,e.forEach((e,t)=>{let n=this.createSingleDragCard(e,t);i.appendChild(n)}),r.appendChild(i),this.dragEl=i,this.dragStackOffsets=e.map((e,t)=>({offsetY:t*12,offsetX:t*4})),this.dragCenterOffset=null,this.moveDragElement(t,n)}createSingleDragCard(e,t){let n=document.createElement(`div`),r=p(e),i=f(e.suit),a=d(e.rank);n.className=`
    w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
    h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
    absolute
    bg-white
    shadow-2xl
    rounded-md lg:rounded-xl
    border border-black/30
    flex flex-col justify-between
    p-1 md:p-2
  `;let o=(t-1)*1.5,s=(t-1)*1.5;n.style.transform=`rotate(${o}deg) translateY(${s}rem)`,n.style.filter=`drop-shadow(0 0.625rem 0.5rem rgb(0 0 0 / 0.2))`;let c=`text-sm`,l=`text-4xl`;return window.innerWidth>=1536?(c=`text-xl`,l=`text-6xl`):window.innerWidth>=1280?(c=`text-lg`,l=`text-5xl`):window.innerWidth>=1040?(c=`text-md`,l=`text-5xl`):window.innerWidth>=880?(c=`text-md`,l=`text-4xl`):window.innerWidth>=722?(c=`text-md`,l=`text-5xl`):window.innerWidth>=568?(c=`text-sm`,l=`text-3xl`):window.innerWidth>=455&&(c=`text-xs`,l=`text-2xl`),n.innerHTML=`
    <div class="font-bold ${c} ${r?`text-red-600`:`text-black`}">
      ${a}${i}
    </div>
    <div class="self-center ${l} ${r?`text-red-600`:`text-black`}">
      ${i}
    </div>
    <div class="font-bold self-end rotate-180 ${c} ${r?`text-red-600`:`text-black`}">
      ${a}${i}
    </div>
  `,n}moveDragElement(e,t){if(!this.dragEl)return;let n=this.dragEl.children;!this.dragCenterOffset&&n[0]&&(this.dragCenterOffset={x:n[0].offsetWidth/2||60,y:n[0].offsetHeight/2||40});let r=e-(this.dragCenterOffset?.x||60),i=t-(this.dragCenterOffset?.y||40);e-this.lastDragX;let a=t-this.lastDragY;this.lastDragX=e,this.lastDragY=t;let o=window.innerHeight*.25;t<o&&a<-0?window.scrollBy({top:-10,behavior:`auto`}):t>window.innerHeight-o&&a>0&&window.scrollBy({top:10,behavior:`auto`});let s=e=>Math.max(20,Math.min(window.innerWidth-100,e)),c=e=>Math.max(20,Math.min(window.innerHeight-100,e));for(let e=0;e<n.length;e++){let t=n[e],a=this.dragStackOffsets?.[e]?.offsetX||e*4,o=this.dragStackOffsets?.[e]?.offsetY||e*12;t.style.left=`${s(r+a)}px`,t.style.top=`${c(i+o)}px`}}applyMove(e,t,n,r,i){let a=Array.isArray(e),o=a?e:[e],s=a?null:e;if(t.type===`column`){let e=this.state.columns[t.columnIndex];if(!e)return;if(a){let n=t.cardIndex,r=o.length;if(n+r<=e.length)e.splice(n,r);else{console.warn(`applyMove: попытка удалить больше карт, чем есть в колонке`);return}}else{let t=e.findIndex(e=>e.id===s.id);t!==-1&&e.splice(t,1)}}if(t.type===`freecell`){let e=t.freeCellIndex;this.state.freeCells[e]?.id===(s?.id||o[0]?.id)&&(this.state.freeCells[e]=null)}switch(n){case`column`:for(let e of o)r.push(e),l(this.state,e.id,{type:`column`,columnIndex:this.state.columns.indexOf(r)});T.play(`place`);break;case`foundation`:if(!s){console.warn(`applyMove: нельзя положить стопку на фундамент`),this.cancelDrag();return}r.push(s),l(this.state,s.id,{type:`foundation`,suit:s.suit}),T.play(`success`),this._safeRender();break;case`freecell`:if(!s){console.warn(`applyMove: нельзя положить стопку в freecell`),this.cancelDrag();return}if(typeof i.index!=`number`||r[i.index]!==null)return;r[i.index]=s,l(this.state,s.id,{type:`freecell`,index:i.index}),T.play(`place`);break}}cleanupDrag(){this.dragging=null,this.dragStackOffsets=null,this.dragEl&&=(this.dragEl.remove(),null);let e=document.querySelector(`#drag-layer`);e&&(e.innerHTML=``)}moveToColumn(e){this.dropToColumn(e)}moveToFreeCell(e){this.dropToFreeCell(e)}moveToFoundation(){if(!this.dragging)return;let{stack:e,from:t}=this.dragging;if(!e||e.length===0){this.cancelDrag();return}if(e.length!==1){this.cancelDrag();return}let n=e[0],r=n.suit,i=this.state.foundations[r];if(!_({type:`foundation`,sourceCard:n,target:i,state:this.state})){this.cancelDrag();return}this.applyMove(n,t,`foundation`,i,{}),this.cleanupDrag(),this.autoMoveToFoundation()}cancelDrag(){if(!this.dragging||!this.dragEl){this.cleanupDrag(),w(this.state,this);return}if(this.animating)return;this.animating=!0;let e=this.dragEl;e.style.transition=`opacity 0.25s ease-out`,e.style.opacity=`0`,setTimeout(()=>{this.cleanupDrag(),this._safeRender(),this.animating=!1},250)}async dropToColumn(e){if(!this.dragging)return;let t=document.querySelectorAll(`#columns > div`)[e],n=this.state.columns[e],{stack:r,from:i}=this.dragging;if(!r?.length){this.cancelDrag();return}if(!_({type:`column`,sourceStack:r,sourceCard:null,target:n,state:this.state})){navigator.vibrate?.(40),this.cancelDrag();return}await this.animateDrop(t),this.applyMove(r,i,`column`,n,{}),this.cleanupDrag(),this._safeRender(),this.autoMoveToFoundation()}async dropToFreeCell(e){if(!this.dragging)return;let t=document.querySelectorAll(`#free-cells > div`)[e],n=this.state.freeCells,{stack:r,from:i}=this.dragging;if(!r?.length){this.cancelDrag();return}if(r.length!==1){this.cancelDrag();return}if(!_({type:`freecell`,sourceCard:r[0],target:n,state:this.state,index:e})){navigator.vibrate?.(40),this.cancelDrag();return}await this.animateDrop(t),this.applyMove(r[0],i,`freecell`,n,{index:e}),this.cleanupDrag(),this._safeRender(),this.autoMoveToFoundation()}async dropToFoundation(e){if(!this.dragging)return;let t=document.querySelector(`#foundations > div[data-suit="${e}"]`),n=document.querySelectorAll(`#foundations > div`),r=t||n[[`hearts`,`diamonds`,`clubs`,`spades`].indexOf(e)],i=this.state.foundations[e],{stack:a,from:o}=this.dragging;if(!a?.length){this.cancelDrag();return}if(a.length!==1){this.cancelDrag();return}if(!_({type:`foundation`,sourceCard:a[0],target:i,state:this.state})){navigator.vibrate?.(40),this.cancelDrag();return}await this.animateDrop(r),this.applyMove(a[0],o,`foundation`,i,{}),this.cleanupDrag(),this._safeRender(),this.autoMoveToFoundation()}async startAutoMove(){this.isAutoMoving||(this.isAutoMoving=!0,document.body.classList.add(`auto-moving`),await this.autoMoveToFoundation(),this.isAutoMoving=!1,document.body.classList.remove(`auto-moving`))}async autoMoveToFoundation(){this.isAutoMoving&&this.isAutoMoving;let e=!1,t=()=>{for(let e=0;e<this.state.freeCells.length;e++){let t=this.state.freeCells[e];if(!t)continue;let n=this.state.foundations[t.suit];if(_({type:`foundation`,sourceCard:t,target:n,state:this.state}))return{card:t,from:{type:`freecell`,freeCellIndex:e}}}for(let e=0;e<this.state.columns.length;e++){let t=this.state.columns[e];if(t.length===0)continue;let n=t[t.length-1],r=this.state.foundations[n.suit];if(_({type:`foundation`,sourceCard:n,target:r,state:this.state}))return{card:n,from:{type:`column`,columnIndex:e,cardIndex:t.length-1}}}return null},n=async()=>{let r=t();if(!r)return e;e=!0;let{card:i,from:a}=r,o=i.suit,s=this.state.foundations[o];await this._autoFlyCard(i,a,o),this.applyMove(i,a,`foundation`,s,{}),this._safeRender(),T.play(`success`),await new Promise(e=>setTimeout(e,400)),await n()};return await n(),e&&(this._safeRender(),u(this.state)&&T.play(`victory`)),e}getCardOffsetPx(){let e=window.innerWidth,t=24/16;return e>=1536?t=34/16:e>=1280||e>=1040?t=32/16:e>=880?t=30/16:e>=722?t=28/16:e>=568?t=26/16:e>=455&&(t=24/16),t*parseFloat(getComputedStyle(document.documentElement).fontSize)}async animateDrop(e){if(!this.dragEl||!this.dragEl.children.length)return;let t=Array.from(this.dragEl.children),n=this.getCardOffsetPx(),r=e.getBoundingClientRect(),i=r.left+r.width/2-20,a=r.top+r.height/2-10;t.forEach(e=>{e.style.transition=`left 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), top 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)`,e.style.pointerEvents=`none`}),t[0].offsetHeight;for(let e=0;e<t.length;e++){let r=this.dragStackOffsets?.[e]?.offsetX||e*4,o=e*n;t[e].style.left=`${i+r}px`,t[e].style.top=`${a+o}px`}return new Promise(e=>{let n=()=>e(),r=setTimeout(n,150);t[t.length-1].addEventListener(`transitionend`,()=>{clearTimeout(r),n()},{once:!0})})}async _autoFlyCard(e,t,n){let r=document.querySelector(`#drag-layer`);if(!r)return console.warn(` _autoFlyCard: нет drag-layer`),!1;await new Promise(e=>setTimeout(e,30));let i=null;if(t.type===`column`){let n=document.querySelectorAll(`#columns > div`)[t.columnIndex];if(n){let t=n.querySelectorAll(`*`);i=Array.from(t).find(t=>t.__cardId===e.id)}}else if(t.type===`freecell`){let n=document.querySelectorAll(`#free-cells > div`)[t.freeCellIndex];if(n){let t=n.querySelectorAll(`*`);i=Array.from(t).find(t=>t.__cardId===e.id)}}if(!i)return console.warn(`_autoFlyCard: не найден sourceEl для карты ${e.id}`,{from:t,card:e}),!1;let a=document.querySelector(`#foundations > div[data-suit="${n}"]`);if(!a)return console.warn(`_autoFlyCard: не найден targetEl для масти ${n}`),!1;console.log(`_autoFlyCard: старт`,{cardId:e.id,from:t,suit:n,sourceFound:!!i,targetFound:!!a});let o=i.style.opacity,s=i.style.transition;i.style.opacity=`0`,i.style.transition=`opacity 0.15s ease`;let c=this.createSingleDragCard(e,0);c.style.position=`fixed`,c.style.zIndex=`10000`,c.style.pointerEvents=`none`,c.style.transition=`none`,r.appendChild(c);let l=i.getBoundingClientRect();c.style.left=`${l.left}px`,c.style.top=`${l.top}px`,c.style.width=`${l.width}px`,c.style.height=`${l.height}px`,c.offsetHeight;let u=a.getBoundingClientRect(),d=u.left+u.width/2-c.offsetWidth/2,f=u.top+u.height/2-c.offsetHeight/2;return c.style.transition=`left 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), top 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.25s ease`,c.style.left=`${d}px`,c.style.top=`${f}px`,c.style.opacity=`0.7`,await new Promise(e=>{let t=()=>{c.removeEventListener(`transitionend`,t),e()};c.addEventListener(`transitionend`,t,{once:!0}),setTimeout(t,300)}),c.remove(),i.style.opacity=o,i.style.transition=s,console.log(` _autoFlyCard: завершено для ${e.id}`),!0}_safeRender(){let e=document.scrollingElement||document.documentElement,t=e.scrollTop;w(this.state,this),requestAnimationFrame(()=>{e.scrollTop=t,requestAnimationFrame(()=>{Math.abs(e.scrollTop-t)>1&&(e.scrollTop=t)})})}};function D(e){return new Promise(t=>{let{title:n,message:r,confirmText:i,cancelText:a}=e,o=document.createElement(`div`);o.className=`
      fixed inset-0 z-[20000] flex items-center justify-center p-4
      bg-gradient-to-br from-black/35 via-black/45 to-emerald-950/50
      backdrop-blur-md
      animate-in fade-in duration-300
    `,o.innerHTML=`
      <div class="min-w-[20rem] relative bg-gradient-to-b from-white via-gray-50 to-gray-100 rounded-2xl max-w-sm w-full p-6 text-gray-800 shadow-2xl shadow-black/40 border border-white/30 animate-in zoom-in-95 duration-300">

        <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 rounded-t-2xl"></div>
        
        <h3 class="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent mb-3 mt-2">${n}</h3>
        
        <div class="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent mb-4"></div>
        
        <p class="text-gray-600 leading-relaxed mb-8">${r}</p>
        
        <div class="flex gap-3">
          <button id="confirm-cancel" class="cursor-pointer flex-1 py-3 px-4 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all duration-200 border border-gray-200 shadow-sm">
            ${a||`Отмена`}
          </button>
          <button id="confirm-ok" class="cursor-pointer flex-1 py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-600 hover:via-yellow-600 hover:to-amber-700 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 active:scale-95 transition-all duration-200 border border-amber-400/30">
            ${i||`ОК`}
          </button>
        </div>
      </div>
    `,document.body.appendChild(o);let s=e=>{o.remove(),t(e)};o.querySelector(`#confirm-ok`)?.addEventListener(`click`,()=>s(!0)),o.querySelector(`#confirm-cancel`)?.addEventListener(`click`,()=>s(!1)),o.addEventListener(`click`,e=>{e.target===o&&s(!1)})})}function O(){let e=document.documentElement;e.fullscreenElement||e.webkitFullscreenElement||e.msFullscreenElement||(e.requestFullscreen?e.requestFullscreen():e.webkitRequestFullscreen?e.webkitRequestFullscreen():e.msRequestFullscreen&&e.msRequestFullscreen())}function k(){(document.fullscreenElement||document.webkitFullscreenElement||document.msFullscreenElement)&&(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen?document.webkitExitFullscreen():document.msExitFullscreen&&document.msExitFullscreen())}t.addLoadedClass(),t.calcScrollbarWidth(),t.addTouchClass();var{scaleFactor:A,destroy:j}=e({baseSiteWidth:1536,baseFontSize:16});n({breakpoint:1536,designWidth:1536});var M=document.querySelector(`#app`),N=null,P=null,F=null,I=!1;function L(){I=!1,M.innerHTML=`
    <div class="relative min-w-[20rem] min-h-screen flex items-center justify-center p-6 overflow-hidden">
      
      <!-- Декоративные элементы фона (карточные символы) -->
      <div class="absolute inset-0 pointer-events-none opacity-10">
        <div class="absolute top-1/4 left-1/4 text-6xl animate-pulse">♠</div>
        <div class="absolute bottom-1/3 right-1/4 text-6xl animate-pulse delay-300">♥</div>
        <div class="absolute top-1/3 right-1/3 text-6xl animate-pulse delay-500">♣</div>
        <div class="absolute bottom-1/4 left-1/3 text-6xl animate-pulse delay-700">♦</div>
      </div>

      <div class="relative text-center max-w-md w-full">
        
        <!-- Заголовок с эффектом -->
        <div class="relative inline-block mb-6">         
          <div class="relative text-8xl animate-bounce">🃏</div>
        </div>
        
        <h1 class="text-5xl font-bold bg-gradient-to-r from-white via-amber-100 to-white bg-clip-text text-transparent mb-2 drop-shadow-lg">
          Солитер
        </h1>
               
        
        <p class="text-emerald-200/80 text-sm mb-10 leading-relaxed">
        Классический пасьянс <span class="text-emerald-300 font-medium mb-2 tracking-wide">FreeCell Solitaire</span>
          <br>
          <span class="text-emerald-400/90 font-medium">Николь интертеймент :-)</span>
        </p>
                
        <button id="start-game-btn" class="flex items-center justify-center gap-2 cursor-pointer w-full relative group overflow-hidden py-4 px-6 rounded-2xl font-bold text-lg text-black transition-all duration-300 active:scale-95">
          <!-- Градиентный фон + свечение -->
          <div class="absolute inset-0 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 group-hover:from-amber-500 group-hover:via-yellow-600 group-hover:to-amber-700 transition-all duration-300"></div>
          <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          <!-- Тень -->
          <div class="absolute inset-0 shadow-lg shadow-amber-500/40 group-hover:shadow-amber-500/60 transition-shadow duration-300 rounded-2xl"></div>
          <!-- Текст -->
           <svg class="w-6 h-6 drop-shadow-sm text-black">
              <use xlink:href="/games/soliter/icons/sprite/sprite.svg#gamepad"></use>
          </svg>
          <span class="relative flex items-center justify-center gap-2">Начать игру</span>
        </button>
        
        <!-- Кнопка ПРАВИЛА (Glass + Emerald) -->
        <button id="welcome-rules-btn" class="flex items-center justify-center gap-2 cursor-pointer w-full mt-4 relative group py-3 px-6 rounded-xl font-semibold text-emerald-100 transition-all duration-300 active:scale-95 backdrop-blur-sm border border-emerald-400/30">
          <!-- Фон со свечением -->
          <div class="absolute inset-0 bg-gradient-to-r from-emerald-600/20 via-teal-500/10 to-emerald-600/20 group-hover:from-emerald-500/30 group-hover:via-teal-400/20 group-hover:to-emerald-500/30 transition-all duration-300 rounded-xl"></div>
          <!-- Свечение при наведении -->
          <div class="absolute -inset-0.5 bg-gradient-to-r from-emerald-400/0 via-emerald-400/30 to-emerald-400/0 opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 rounded-xl"></div>
          <!-- Текст -->
          
          <svg class="w-6 h-6 drop-shadow-sm">
              <use xlink:href="/games/soliter/icons/sprite/sprite.svg#rules"></use>
          </svg>
          <span class="relative flex items-center justify-center gap-2">Правила</span>
        </button>
        
      </div>

      <!-- Кнопка НАЗАД (улучшенная) -->
      <a href="https://ecomsys.ru" class="cursor-pointer fixed top-4 sm:top-8 left-2.5 sm:left-8 w-[5rem] h-[5rem]
                  rounded-full flex items-center justify-center 
                  bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-md 
                  border border-white/30 shadow-lg shadow-black/20
                  hover:from-white/30 hover:to-white/20 hover:scale-105 hover:shadow-xl hover:shadow-black/30
                  text-white hover:text-amber-200 transition-all duration-300 active:scale-95">
          <svg class="w-[3.4375rem] h-[3.4375rem] drop-shadow-sm">
              <use xlink:href="/games/soliter/icons/sprite/sprite.svg#back"></use>
          </svg>
      </a>
      
    </div>
  `,document.getElementById(`start-game-btn`)?.addEventListener(`click`,()=>{O(),R()}),document.getElementById(`welcome-rules-btn`)?.addEventListener(`click`,()=>{window.location.href=`rules.html`})}function R(){I||(I=!0,V(),z(),H(),K())}function z(){let e=document.querySelector(`#drag-layer`);e&&(e.innerHTML=``);let t=o(a());P=s(),c(P,t),N?(N.state=P,N.dragging=null,N.cleanupDrag()):N=new E(P),w(P,N),setTimeout(()=>{N&&N.startAutoMove()},100)}function B(){z()}function V(){M.innerHTML=`
    <main class="relative h-full text-white">   

      <div class="container mx-auto px-8 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-3 sm:pt-4 md:pt-6">
        
        <!-- TOP AREA -->
        <div class="flex flex-col-reverse mob:flex-row justify-between items-start gap-0 sm:gap-3 md:gap-4 lg:gap-5 mb-1 sm:mb-5 md:mb-6 lg:mb-8">
          <div id="free-cells" class="mx-auto mob:mx-[initial] flex justify-between gap-y-1 sm:gap-1.5 md:gap-2 lg:gap-2.5"></div>
          <div id="foundations" class="mx-auto mob:mx-[initial] flex justify-between gap-y-1 sm:gap-1.5 md:gap-2 lg:gap-2.5"></div>
        </div>

        <!-- COLUMNS -->
        <div id="columns" class="grid grid-cols-4 mob:grid-cols-8 gap-1.5 sm:gap-2 md:gap-2.5 lg:gap-3"></div>

      </div>
      <div id="drag-layer" class="fixed top-0 left-0 w-full h-full pointer-events-none"></div>

      <!-- КНОПКИ -->
      <button id="rules-link" title="Правила игры" class="cursor-pointer fixed right-2 top-2 mob:right-4 mob:top-[initial] mob:bottom-4 bg-white/20 hover:bg-white/30 rounded-full p-2 mob:p-3 backdrop-blur-sm transition z-50">
        <svg class="w-7 h-7 mob:h-8 mob:w-8  text-amber-500 hover:text-amber-400 transition active:scale-95">
          <use href="/games/soliter/icons/sprite/sprite.svg#list"/>
        </svg>
      </button>
      
      <button id="new-game-btn" title="Новая игра" class="cursor-pointer fixed left-2 top-2 mob:left-4 mob:top-[initial] mob:bottom-4 bg-white/20 hover:bg-white/30 rounded-full p-2 mob:p-3 backdrop-blur-sm transition z-50">
        <svg class="w-7 h-7 mob:h-8 mob:w-8 text-amber-500 hover:text-amber-400 hover:text-yellow-500 transition active:scale-95">
          <use href="/games/soliter/icons/sprite/sprite.svg#refresh"/>
        </svg>
      </button>
    </main>
  `,document.getElementById(`rules-link`)?.addEventListener(`click`,async()=>{await D({title:`Главное меню`,message:`Вернуться в главное меню? Текущий прогресс будет потерян.`,confirmText:`Да, в меню`,cancelText:`Отмена`})&&(I=!1,k(),L())}),document.getElementById(`new-game-btn`)?.addEventListener(`click`,q)}async function H(){await T.loadSound(`place`,`/games/soliter/sounds/place.mp3`),await T.loadSound(`success`,`/games/soliter/sounds/success.mp3`),await T.loadSound(`victory`,`/games/soliter/sounds/victory.mp3`)}function U(e){if(!N?.dragging||e.touches&&e.touches.length>1)return;let t,n;e.touches?(t=e.touches[0].clientX,n=e.touches[0].clientY,e.preventDefault()):(t=e.clientX,n=e.clientY),N.moveDragElement(t,n)}function W(e){if(N&&(N.isVerticalDrag=!1),!N?.dragging)return;let t,n;if(e.changedTouches&&e.changedTouches.length>0)t=e.changedTouches[0].clientX,n=e.changedTouches[0].clientY;else if(e.changedTouches&&e.changedTouches.length===0){N.cancelDrag();return}else t=e.clientX,n=e.clientY;let r=document.elementsFromPoint(t,n),i=null;for(let e of r){if(e.id===`columns`||e.closest(`#columns`)){let t=e.closest(`#columns > div`);if(t){i={type:`column`,index:Array.from(document.querySelector(`#columns`).children).indexOf(t)};break}}if(e.id===`free-cells`||e.closest(`#free-cells`)){let t=e.closest(`#free-cells > div`);if(t){i={type:`freecell`,index:Array.from(document.querySelector(`#free-cells`).children).indexOf(t)};break}}if(e.id===`foundations`||e.closest(`#foundations`)){let t=e.closest(`#foundations > div`);if(t){i={type:`foundation`,suit:[`hearts`,`diamonds`,`clubs`,`spades`][Array.from(document.querySelector(`#foundations`).children).indexOf(t)]};break}}}if(i)switch(i.type){case`column`:N.dropToColumn(i.index);break;case`freecell`:N.dropToFreeCell(i.index);break;case`foundation`:N.dropToFoundation(i.suit);break}else N.cancelDrag()}function G(){clearTimeout(F),F=setTimeout(()=>{P&&N&&I&&w(P,N)},100)}function K(){document.addEventListener(`mousemove`,U),document.addEventListener(`touchmove`,U,{passive:!1}),document.addEventListener(`mouseup`,W),document.addEventListener(`touchend`,W),document.addEventListener(`touchcancel`,W),window.addEventListener(`resize`,G)}async function q(){await D({title:`Новая игра`,message:`Начать новую игру? Текущий прогресс будет потерян.`,confirmText:`Да, начать`,cancelText:`Отмена`})&&(O(),B())}L();