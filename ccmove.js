/* MAHMOUD STUDY: move the control-center block off the home page into its own section (reachable from the ☰ menu) */
(function(){
  try{
    var KEY='mscc-moved';
    function build(){
      var home=document.getElementById('home');
      var cc=document.getElementById('msCC');
      if(!home||!cc) return false;
      var page=document.getElementById('cc');
      if(!page){
        page=document.createElement('section');
        page.id='cc';
        page.className='page';
        var main=document.querySelector('main')||home.parentNode;
        var foot=main.querySelector('.footer')||document.querySelector('.footer');
        if(foot&&foot.parentNode===main){ main.insertBefore(page, foot); } else { main.appendChild(page); }
      }
      if(cc.parentNode!==page){ page.appendChild(cc); }
      /* keep the key entries first on the home page */
      var secs=document.getElementById('msSections');
      if(secs && secs.parentNode===home && home.firstElementChild!==secs){ home.insertBefore(secs, home.firstElementChild); }
      addNav();
      return true;
    }
    function addNav(){
      var nav=document.getElementById('msNavP');
      if(!nav||nav.querySelector('[data-cc="1"]')) return;
      var first=nav.querySelector('.it');
      var item=document.createElement('div');
      item.className='it'; item.setAttribute('role','button'); item.setAttribute('tabindex','0'); item.setAttribute('data-cc','1');
      item.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h7v6H4zM13 5h7v3h-7zM13 10h7v9h-7zM4 13h7v6H4z"></path></svg></span><span>مركز التحكم</span>';
      function open(){ try{ window.go('cc'); }catch(e){} var x=document.getElementById('msNavX'); if(x) x.click(); }
      item.addEventListener('click',open);
      item.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
      if(first && first.parentNode===nav) nav.insertBefore(item, first.nextSibling); else nav.appendChild(item);
    }
    function guard(){
      var page=document.getElementById('cc');
      var cc=document.getElementById('msCC');
      if(page&&cc&&cc.parentNode!==page) page.appendChild(cc);
    }
    function start(){
      if(!build()){ var n=0; var t=setInterval(function(){ if(build()||++n>60) clearInterval(t); },500); }
      try{
        new MutationObserver(function(){ guard(); }).observe(document.body,{childList:true,subtree:true});
      }catch(e){}
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
  }catch(e){}
})();
