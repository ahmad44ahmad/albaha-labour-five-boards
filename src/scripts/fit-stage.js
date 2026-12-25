/* fit-stage */
(function(){
 var W=1560,H=900,Q='screen and (max-width:1023px), screen and (orientation:portrait), screen and (max-height:500px) and (pointer:coarse)';
 function fit(){
  var r=document.documentElement,b=document.body;if(!b)return;
  if(matchMedia(Q).matches||!innerWidth||!innerHeight){r.classList.remove('fit','tall');b.style.transform='';window.__K=1;return}
  r.classList.add('fit');
  var w=innerWidth,k=Math.min(w/W,innerHeight/H),y=(innerHeight-H*k)/2;
  // under 0.8 the words are too small to read: a window that is short, not narrow, gives the stage its width, up to 0.9, and scrolls down a little
  r.classList.toggle('tall',k<.8);
  if(k<.8){var v=r.clientWidth /* without the scrollbar */,t=Math.min(v/W,.9);if(t>k+.02 /* or it is not worth a scroll */){w=v;k=t;y=0}else r.classList.remove('tall')}
  var x=(w-W*k)/2;
  b.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';window.__K=k;
 }
 fit();
 var t=document.getElementById('tip');if(t)document.documentElement.appendChild(t);
 addEventListener('resize',fit);
})();
