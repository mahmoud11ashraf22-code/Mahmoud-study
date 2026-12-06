/* MAHMOUD STUDY — Royal Purple theme controller (v2)
   Keeps the app's existing day/night switch, remembers the choice, and adds a
   readability guard that keeps every label legible in both modes.
   No layout, data, auth or feature behaviour is touched. */
(function () {
  'use strict';
  var KEY = 'mahmoud_day_theme';

  function isDay() {
    return document.body.classList.contains('day-theme');
  }

  function syncLabel() {
    var b = document.getElementById('dayNightToggle');
    if (!b) return;
    var day = isDay();
    b.textContent = day ? '🌙 وضع داكن' : '☀️ وضع فاتح';
    b.setAttribute('aria-label', day ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح');
    b.setAttribute('title', b.getAttribute('aria-label'));
    document.documentElement.style.colorScheme = day ? 'light' : 'dark';
  }

  function save(day) {
    try { localStorage.setItem(KEY, day ? 'day' : 'night'); } catch (e) {}
  }

  function srgb(c) {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function lum(rgb) {
    return 0.2126 * srgb(rgb[0]) + 0.7152 * srgb(rgb[1]) + 0.0722 * srgb(rgb[2]);
  }
  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function parseColor(s) {
    if (!s) return null;
    var m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(',').map(parseFloat);
    return { rgb: [p[0], p[1], p[2]], a: p.length > 3 ? p[3] : 1 };
  }
  function firstGradientColor(s) {
    if (!s || s === 'none') return null;
    var m = s.match(/rgba?\([^)]+\)/g);
    if (!m) return null;
    return parseColor(m[0]);
  }
  function bgOf(el) {
    var n = el, depth = 0;
    while (n && n !== document.documentElement && depth < 14) {
      var cs = getComputedStyle(n);
      var c = parseColor(cs.backgroundColor);
      if (!(c && c.a > 0.5)) {
        var g = firstGradientColor(cs.backgroundImage);
        c = (g && g.a > 0.5) ? g : null;
      }
      if (c) return c.rgb;
      n = n.parentElement;
      depth++;
    }
    return isDay() ? [247, 244, 255] : [22, 13, 43];
  }
  function opacityOf(el) {
    var o = 1, n = el, depth = 0;
    while (n && n !== document.documentElement && depth < 14) {
      var v = parseFloat(getComputedStyle(n).opacity);
      if (!isNaN(v)) o *= v;
      n = n.parentElement;
      depth++;
    }
    return o;
  }

  var WHITE = [255, 255, 255];
  var INK = [26, 16, 44];

  function fixOne(el) {
    if (el.nodeType !== 1 || el.closest('svg')) return;
    var hasText = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.replace(/\s+/g, '').length > 1) { hasText = true; break; }
    }
    if (!hasText) return;
    if (el.getAttribute('data-rp-fixed')) return;
    if (!el.getClientRects().length) return;

    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    var fg = parseColor(cs.color);
    if (!fg) return;
    if (fg.a < 0.2) return;

    var op = opacityOf(el);
    if (op < 0.2) return;

    var bg = bgOf(el);
    var a = fg.a * op;
    var blend = [
      fg.rgb[0] * a + bg[0] * (1 - a),
      fg.rgb[1] * a + bg[1] * (1 - a),
      fg.rgb[2] * a + bg[2] * (1 - a)
    ];

    var size = parseFloat(cs.fontSize) || 14;
    var bold = (parseInt(cs.fontWeight, 10) || 400) >= 700;
    var need = (size >= 22 || (size >= 18 && bold)) ? 3.0 : 4.5;

    if (ratio(blend, bg) >= need) return;

    var target = ratio(WHITE, bg) >= ratio(INK, bg) ? WHITE : INK;
    if (ratio(target, bg) < 3.0) return;
    el.style.setProperty('color', 'rgb(' + target.join(',') + ')', 'important');
    el.setAttribute('data-rp-fixed', '1');
  }

  function scan(root) {
    var scope = (root && root.querySelectorAll) ? root : document.body;
    var els = scope.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      try { fixOne(els[i]); } catch (e) {}
    }
    try { fixOne(scope); } catch (e) {}
  }

  var timer = null;
  function scheduleScan() {
    clearTimeout(timer);
    timer = setTimeout(function () { scan(document.body); }, 350);
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'day') document.body.classList.add('day-theme');
    else if (saved === 'night') document.body.classList.remove('day-theme');

    syncLabel();

    var b = document.getElementById('dayNightToggle');
    if (b && !b.__rpBound) {
      b.__rpBound = true;
      b.addEventListener('click', function () {
        setTimeout(function () {
          save(isDay());
          syncLabel();
          document.querySelectorAll('[data-rp-fixed]').forEach(function (el) {
            el.style.removeProperty('color');
            el.removeAttribute('data-rp-fixed');
          });
          scheduleScan();
        }, 60);
      });
    }

    try {
      new MutationObserver(function () {
        save(isDay());
        syncLabel();
        scheduleScan();
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}

    try {
      new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    scheduleScan();
    setTimeout(function () { scan(document.body); }, 1200);
    setTimeout(function () { scan(document.body); }, 2600);
    window.addEventListener('load', scheduleScan);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* v3: second pass — composites translucent glass layers so labels on
   tinted surfaces get a readable colour too. */
(function () {
  "use strict";
  var WHITE = [255,255,255], INK = [26,16,44];
  function s(c){c=c/255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
  function L(rgb){return 0.2126*s(rgb[0])+0.7152*s(rgb[1])+0.0722*s(rgb[2]);}
  function R(a,b){var x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
  function pc(v){var m=v&&v.match(/rgba?(([^)]+))/);if(!m)return null;var p=m[1].split(",").map(parseFloat);return {rgb:[p[0],p[1],p[2]],a:p.length>3?p[3]:1};}
  function gc(v){var m=v&&v.match(/rgba?([^)]+)/);return m?pc(m[0]):null;}
  function isDay(){return document.body.classList.contains("day-theme");}
  function bgOf(el){
    var layers=[],n=el,d=0;
    while(n&&n!==document.documentElement&&d<16){
      var cs=getComputedStyle(n);var c=pc(cs.backgroundColor);
      if(!(c&&c.a>0)){var g=gc(cs.backgroundImage);if(g&&g.a>0)c=g;}
      if(c&&c.a>0){layers.push(c);if(c.a>=0.99)break;}
      n=n.parentElement;d++;
    }
    var out=isDay()?[247,244,255]:[22,13,43];
    for(var i=layers.length-1;i>=0;i--){
      var A=layers[i],o=[];
      for(var k=0;k<3;k++){o.push(A.rgb[k]*A.a+out[k]*(1-A.a));}
      out=o;
    }
    return out;
  }
  function opOf(el){var o=1,n=el,d=0;while(n&&n!==document.documentElement&&d<16){var v=parseFloat(getComputedStyle(n).opacity);if(!isNaN(v))o*=v;n=n.parentElement;d++;}return o;}
  function fix(el){
    if(el.nodeType!==1||el.closest("svg"))return;
    var has=false;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&n.textContent.replace(/\s+/g,"").length>1){has=true;break;}}
    if(!has)return;
    if(el.getAttribute("data-rp2"))return;
    if(!el.getClientRects().length)return;
    var cs=getComputedStyle(el);
    if(cs.visibility==="hidden"||cs.display==="none")return;
    var fg=pc(cs.color);if(!fg||fg.a<0.2)return;
    var op=opOf(el);if(op<0.2)return;
    var bg=bgOf(el),a=fg.a*op,b=[0,0,0];
    for(var k=0;k<3;k++){b[k]=fg.rgb[k]*a+bg[k]*(1-a);}
    var size=parseFloat(cs.fontSize)||14,bold=(parseInt(cs.fontWeight,10)||400)>=700;
    var need=(size>=22||(size>=18&&bold))?3.0:4.5;
    if(R(b,bg)>=need)return;
    var t=R(WHITE,bg)>=R(INK,bg)?WHITE:INK;
    if(R(t,bg)<3.0)return;
    el.style.setProperty("color","rgb("+t.join(",")+")","important");
    el.setAttribute("data-rp2","1");
  }
  function scan(){var els=document.body.querySelectorAll("*");for(var i=0;i<els.length;i++){try{fix(els[i]);}catch(e){}}}
  function reset(){var f=document.querySelectorAll("[data-rp2]");for(var i=0;i<f.length;i++){f[i].style.removeProperty("color");f[i].removeAttribute("data-rp2");}}
  document.addEventListener("click",function(){setTimeout(function(){reset();scan();},120);},true);
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",scan);}else{scan();}
  setTimeout(scan,900);setTimeout(scan,2200);setTimeout(scan,4000);
  setInterval(scan,4000);
})();
