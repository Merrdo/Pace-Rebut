/* Gökada sahnesi: gökyüzü, ada, gün/gece, kamera, olay yönetmeni ve arayüz. */
import * as THREE from "three";
import {V,kis,ara,yum,cik,yay,rastgele,mat,G,insan,hale,haleDoku,tozlar,kurEsya} from "./esyalar.js";

const Go=window.Gokada,app=document.querySelector(".app");
const lerp=THREE.MathUtils.lerp;

/* ================= çizici ================= */
const cv=document.createElement("canvas");cv.id="gokada";cv.setAttribute("aria-hidden","true");
let ren;
try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(e){console.warn("Gökada: WebGL açılamadı",e)}
if(ren){
app.insertBefore(cv,app.firstChild);
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
ren.toneMapping=THREE.ACESFilmicToneMapping;
const sahne=new THREE.Scene(),kam=new THREE.PerspectiveCamera(26,1,.5,200);sahne.add(kam);
sahne.fog=new THREE.Fog("#000",34,80);

/* ================= gökyüzü ================= */
const U={R:{value:new THREE.Vector2(1,1)},T:{value:0},N:{value:0},A:{value:0},Y:{value:0},UST:{value:new THREE.Color()},ORTA:{value:new THREE.Color()},ALT:{value:new THREE.Color()},
  GP:{value:new THREE.Vector2(.8,.8)},GR:{value:new THREE.Color()}};
const gokyuzu=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthWrite:false,depthTest:false,fog:false,
vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
fragmentShader:`
uniform vec2 R,GP;uniform float T,N,A,Y;uniform vec3 UST,ORTA,ALT,GR;varying vec2 v;
float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
  float as=R.x/R.y;vec2 p=vec2(v.x*as,v.y);
  vec3 c=mix(ALT,ORTA,smoothstep(.05,.52,v.y));c=mix(c,UST,smoothstep(.42,1.,v.y));
  /* samanyolu ve yıldızlar */
  float yol=exp(-pow((v.y-.74-(v.x-.5)*.34)*6.,2.));
  c+=vec3(.16,.13,.3)*yol*fb(p*5.)*N*1.3;
  for(int k=0;k<2;k++){float f=k==0?34.:70.;vec2 g=p*f,id=floor(g);float s=h(id+float(k)*17.);
    float esik=k==0?.9:.93-.08*yol;
    if(s>esik){vec2 o=vec2(h(id+3.),h(id+9.))*.6+.2;float d=length(fract(g)-o);
      c+=N*vec3(.9,.93,1.)*smoothstep(k==0?.11:.09,0.,d)*(.55+.45*sin(T*(.6+s*2.)+s*90.))*(k==0?1.:.55)*smoothstep(.12,.45,v.y);}}
  /* güneş / ay */
  vec2 d=p-vec2(GP.x*as,GP.y);float r=length(d),gr=min(.042,.07*as);
  float disk=smoothstep(gr,gr-2.5/R.y,r);
  if(N<.5){c+=GR*(exp(-r*9.)*.45+exp(-r*3.)*.16)*(1.-N*2.);c=mix(c,vec3(1.,.96,.84),disk*(1.-N*2.));}
  else{float golge=smoothstep(gr*.86,gr*.86+3./R.y,length(d-vec2(gr*.5,gr*.32)));
    c+=vec3(.45,.55,.85)*(exp(-r*11.)*.4+exp(-r*3.5)*.08)*(N*2.-1.);
    c=mix(c,vec3(.97,.95,.86)*(.93+.07*fb(d*90.)),disk*golge*(N*2.-1.));}
  /* kutup ışıkları (gece), gökkuşağı (gündüz) */
  if(A>.001){
    for(int i=0;i<3;i++){float k=float(i);
      float x=p.x*(1.5+k*.6)+fb(vec2(p.x*1.3+T*.025+k*3.,k))*2.4;
      float taban=.56+k*.07+sin(p.x*2.2+T*.11+k*2.)*.05+(fb(vec2(p.x*3.+T*.05,k*5.))-.5)*.14;
      float dy=v.y-taban;float perde=smoothstep(-.012,.02,dy)*exp(-max(dy,0.)*9.);
      float iz=.45+.55*n(vec2(x*9.+T*.3,k*7.));
      vec3 rk=mix(vec3(.1,1.,.6),vec3(.55,.3,1.),smoothstep(0.,.2,dy));
      c+=rk*perde*iz*N*A*.34;}
    float br=length((v-vec2(.5,.18))*vec2(as/max(as,.9),1.));float w=(br-.62)/.045;
    if(abs(w)<1.&&v.y>.3){vec3 sp=clamp(abs(mod((.5-w*.42)*5.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);
      c=mix(c,mix(vec3(1.),sp,.75),(1.-w*w)*.17*(1.-N)*A*smoothstep(.3,.75,v.y));}
  }
  /* ince bulut perdeleri */
  float cl=smoothstep(.52,.86,fb(vec2(p.x*2.2+T*.006,v.y*11.)))*smoothstep(.18,.4,v.y)*smoothstep(1.,.68,v.y);
  c=mix(c,mix(ALT*1.12,GR,exp(-r*3.)),cl*(.34-.24*N));
  c+=GR*Y*exp(-r*2.)*.3;
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.);
}`}));
gokyuzu.frustumCulled=false;gokyuzu.renderOrder=-10;sahne.add(gokyuzu);

/* ================= ışıklar ================= */
const yari=new THREE.HemisphereLight("#fff","#445",1);sahne.add(yari);
const gunes=new THREE.DirectionalLight("#fff",2);gunes.castShadow=true;gunes.shadow.mapSize.set(1024,1024);
Object.assign(gunes.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});gunes.shadow.bias=-.0006;gunes.shadow.normalBias=.03;gunes.shadow.radius=3;
sahne.add(gunes,gunes.target);
/* sabit sayıda nokta ışık: sonradan ışık eklemek gölgelendiricileri yeniden derletir */
const lambalar=[0,1,2,3,4].map(()=>{const l=new THREE.PointLight("#fc8",0,7,1.6);sahne.add(l);return l});

/* ================= ada ================= */
const R0=5.7;
const cevre=a=>R0*(1+.07*Math.sin(3*a+1)+.045*Math.sin(5*a+.4)+.02*Math.sin(11*a));
const yukseklik=(x,z)=>{const r=Math.hypot(x,z)/cevre(Math.atan2(z,x));return .14*Math.sin(x*.9)*Math.cos(z*.8)*kis(1.2-r)+(1-r*r)*.22};
const DOLU=[[0,1.6,1.2],[-3.1,-1.3,1],[2.5,-2.3,1.5],[-.5,-3.9,1],[3.05,1.35,1.6],[-2.7,1.15,1],[-1.75,.55,.8],[-4.45,-.1,.7],[4.35,-.55,.8],[1.15,2.05,.5]];
const ada={yukseklik,cevre,
  kenar:(a,o)=>{const r=cevre(a)*o,x=Math.cos(a)*r,z=Math.sin(a)*r;return V(x,yukseklik(x,z)+.02,z)},
  bos:(x,z)=>Math.hypot(x,z)<cevre(Math.atan2(z,x))*.93&&DOLU.every(d=>Math.hypot(x-d[0],z-d[1])>d[2])};
const kok=G(sahne);
(function(){
  const R=rastgele(91),N=84;
  function halkaGeo(katlar,renk){ /* katlar: [yarıçap oranı, y, pürüz] */
    const p=[],c=[],nokta=[];
    katlar.forEach((k,j)=>{const h=[];for(let i=0;i<N;i++){const a=i/N*6.2832,r=cevre(a)*k[0]*(1+(R()-.5)*k[2]);const x=Math.cos(a)*r,z=Math.sin(a)*r;
      h.push(V(x,(k[1]===null?yukseklik(x,z):k[1]+(R()-.5)*k[2]*3),z))}nokta.push(h)});
    const col=new THREE.Color();
    for(let j=0;j<katlar.length-1;j++)for(let i=0;i<N;i++){const a=nokta[j][i],b=nokta[j][(i+1)%N],d=nokta[j+1][i],e=nokta[j+1][(i+1)%N];
      [[a,b,d],[b,e,d]].forEach(t=>{const m=V().add(t[0]).add(t[1]).add(t[2]).divideScalar(3);col.set(renk(j,m,R()));t.forEach(q=>{p.push(q.x,q.y,q.z);c.push(col.r,col.g,col.b)})})}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
  }
  const vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,side:THREE.DoubleSide});
  const ek=g=>{const m=new THREE.Mesh(g,vm);m.receiveShadow=true;kok.add(m);return m};
  const yesil=["#86c968","#92d272","#7cc064","#9bd676"];
  ek(halkaGeo([[.001,null,0],[.16,null,.1],[.32,null,.1],[.46,null,.08],[.6,null,.08],[.73,null,.06],[.86,null,.04],[.95,null,.02],[1,null,0]],(j,m,r)=>{
    const l=Math.sin(m.x*1.3+2)*Math.cos(m.z*1.1);return yesil[(l>.3?1:l<-.3?2:r>.5?0:3)]}));
  ek(halkaGeo([[1,null,0],[1.035,-.2,.02],[.99,-.42,.07]],(j,m,r)=>j?"#5ea456":"#78bd60"));
  ek(halkaGeo([[.975,-.3,.02],[.93,-.85,.06],[.82,-1.35,.1],[.72,-2.05,.16],[.52,-2.7,.2],[.36,-3.5,.28],[.18,-4.1,.35],[.02,-5,.1]],(j,m,r)=>
    [["#b07a5c","#a46f55"],["#8f6478","#9a6c7c"],["#83607d","#755878"],["#6b5379","#77608a"],["#5d4a74","#685583"],["#4f416b","#5a4a76"],["#463a62","#52446e"]][j][r>.5?1:0]));
  /* sarkan kökler, asılı kayalar */
  for(let i=0;i<22;i++){const a=R()*6.283,p=ada.kenar(a,.96),n=3+(R()*6|0);for(let k=0;k<n;k++){const y=new THREE.Mesh(new THREE.IcosahedronGeometry(.075*(1-k/n*.5),0),mat(k%2?"#5fa85a":"#74bb63"));y.position.set(p.x*1.02+Math.sin(k*1.7)*.05,-.45-k*.15,p.z*1.02);kok.add(y)}}
  /* yol taşları */
  for(let i=0;i<8;i++){const x=.25+Math.sin(i*.8)*.35+i*.2,z=1.0-i*.36;const t=new THREE.Mesh(new THREE.CylinderGeometry(.19,.21,.07,7),mat("#d8d2c6"));t.position.set(x,yukseklik(x,z),z);t.rotation.y=i;t.receiveShadow=true;kok.add(t)}
  /* çalılar ve taşlar */
  [[-4.8,-1.6,.42],[4.9,-1.7,.36],[1.0,-4.6,.38],[-3.3,-3.6,.45],[3.6,3.3,.3],[-2.2,4.1,.34]].forEach((q,i)=>{const g=G(kok,q[0],yukseklik(q[0],q[1]),q[1]);
    [[0,.25,0,1],[.32,.17,.1,.7],[-.3,.16,.06,.65]].forEach(s=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(q[2]*s[3],1),mat(i%2?"#4fa76a":"#62b35f"));m.position.set(s[0],s[1],s[2]);m.castShadow=m.receiveShadow=true;g.add(m)})});
  [[-5.1,.9,.3],[2.0,-4.5,.34],[5.0,.3,.22],[-.9,4.5,.2],[-2.0,-4.4,.24]].forEach(q=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(q[2],0),mat("#a9a3b9"));m.position.set(q[0],yukseklik(q[0],q[1])+q[2]*.3,q[1]);m.scale.y=.7;m.rotation.y=q[0];m.castShadow=true;kok.add(m)});
})();
/* rüzgârda salınan çimen */
const ruzgar={value:0};
(function(){
  const g=new THREE.ConeGeometry(.035,.22,3);g.translate(0,.11,0);
  const m=new THREE.MeshStandardMaterial({color:"#ffffff",roughness:1});
  m.onBeforeCompile=s=>{s.uniforms.uT=ruzgar;s.vertexShader="uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>",
    "#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(uT*1.7+ip.x*1.3+ip.z)*position.y*position.y*2.2;")};
  const n=1500,o=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D(),R=rastgele(5),c=new THREE.Color(),renk=["#8fd06d","#a6dc7a","#74bb5e","#b9e287"];
  let i=0,dene=0;while(i<n&&dene++<9000){const a=R()*6.283,r=Math.sqrt(R())*.97*cevre(a),x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(Math.hypot(x-3.05,z-1.35)<1.4||Math.hypot(x,z-1.6)<.8)continue;
    const kume=1+(R()*2|0);for(let k=0;k<kume&&i<n;k++){d.position.set(x+(R()-.5)*.18,yukseklik(x,z),z+(R()-.5)*.18);d.rotation.set((R()-.5)*.5,R()*3,(R()-.5)*.5);d.scale.setScalar(.5+R()*.8);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i++,c.set(renk[R()*4|0]))}}
  o.count=i;o.receiveShadow=true;kok.add(o);
})();
/* süzülen küçük kayalar */
const kayalar=[[-7,-1.6,1,.55],[7.2,-2.4,1.8,.45],[-5.6,-3.6,2.5,.32],[4.6,-4,2,.26],[6.4,.2,-4,.3],[-6.6,.6,-3.5,.22]].map(q=>{
  const g=G(sahne,q[0],q[1],q[2]);const u=new THREE.Mesh(new THREE.ConeGeometry(q[3],q[3]*1.7,6),mat("#6f587d"));u.rotation.x=Math.PI;u.position.y=-q[3]*.85;const t=new THREE.Mesh(new THREE.CylinderGeometry(q[3]*1.03,q[3],q[3]*.22,6),mat("#86c968"));g.add(u,t);g.userData.y=q[1];return g});
/* bulut denizi */
const bulutlar=(function(){
  const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d"),R=rastgele(17);
  for(let i=0;i<34;i++){const x=40+R()*176,y=58+R()*30-Math.sin((x-40)/176*3.14)*18,r=14+R()*24;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"rgba(255,255,255,.55)");q.addColorStop(.6,"rgba(255,255,255,.3)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const l=[];for(let i=0;i<60;i++){const m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false});const s=new THREE.Sprite(m);const kat=i%3;
    s.scale.set(9+R()*9,4+R()*3.5,1);s.position.set((R()-.5)*52,-7.4-kat*1.7+R()*1.2,-22+R()*32);s.userData={v:.12+R()*.25,o:.42+R()*.4,kat};s.renderOrder=-1;sahne.add(s);l.push(s)}
  return l})();

/* ================= sen: çalışan kişi ================= */
const masa=G(kok,0,yukseklik(0,1.6),1.6);
const sen=insan({ust:"#f26d5b",sac:"#3a2a3c",alt:"#3d4668",topuz:true});
(function(){
  const k=(w,h,d,c,x,y,z,p=masa)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==="string"?mat(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
  k(1.25,.09,.68,"#c8956a",0,.52,.28);[-.54,.54].forEach(x=>[.03,.53].forEach(z=>k(.08,.5,.08,"#9c6f4d",x,.25,z)));
  k(.5,.07,.46,"#9c6f4d",0,.26,-.32);k(.5,.5,.07,"#9c6f4d",0,.52,-.56);
  k(.22,.025,.3,"#fffaf0",-.12,.58,.22).rotation.y=.12;k(.22,.025,.3,"#fff4e0",.11,.58,.22).rotation.y=-.12;
  k(.3,.07,.22,"#5b6fd0",-.43,.6,.34);k(.27,.07,.2,"#e8b53d",-.43,.67,.34).rotation.y=.3;
  k(.03,.3,.03,"#5a5468",.45,.72,.4);const ab=new THREE.Mesh(new THREE.ConeGeometry(.14,.15,12),mat("#4d9c8c"));ab.position.set(.4,.9,.38);ab.rotation.z=-.35;masa.add(ab);
  sen.position.set(0,0,-.3);sen.otur(.33);masa.add(sen);
})();
const masaHale=hale("#ffc56e",1.7,masa,.36,.72,.4,0);
const kalem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.2,5),mat("#2e2b40"));kalem.position.set(.03,-.32,.04);kalem.rotation.x=-.9;sen.kol[1].add(kalem);
const zerre=tozlar(14,"#ffe6a0",.17,masa);

/* ================= saat → renkler ================= */
const K=(u,o,a,n,gi,gk,hu,ha,hi)=>({u:new THREE.Color(u),o:new THREE.Color(o),a:new THREE.Color(a),n,g:new THREE.Color(gi),gk,hu:new THREE.Color(hu),ha:new THREE.Color(ha),hi});
const GECE=K("#070a24","#151b4a","#383a78",1,"#9db4ff",1.0,"#6d7fd0","#1d1c38",.95),
  SAFAK=K("#2c3872","#9a78a8","#ffbfa0",.3,"#ffb08a",1.5,"#c3b4e6","#4e4258",1.0),
  SABAH=K("#4a8fd8","#97c9ee","#ffe9d2",0,"#fff1d6",2.5,"#dcecff","#7a7060",1.15),
  OGLE=K("#2f7ed4","#7fbdf0","#e3f4ff",0,"#fff8ea",2.6,"#dcefff","#7d7a64",1.15),
  IKINDI=K("#4a6fc4","#c7a8cf","#ffd59a",0,"#ffc983",2.4,"#ffe3cc","#76604e",1.05),
  BATIS=K("#2e2f72","#c86a92","#ffa268",.25,"#ff8c5a",1.8,"#e0a8c8","#553a4a",1.0);
const P_={u:new THREE.Color(),o:new THREE.Color(),a:new THREE.Color(),g:new THREE.Color(),hu:new THREE.Color(),ha:new THREE.Color(),n:0,gk:0,hi:0};
function palet(h,d){
  const[r,z]=Go.gunes(d);
  const L=[[0,GECE],[r-1.3,GECE],[r,SAFAK],[r+1.5,SABAH],[r+4,OGLE],[z-3,OGLE],[z-1.3,IKINDI],[z,BATIS],[z+1.2,GECE],[24,GECE]];
  let i=1;while(i<L.length-1&&h>L[i][0])i++;const a=L[i-1],b=L[i],k=kis((h-a[0])/(b[0]-a[0]||1));
  ["u","o","a","g","hu","ha"].forEach(n=>P_[n].lerpColors(a[1][n],b[1][n],k));["n","gk","hi"].forEach(n=>P_[n]=lerp(a[1][n],b[1][n],k));
  const gunduz=h>=r&&h<z,p=gunduz?(h-r)/(z-r):((h-z+24)%24)/(24-(z-r));
  P_.p=p;P_.gunduz=gunduz;return P_;
}

/* ================= eşyalar ve olay yönetmeni ================= */
let esya=new Map(),oynayan=null,onizleme=[],tam=false,saatSecim=0; /* 0 gerçek, 1 gündüz, 2 gece */
function ekle(id){let e=esya.get(id);if(e)return e;e=kurEsya(id,ada);e.gel(e.sure+5);e.gecici.visible=false;sahne.add(e.g);if(e.gok){kam.add(e.gok)}esya.set(id,e);return e}
function kaldir(id){const e=esya.get(id);if(!e)return;sahne.remove(e.g);e.gok&&kam.remove(e.gok);esya.delete(id)}
function yenile(){
  if(oynayan)bitir(false);
  const S=Go.durum(),iste=new Set(tam?Go.OLAY.map(o=>o.id):S.acik.slice(0,S.izlendi).map(a=>a.id));
  [...esya.keys()].forEach(id=>{if(!iste.has(id))kaldir(id)});iste.forEach(ekle);yerlesim();
}
function oynat(id,gercek,sira){
  tam=false;
  const o=Go.BY[id];kaldir(id);const e=ekle(id);e.gecici.visible=true;
  oynayan={o,e,t:0,gercek,sira};e.gel(0);e.bos(T,pal.n);
  yazi(o.ad,o.once,o.g?"gece":"gündüz");
  try{gercek&&navigator.vibrate&&navigator.vibrate([10,60,18])}catch(x){}
}
function bitir(isle=true){
  if(!oynayan)return;const{o,e,gercek,sira}=oynayan;oynayan=null;
  e.gel(e.sure+5);e.gecici.visible=false;if("k"in e&&(o.id==="bocek"||o.id==="fener"||o.id==="takim"||o.id==="denizana"))e.k=null;
  yazi(null);
  if(gercek&&isle)Go.izlendi(sira);
  else if(!gercek&&isle){const S=Go.durum();if(!tam&&!S.acik.slice(0,S.izlendi).some(a=>a.id===o.id))onizleme.push({id:o.id,son:T+6})}
  hudYaz();
}

/* ================= arayüz ================= */
const ui=document.createElement("div");ui.id="gokui";
ui.innerHTML='<div class="gk-yazi" role="status" aria-live="polite"><small></small><b></b><span></span></div>'+
 '<div class="gk-panel" hidden><h3>Adan</h3><p class="gk-oz"></p><div class="gk-sec" role="group" aria-label="Gökyüzü"><button data-s="0">Gerçek saat</button><button data-s="1">Gündüz</button><button data-s="2">Gece</button></div>'+
 '<div class="gk-dug"><button data-a="gun">Gündüz olayı izle</button><button data-a="gec">Gece olayı izle</button></div><button class="gk-tam" data-a="tam"></button><em>Önizlemeler kaydedilmez; gerçek adan yalnızca ders çalışınca dolar.</em></div>'+
 '<button class="gk-hap" type="button" aria-expanded="false"><i></i><span></span><u><u></u></u></button>';
app.appendChild(ui);
const $=s=>ui.querySelector(s),yaziKutu=$(".gk-yazi"),panel=$(".gk-panel"),hap=$(".gk-hap");
let yaziZ=0,onDizi={0:0,1:0};
function yazi(ad,metin,et){clearTimeout(yaziZ);if(ad===null){yaziZ=setTimeout(()=>yaziKutu.classList.remove("on"),2600);return}
  yaziKutu.querySelector("small").textContent=(et==="gece"?"☾ Gece olayı":"☀ Gündüz olayı");yaziKutu.querySelector("b").textContent=ad;yaziKutu.querySelector("span").textContent=metin;yaziKutu.classList.add("on")}
function sureYaz(dk){const s=Math.floor(dk/60),d=Math.ceil(dk%60);return s?s+" sa"+(d?" "+d+" dk":""):d+" dk"}
let hudSon="";
function hudYaz(){
  const S=Go.durum(),n=S.acik.length,E=Go.ESIK,son=n>=Go.OLAY.length;
  const kalan=son?0:Math.max(0,E[n]-S.sn/60),oran=son?1:kis((S.sn/60-(n?E[n-1]:0))/(E[n]-(n?E[n-1]:0)));
  const m=son?"Adan tamamlandı":"Sıradaki olay "+sureYaz(Math.max(1,Math.ceil(kalan)))+" sonra";
  const k=m+"|"+oran.toFixed(3)+"|"+n;if(k===hudSon)return;hudSon=k;
  hap.querySelector("span").textContent=m;hap.querySelector("u u").style.width=oran*100+"%";
  $(".gk-oz").textContent=n+" / "+Go.OLAY.length+" olay açıldı · toplam "+sureYaz(Math.floor(S.sn/60)||0);
}
function panelYaz(){ui.querySelectorAll(".gk-sec button").forEach(b=>b.classList.toggle("on",+b.dataset.s===saatSecim));$(".gk-tam").textContent=tam?"Gerçek adama dön":"Dolu adayı önizle"}
function panelAc(v){panel.hidden=!v;hap.setAttribute("aria-expanded",v);if(v){hudSon="";hudYaz();panelYaz()}}
ui.addEventListener("click",ev=>{
  ev.stopPropagation();const b=ev.target.closest("button");
  if(!b){if(ev.target.closest(".gk-yazi")&&oynayan)bitir();return}
  if(b===hap){panelAc(panel.hidden);return}
  if(b.dataset.s!==undefined){saatSecim=+b.dataset.s;panelYaz();return}
  const a=b.dataset.a;
  if(a==="tam"){tam=!tam;onizleme=[];yenile();panelAc(false);return}
  const g=a==="gec"?1:0,l=Go.OLAY.filter(o=>o.g===g),S=Go.durum(),gordu=new Set(S.acik.map(x=>x.id));
  const bekleyen=l.filter(o=>!gordu.has(o.id)),h=bekleyen.length?bekleyen:l;const o=h[onDizi[g]++%h.length];
  if(oynayan)bitir(false);saatSecim=g?2:1;panelAc(false);oynat(o.id,false);
});
["pointerdown","pointerup","touchstart","touchend"].forEach(n=>ui.addEventListener(n,e=>e.stopPropagation(),{passive:true}));

/* ================= yerleşim: ada, düğmelerin altında kalan boşluğa oturur ================= */
let telefon=false,W=0,H=0,cerceve={cy:.76,w:1,h:1},uzak=30,olcek=1;
function yerlesim(){
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(w!==W||h!==H){W=w;H=h;ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)*olcek);ren.setSize(w,h,false);U.R.value.set(w,h);kam.aspect=w/h}
  /* sayacın oynat düğmesinin altını bul */
  let ust=h*.58;const sec=[...document.querySelectorAll("#trs,#tgo")].map(b=>b.getBoundingClientRect()).filter(r=>r.width>40&&r.top>h*.35&&r.top<h*.9&&r.left<w&&r.right>0);
  if(sec.length)ust=Math.max(...sec.map(r=>r.bottom));
  const alt=h-(app.classList.contains("fs")?60:130);
  const bas=kis(ust-h*.03,h*.4,h*.66);let yuk=Math.max(h*.34,alt-bas);
  cerceve.cy=(bas+yuk*.53)/h;
  telefon=h>w&&w<600;
  if(telefon){const s_=[...document.querySelectorAll("#v-timer .clk")].map(c=>c.getBoundingClientRect()).find(r=>r.width&&r.left>=-5&&r.right<=w+5);
    const a=s_?s_.bottom:h*.5,b=sec.length?Math.min(...sec.map(r=>r.top)):h*.78;
    if(b-a>h*.14){yuk=Math.max(h*.26,(b-a));cerceve.cy=(a+(b-a)*.5)/h}}
  const tn=Math.tan(THREE.MathUtils.degToRad(kam.fov/2));
  let pay=yuk/h;if(w>h){pay=Math.max(pay,.45);cerceve.cy=.755}
  uzak=Math.max(12.4/(2*tn*kam.aspect*(telefon?.86:.97)),9.1/(2*tn*pay));
}

/* ================= döngü ================= */
let pal,T=0,son=0,cizildi=0,olcum=0,odakNow=V(0,-.4,0),yakinNow=1,yerZ=0,sum=0,cnt=0,oto=0,gorunur=false,ilk=true,hSim=null,nSim=null;
const hedefOdak=V(),gokNokta=V();
function calisiyor(){const S=Go.durum();if(S.sn!==olcum){olcum=S.sn;oto=performance.now()}return performance.now()-oto<2500}
function kare(now){
  requestAnimationFrame(kare);
  const on=app.classList.contains("ada-on")&&!document.hidden;
  const vzp=document.getElementById("vzp");if(vzp&&vzp.classList.contains("on")&&now-kartSon>900)kart(now);
  if(!on){son=now;if(gorunur){gorunur=false;panelAc(false);if(oynayan&&!oynayan.gercek)bitir(false);else if(oynayan){oynayan=null;yazi(null)}yenileGerek=true}return}
  if(vzp&&vzp.classList.contains("on")){son=now;return}
  if(now-cizildi<(oynayan?0:30))return;
  const kapali=document.documentElement.classList.contains("pc-lock")||!!document.querySelector(".sheet.on,.mod.on");
  const dt=Math.min(.1,(now-(son||now))/1000);son=now;cizildi=now;T+=dt;
  if(!gorunur){gorunur=true;yerZ=0;if(yenileGerek){yenileGerek=false;yenile();ilk=true}}
  if(now-yerZ>500){yerZ=now;yerlesim();hudYaz()}
  if(!W)return;

  /* gün / gece */
  const d=new Date();let h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;
  if(saatSecim)h=saatSecim===1?11.5:23;
  if(hSim===null)hSim=h;else{let f=h-hSim;if(f>12)f-=24;if(f<-12)f+=24;hSim=(hSim+f*Math.min(1,dt*2.2)+24)%24}
  pal=palet(hSim,d);const n=pal.n;
  U.T.value=T;U.N.value=n;U.UST.value.copy(pal.u).convertLinearToSRGB();U.ORTA.value.copy(pal.o).convertLinearToSRGB();U.ALT.value.copy(pal.a).convertLinearToSRGB();U.GR.value.copy(pal.g).convertLinearToSRGB();
  if(telefon)U.GP.value.set(.12+pal.p*.76,.63+Math.sin(pal.p*Math.PI)*.04);else U.GP.value.set(W>H?.64+pal.p*.24:.08+pal.p*.84,.74+Math.sin(pal.p*Math.PI)*.2);
  sahne.fog.color.copy(pal.a);
  yari.color.copy(pal.hu);yari.groundColor.copy(pal.ha);yari.intensity=pal.hi;
  gunes.color.copy(pal.g);gunes.intensity=pal.gk;const ga=(pal.p-.5)*2.4;gunes.position.set(Math.sin(ga)*11,9+Math.cos(ga)*4,7);
  ren.toneMappingExposure=1+n*.12;ruzgar.value=T;
  bulutlar.forEach(s=>{s.position.x+=s.userData.v*dt;if(s.position.x>28)s.position.x=-28;s.material.color.copy(pal.a).lerp(pal.hu,.5).multiplyScalar(1.05-n*.45-s.userData.kat*.06);s.material.opacity=s.userData.o*(1-n*.35)});
  kayalar.forEach((k,i)=>{k.position.y=k.userData.y+Math.sin(T*.6+i*1.7)*.25;k.rotation.y=T*.08+i});

  /* sen */
  const cal=calisiyor();
  if(cal){sen.bas.rotation.x=.3+Math.sin(T*.9)*.04;sen.bas.rotation.y=Math.sin(T*.4)*.12;sen.kol[1].rotation.x=-1.15+Math.sin(T*9)*.07;sen.kol[1].rotation.z=.05+Math.sin(T*3.3)*.14;sen.kol[0].rotation.x=-1.05}
  else{sen.bas.rotation.x=-.08+Math.sin(T*.5)*.06;sen.bas.rotation.y=Math.sin(T*.27)*.45;sen.kol[1].rotation.x=-.8;sen.kol[1].rotation.z=.2;sen.kol[0].rotation.x=-.8}
  sen.govde.scale.y=1+Math.sin(T*1.7)*.012;
  zerre.visible=cal;if(cal){for(let i=0;i<14;i++){const k=(T*.22+i/14)%1;zerre.koy(i,Math.sin(i*2.4+k*3)*.45*(.4+k),.65+k*2.1,.2+Math.cos(i*1.7+k*2)*.3)}zerre.bitti()}
  masaHale.material.opacity=n*.75;

  /* sıradaki olayı oynat: kaçırılan olaylar görünüm açılınca sırayla anlatılır */
  const S=Go.durum();
  if(!oynayan&&!kapali&&!tam&&S.izlendi<S.acik.length&&!ilk){oynat(S.acik[S.izlendi].id,true,S.izlendi+1)}
  ilk=false;
  if(onizleme.length&&!oynayan){onizleme=onizleme.filter(p=>{if(T<p.son)return true;const s=Go.durum();if(!s.acik.slice(0,s.izlendi).some(a=>a.id===p.id))kaldir(p.id);return false})}

  if(oynayan){if(!kapali)oynayan.t+=dt;const{o,e,t}=oynayan;e.gel(t);
    if(t>e.sure*.68)yaziKutu.querySelector("span").textContent=o.sonra;
    if(t>=e.sure)bitir()}

  /* eşyalar + ışıkları */
  let li=1,aur=0,yanip=0;
  lambalar[0].position.set(.36,masa.position.y+1,2);lambalar[0].color.set("#ffc070");lambalar[0].intensity=n*5;
  esya.forEach(e=>{e.bos(T,n);if("aurora"in e)aur=e.aurora;if("parla"in e)yanip=e.parla||0;
    if(e.lamba&&li<lambalar.length){const l=lambalar[li++];l.position.copy(e.lamba.p);l.color.set(e.lamba.c);l.intensity=e.lamba.i*n*(e.yan===undefined?1:e.yan)*(.94+Math.sin(T*9+li)*.06)}});
  while(li<lambalar.length)lambalar[li++].intensity=0;
  U.A.value=aur;U.Y.value=yanip;

  /* kamera */
  const e=oynayan&&oynayan.e,bitis=e?ara(oynayan.t,e.sure-1.6,e.sure):0,giris=e?yum(ara(oynayan.t,0,1.8))*(1-yum(bitis)):0;
  hedefOdak.set(0,-.55,0);if(e)hedefOdak.lerp(e.odak,giris*(e.yakin>1?1:.5));
  const yk=e?lerp(1,e.yakin,giris):1;
  const q=1-Math.exp(-dt*3.2);odakNow.lerp(hedefOdak,q);yakinNow=lerp(yakinNow,yk,q);
  const az=Math.sin(T*.07)*.2,yu=.34+Math.sin(T*.11)*.012,mes=uzak/yakinNow;
  kam.position.set(odakNow.x+Math.sin(az)*Math.cos(yu)*mes,odakNow.y+Math.sin(yu)*mes,odakNow.z+Math.cos(az)*Math.cos(yu)*mes);
  kam.lookAt(odakNow);
  /* bakılan nokta ekranda ada boşluğunun ortasına gelir */
  const cy=lerp(cerceve.cy,Math.min(cerceve.cy,.68),giris);
  kam.setViewOffset(W,H,0,(.5-cy)*H,W,H);
  sahne.fog.near=mes+6;sahne.fog.far=mes+44;
  /* gökteki takımyıldız: ekranın sol üstünde sabit */
  esya.forEach(e=>{if(!e.gok)return;const z=20,hh=2*z*Math.tan(THREE.MathUtils.degToRad(kam.fov/2)),ww=hh*kam.aspect;
    const merkez=oynayan&&oynayan.e===e;const ex=merkez?.5:(W<H?.2:.13),ey=merkez?.47:(W<H?.47:.4);
    gokNokta.set((ex-.5)*ww,((1-ey)-.5)*hh+(.5-cy)*hh,-z);
    /* görünüm kaydırması dikeyde telafi edilir */
    gokNokta.y=((.5-ey)+(cy-.5))*hh;e.gok.position.lerp(gokNokta,ilk?1:Math.min(1,dt*3));e.gok.scale.setScalar(Math.min(ww*(merkez?.26:.11),hh*.08))});

  ren.render(sahne,kam);
  /* akıcılık: kare uzuyorsa çözünürlüğü bir kademe düşür */
  if(dt<.099){sum+=dt;if(++cnt===90){if(sum/cnt>.045&&olcek>.65){olcek*=.85;W=0}sum=cnt=0}}
}
let yenileGerek=true,kartSon=0;

/* Ayarlar > Görünüm kartındaki küçük önizleme: tüm ada */
let kartHedef=null;
function kart(now){
  kartSon=now;const c=document.getElementById("gokp");if(!c||!c.clientWidth)return;
  if(c.dataset.ciz==="1")return;c.dataset.ciz="1";
  const w=c.clientWidth*2,h=c.clientHeight*2,g=c.getContext("2d");c.width=w;c.height=h;
  const eski=tam;tam=true;yenile();
  ren.setPixelRatio(1);ren.setSize(w,h,false);U.R.value.set(w,h);kam.aspect=w/h;kam.clearViewOffset();kam.updateProjectionMatrix();
  const d=new Date(),p=palet(17.2,new Date(d.getFullYear(),5,15));
  U.N.value=0;U.UST.value.copy(p.u).convertLinearToSRGB();U.ORTA.value.copy(p.o).convertLinearToSRGB();U.ALT.value.copy(p.a).convertLinearToSRGB();U.GR.value.copy(p.g).convertLinearToSRGB();U.GP.value.set(.85,.78);U.A.value=0;
  yari.color.copy(p.hu);yari.groundColor.copy(p.ha);yari.intensity=p.hi;gunes.color.copy(p.g);gunes.intensity=p.gk;gunes.position.set(6,10,7);sahne.fog.color.copy(p.a);sahne.fog.near=40;sahne.fog.far=90;
  bulutlar.forEach(s=>{s.material.color.copy(p.a).lerp(p.hu,.5);s.material.opacity=s.userData.o});
  esya.forEach(e=>e.bos(3,0));
  kam.position.set(0,9,28);kam.lookAt(0,1.3,0);ren.render(sahne,kam);g.drawImage(cv,0,0,w,h);
  tam=eski;yenile();W=0;
}
new MutationObserver(()=>{const v=document.getElementById("vzp");if(v&&!v.classList.contains("on")){const c=document.getElementById("gokp");c&&delete c.dataset.ciz}}).observe(document.getElementById("vzp")||document.body,{attributes:true,attributeFilter:["class"]});

cv.addEventListener("webglcontextlost",e=>e.preventDefault());
new ResizeObserver(()=>{yerZ=0}).observe(app);
window.GokadaSahne={yenile,
  /* deneme / hata ayıklama */
  _:{oynat:(id)=>oynat(id,false),ilerlet:s=>{if(oynayan)oynayan.t=s},tamAda:v=>{tam=v;yenile()},saat:v=>{saatSecim=v;hSim=null},bitir}};
requestAnimationFrame(kare);
}
