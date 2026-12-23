/* Gökada çekirdeği: ilerleme, ödül kilitleri, gün/gece ve sahnenin gerektiğinde yüklenmesi.
   Bu dosya küçüktür ve her açılışta yüklenir; three.js içeren sahne.js yalnızca görünüm seçilince iner. */
(function(){
"use strict";
var KEY="dd-gokada";   /* "dd-" ön eki: uygulamanın yedeğine dahil olur */

/* Kaçıncı dakikada yeni bir olay açılacağı (toplam odak süresi). İstediğin gibi değiştir. */
var ESIK=[10,25,45,75,110,150,200,260,330,420,510,600,720,860,1020,1200,1400,1650,1950,2300];

/* Sıra önemlidir: açılma anında gündüzse gündüz listesinden, geceyse gece listesinden sıradaki gelir. */
var OLAY=[
 {id:"kiraz",   g:0,ad:"Kiraz ağacı",      once:"Bir serçe, gagasında bir tohumla geliyor…",  sonra:"Adanın ilk ağacı çiçek açtı."},
 {id:"kedi",    g:0,ad:"Pamuk",            once:"Küçük bir bulut kıyıya yanaşıyor…",          sonra:"Pamuk artık yanında uyuklayacak."},
 {id:"defne",   g:0,ad:"Defne",            once:"Uzaktan bir balon süzülüyor…",               sonra:"Defne kitabını açıp adaya yerleşti."},
 {id:"cicek",   g:0,ad:"Çiçek dalgası",    once:"Bir kelebek çimlerin üstünde dolaşıyor…",    sonra:"Geçtiği her yerde çiçekler açtı."},
 {id:"golet",   g:0,ad:"Gölet ve şelale",  once:"Tek bir yağmur bulutu yaklaşıyor…",          sonra:"Gölet doldu, sular aşağıya dökülüyor."},
 {id:"ev",      g:0,ad:"Çalışma evi",      once:"Aşağıdan tahtalar yükselmeye başladı…",      sonra:"Artık adada bir evin var."},
 {id:"mert",    g:0,ad:"Mert ve uçurtma",  once:"Kocaman bir kâğıt uçak geliyor…",            sonra:"Mert uçurtmasını rüzgâra bıraktı."},
 {id:"degirmen",g:0,ad:"Yel değirmeni",    once:"Rüzgâr taşları üst üste diziyor…",           sonra:"Değirmen dönmeye başladı."},
 {id:"adacik",  g:0,ad:"Kardeş adacık",    once:"Sislerin arasından bir şey yaklaşıyor…",     sonra:"Küçük bir adacık köprüyle bağlandı."},
 {id:"balina",  g:0,ad:"Gök balinası",     once:"Bulut denizi kabarıyor…",                    sonra:"Gök balinası artık adanı koruyor."},

 {id:"yildiz",  g:1,ad:"Düşen yıldız",     once:"Gökte bir yıldız yerinden oynadı…",          sonra:"Yıldız adana düştü ve ışığı sönmedi."},
 {id:"ates",    g:1,ad:"Kamp ateşi",       once:"Odunlar bir araya toplanıyor…",              sonra:"Gökten inen bir kıvılcım ateşi yaktı."},
 {id:"bocek",   g:1,ad:"Ateş böcekleri",   once:"Çimlerin içinde bir kıpırtı var…",           sonra:"Ateş böcekleri uyandı."},
 {id:"aras",    g:1,ad:"Gözlemci Aras",    once:"Ay ışığından bir yol uzanıyor…",             sonra:"Aras teleskobunu kurdu, yıldız sayıyor."},
 {id:"fener",   g:1,ad:"Dilek fenerleri",  once:"Aşağıdaki köyden ışıklar yükseliyor…",       sonra:"Fenerlerin ipi adanın üstüne gerildi."},
 {id:"mantar",  g:1,ad:"Işıklı mantarlar", once:"Toprak hafifçe parlıyor…",                   sonra:"Mantarlar geceyi aydınlatıyor."},
 {id:"baykus",  g:1,ad:"Baykuş Bilge",     once:"Ayın önünden bir gölge geçti…",              sonra:"Bilge nöbet yerine kondu."},
 {id:"takim",   g:1,ad:"Kedi takımyıldızı",once:"Yıldızlar birbirine doğru çekiliyor…",       sonra:"Gökte yeni bir takımyıldız var."},
 {id:"kuzey",   g:1,ad:"Kutup ışıkları",   once:"Ufuk yeşile çalmaya başladı…",               sonra:"Işıklar kaldı; gündüzleri gökkuşağı olur."},
 {id:"denizana",g:1,ad:"Ay denizanaları",  once:"Ay'dan küçük ışıklar kopuyor…",              sonra:"Denizanaları adanın çevresinde süzülüyor."}
];
var BY={};OLAY.forEach(function(o){BY[o.id]=o});

function oku(){var s;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!s||typeof s!=="object")s={};
  s.sn=s.sn>0?+s.sn:0;s.acik=Array.isArray(s.acik)?s.acik.filter(function(x){return x&&BY[x.id]}):[];
  s.izlendi=Math.max(0,Math.min(s.acik.length,s.izlendi|0));return s}
var S=oku(),sonKayit=0;
function yaz(){sonKayit=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* güneşin doğuş / batış saati (Türkiye enlemi için yaklaşık) */
function gunes(d){
  var gun=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),dec=-23.44*Math.cos(2*Math.PI*(gun+10)/365)*Math.PI/180,
      y=Math.acos(-Math.tan(39*Math.PI/180)*Math.tan(dec))*12/Math.PI+.07;
  return[12.8-y,12.8+y];
}
function saat(d){return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600}
function geceMi(d){d=d||new Date();var g=gunes(d),h=saat(d);return h<g[0]||h>=g[1]}

function siradaki(gece){
  var var_={},i,o;S.acik.forEach(function(a){var_[a.id]=1});
  for(i=0;i<OLAY.length;i++){o=OLAY[i];if(!var_[o.id]&&!!o.g===gece)return o}
  for(i=0;i<OLAY.length;i++)if(!var_[OLAY[i].id])return OLAY[i];   /* o zamanın listesi bittiyse diğerinden */
  return null;
}
/* Süre sayaçları gerçekten çalışırken uygulama bunu çağırır (elle eklenen süre sayılmaz). */
function say(sn){
  if(!(sn>0)||sn>43200)return;
  S.sn+=sn;var yeni=false,o,g=geceMi();
  while(S.acik.length<OLAY.length&&S.sn>=ESIK[S.acik.length]*60){
    o=siradaki(g);if(!o)break;S.acik.push({id:o.id,t:Date.now(),gece:g});yeni=true;
  }
  if(yeni||Date.now()-sonKayit>5000)yaz();
}
addEventListener("pagehide",yaz);
document.addEventListener("visibilitychange",function(){if(document.hidden)yaz()});

window.Gokada={
  say:say,OLAY:OLAY,ESIK:ESIK,BY:BY,gunes:gunes,geceMi:geceMi,siradaki:siradaki,
  durum:function(){return S},
  izlendi:function(n){if(n>S.izlendi){S.izlendi=Math.min(n,S.acik.length);yaz()}},
  sifirla:function(){S={sn:0,acik:[],izlendi:0};yaz();window.GokadaSahne&&window.GokadaSahne.yenile()}
};

/* ---- görünüm bağlantısı ---- */
var BASE=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,""),yukleniyor=false;
function yukle(){
  if(yukleniyor||window.GokadaSahne)return;yukleniyor=true;
  var s=document.createElement("script");s.src=BASE+"sahne.js";
  s.onerror=function(){yukleniyor=false;s.remove()};document.head.appendChild(s);
}
setInterval(function(){
  var app=document.querySelector(".app"),t=document.getElementById("v-timer"),v=document.getElementById("vzp");
  if(!app||!t)return;
  var on=document.documentElement.classList.contains("vz-gokada")&&t.classList.contains("on"),sec=!!v&&v.classList.contains("on");
  if(app.classList.contains("ada-on")!==on)app.classList.toggle("ada-on",on);
  if(on||sec)yukle();
},200);
})();
