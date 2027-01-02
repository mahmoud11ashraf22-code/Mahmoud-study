/* MAHMOUD STUDY — video library hygiene (2027-01-02, v2)
   Hides non-baccalaureate (3rd-secondary / prep / 1st-secondary) and dead videos
   from every library view, and keeps every visible count honest (subject chips,
   library counter, "showing X of Y"). Nothing is deleted: the rows stay in the
   database and removing an id from HIDE brings the video back. */
(function(){
  if(window.MS_VIDEO_FILTER_ON) return; window.MS_VIDEO_FILTER_ON=1;
  var HIDE=new Set("-H-Rx05LEPI,-IPs7ixSfY0,-PVVQEQ5Co8,01zzhF_7xJA,0AZnGV5nJ6k,0YuBtHi0FSI,0ljAkLUWpto,1JpzcMhQ-Is,1YTJrJ3yYMI,1q2PcDpMIAY,1uGlA3Vtwt8,1vlyV1dzULQ,20sxfzcW2Rc,2Q0aYAHjlzk,2rlO8bjxPDA,3AkubuXfD9I,3zGESJWdcM8,4AvXoi4HKmE,4Kr5Ca-TnPU,4gbzNLv-N50,4t0XzsubO6I,5IjBQ7CF83M,5oOouFJCErY,6TbPMObAmoA,6vv7Ia4X2MM,6wmq4Pf3lmw,7TMZz9PVY3o,7XtKHiUw9Mo,7kxC4kmWcX8,7wuOrvK0JK0,8CF9AZXcrII,8TXueQuvpnE,8WrNQskbOQ8,9RI4HASxmco,9p8ED692t6M,AKJ_KU7Wcsc,ARvZz865lKs,AXoYBpOC0Ss,Ac8btHMwI48,AepBQAsIUvM,BwqnqKPLtK4,BxBzprjzB1s,CAe0JaI79m0,CSxkodIwURs,CXlwSKmNwic,Cr41Ddbin2E,Cx5cui-A20Y,DKbO3IiLTSE,DUilTAB_5Ik,D_lKmFGqLaI,Dg0ZsYLRfGU,DuUd6O0jdfs,E3iPh5mCxXE,E4VF3yDjckk,EAOnPVZjq1w,EdWxFJ4nKlk,EgVElLdzK50,EjhU3BDiU9I,FP-oobMaw88,FVU0QMvs2pA,G48KWt-5ko4,GAOEbeIcKHw,GKPv6e4QmKw,GKsvq3TkC9s,H208YEQjaWo,H6SZHUbcwBk,H931POabkCE,Hdb6Yj71zGQ,HpOKxlQ90r8,I4eT8w4TW6M,IHD7RXBDVoI,IJXjgT4o110,ITZJl3QadtI,Jb2eWe11qpU,Jpp-u4nZmWo,JtbysNcAuhc,LFaWRscCae8,LFr0dx3dVXE,M57QQGj-dQc,MK39y-Rpzeo,MVI2xhZTCYg,MlsrmPtBRbw,NVal9ifNvtE,NX0KKlt1e2Y,ODf3eU_43M0,OIoSxUp2Dhc,PBjUXneHCPY,PCeGnzac16o,PUNIj9TyRZ0,Q84rJxDZeQc,QTywd7l0toM,QaVFmNk1xDc,QvZVkxPLVRM,RX6kVr0sXdA,RYrCtkRPEJc,Rf2J38GSLaI,Rn8D5U6s3pw,SCW3dcAeUUE,SNRVrh-mA6g,Sqien1u1C0s,T4CoyKMjFy4,T5vwAu06RNo,TBLnSiIqjYs,UF9hhhl5Sxk,UM1HeLStQJw,UcmE8HENY64,VPd6xFPTGq8,Ve-XK6nq6WQ,WKzFwRv0zVs,Wj7-NYnh14U,WqLpujnCNh0,X-PvjJU9lgk,XHFDSs0PpRg,XPPTR3iHWaE,XWJO5-VJXjI,Y8Q_A9Jyusc,YQk-0y4d2Yw,YTUF_-qcx1Y,YjZbYEYWvxc,Z0HwQvT8onQ,Z9R5vqFfEpk,ZL0lnsTPnJs,Zjj7TetPcBw,ZswzB-_5S4g,_1ABGnpGrgI,_VM_tF6sKwY,_fmxcNMppG8,aAxXhdSd81g,aQ_oVILlAbU,ahROO6vek_Y,amcwWVoUEsE,buOidWbvRdU,c4-9s1Erjo0,cD6ELK1MGu4,cGYQhBYV--g,cM5o4XBZXDg,cR4LaERZq88,cdMWY59QQ0Y,crxVzYmnM_w,dJN8mDQip_E,eOYDPMJmRlw,eP20Uj74LJ8,ehH0xqCYKxY,fFAxVctUWRc,fVQ_NmZ__kQ,fX5WRkR04qY,fgFo_MzVPZY,flTt8ocPNYE,foRLGCtFYrw,foyuYwybja0,g6tLxXyuB9Y,h6-KJWdF18A,hAaTwwIsFU4,hGYajixR0GI,hNFshTdMf-M,hb9fkz7GVjg,htOz0fSnC6g,hvd7-mPA1WA,ihaQXXzSzYM,ixTeha9-I6o,jVr5m8fcHBE,jgAKypoC6oQ,kDj8q08zMzs,kGVgfA5VMks,kH3hjk8Px-c,kT3jhik8J_Q,kepWBvfN5_o,kmQ5FmGYnCU,kuu732Ruvrw,kv_vflgsH8U,lCi1o2_8QE0,la9hv5xHl7k,lzmfReWVjEM,mlvezMDlhIk,mm457kkVYwc,n-COZRNEJ4U,nOSf-iQ_CUY,ngqLE6CYI9A,nndGCky-k9s,nopYDYo2T3M,oB91irMvp5c,og9-g-NkS4c,oxNcdpel-Vc,pID0aIHT8Uc,pQeVeMqe9uU,qTpt9YGC0Xc,qn149yLd_KA,rTveiSVdXgI,rbXWp_SHx2w,sfPu3TSchXI,sgzImwa7Hg0,tDnMmDXTBHU,uEGdAELofic,v1e1v01pxrw,vX9Im0X5ZSA,vfJmo12BTz8,vtPjxeSaxTE,wHEOLVUPZ1Q,wIk5R2xrqHY,wp7pp7lkRkM,x9-sbPhUMJA,xY8YmpCf1mw,xp3tRYYXFqc,yPyrEIwpODU,yynezMA_LH8,zFzv_yiAC4c,zJIq1Izu3_U,zp3mYca8ITI".split(','));
  var SUBJ={"فلسفة": 11, "محاسبة": 1, "اللغة العربية": 60, "إنجليزي": 50, "علم النفس والاجتماع": 3, "رياضيات": 18, "تاريخ": 25, "كيمياء": 9, "أحياء": 16, "علوم": 6, "جيولوجيا وجغرافيا": 6, "مراجعة عامة": 3};                 /* hidden per subject */
  var TOTAL_ALL=1332, HIDDEN_ALL=208, VISIBLE_ALL=1124;
  function vid(h){var m=String(h||'').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);return m?m[1]:'';}
  function cardOf(a){return a.closest('.item,.card,.vid,.video,li')||a.parentElement;}
  function hideVideos(){
    var n=0;
    document.querySelectorAll('a[href*="youtu"]').forEach(function(a){
      var id=vid(a.getAttribute('href'));
      if(!id||!HIDE.has(id))return;
      var c=cardOf(a);
      if(c&&c.style.display!=='none'){c.style.display='none';c.setAttribute('data-hidden','off-curriculum');n++;}
    });
    return n;
  }
  function num(x){return Number(String(x).replace(/[^0-9]/g,''))||0;}
  function activeChip(){
    var el=document.querySelector('#videos .sm-chip.on, #videos .chip.on, #videos [data-subj].on');
    return el?(el.textContent||'').trim():'';
  }
  function fixCounts(){
    /* subject chips: "تاريخ (44)" -> 44 - hidden */
    document.querySelectorAll('#videos button, #videos .sm-chip, #videos .chip').forEach(function(b){
      var t=(b.textContent||'').trim();
      var m=t.match(/^(.*?)\s*\((\d+)\)$/);
      if(!m)return;
      var name=m[1].trim(), n=Number(m[2]);
      if(SUBJ[name]&&!b.hasAttribute('data-adj')){b.textContent=name+' ('+(n-SUBJ[name])+')';b.setAttribute('data-adj','1');}
    });
    /* library counters on the home page and the videos header */
    document.querySelectorAll('b,span,strong,small,div').forEach(function(e){
      if(e.children.length)return;
      var t=(e.textContent||'').trim();
      if(/فيديو/.test(t)&&/1,?332|1332/.test(t)){e.textContent=t.replace(/1,?332|1332/,'1,124');}
    });
    /* "بتشوف X من Y" */
    document.querySelectorAll('#videos *').forEach(function(e){
      if(e.children.length)return;
      var t=(e.textContent||'').trim();
      var m=t.match(/بتشوف\s*(\d+)\s*من\s*(\d+)/);
      if(!m||e.hasAttribute('data-adj2'))return;
      var shown=Number(m[1]), total=Number(m[2]);
      var act=activeChip(), cut=HIDDEN_ALL;
      Object.keys(SUBJ).forEach(function(k){if(act&&act.indexOf(k)===0)cut=SUBJ[k];});
      e.textContent=t.replace(/من\s*\d+/, 'من '+(total-cut));
      e.setAttribute('data-adj2','1');
    });
  }
  function run(){ hideVideos(); fixCounts(); }
  function boot(){
    run();
    var t=null;
    try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,120);}).observe(document.body,{childList:true,subtree:true});}catch(e){}
    setInterval(run,1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
