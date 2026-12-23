/* Adadaki her şeyin modeli ve geliş animasyonu. Her olay: {g, odak, yakin, sure, gel(t), bos(T,gece)} */
import * as THREE from "three";

export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const kis=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ara=(t,a,b)=>kis((t-a)/(b-a));
export const yum=k=>k*k*(3-2*k);
export const cik=k=>1-Math.pow(1-k,3);
export const yay=k=>{if(k<=0)return 0;if(k>=1)return 1;return 1+Math.pow(2,-9*k)*Math.sin((k*9-.75)*2.1)};
const lerp=THREE.MathUtils.lerp;
export function rastgele(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}

/* ---- malzeme ve geometri kısayolları ---- */
const MAT=new Map();
export function mat(c,o){const k=c+JSON.stringify(o||{});let m=MAT.get(k);if(!m){m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.92,metalness:0,flatShading:true},o));MAT.set(k,m)}return m}
const yumusak=c=>mat(c,{flatShading:false,roughness:.85});
export function isik(c,g=1.6){return mat(c,{emissive:c,emissiveIntensity:g,flatShading:false})}
function M(geo,m,x=0,y=0,z=0,p){const o=new THREE.Mesh(geo,typeof m==="object"?m:mat(m));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(p)p.add(o);return o}
const kutu=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const sil=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n);
const kure=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b);
const kap=(r,h)=>new THREE.CapsuleGeometry(r,h,4,12);
const koni=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n);
const tas=(r,d=0)=>new THREE.IcosahedronGeometry(r,d);
export const G=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);if(p)p.add(g);return g};

/* yumuşak ışık halesi */
let HALE;
export function haleDoku(){if(HALE)return HALE;const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),q=g.createRadialGradient(64,64,0,64,64,64);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.25,"rgba(255,255,255,.45)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,128,128);HALE=new THREE.CanvasTexture(c);return HALE}
export function hale(c,s,p,x=0,y=0,z=0,o=.8){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:haleDoku(),color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));
  sp.scale.setScalar(s);sp.position.set(x,y,z);sp.userData.o=o;p&&p.add(sp);return sp}
/* parçacık bulutu */
export function tozlar(n,c,boy,p){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3));
  const m=new THREE.PointsMaterial({color:c,size:boy,map:haleDoku(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const o=new THREE.Points(g,m);o.frustumCulled=false;p&&p.add(o);
  o.koy=(i,x,y,z)=>{g.attributes.position.setXYZ(i,x,y,z)};o.bitti=()=>{g.attributes.position.needsUpdate=true};return o}

/* ---- insan ---- */
export function insan(o){
  const k=G(),govde=G(k,0,.42,0),ten=o.ten||"#f2c3a0";
  M(kap(.2,.24),yumusak(o.ust),0,.2,0,govde);
  const bas=G(govde,0,.66,0);M(kure(.235,20,16),yumusak(ten),0,0,0,bas);
  const sac=M(new THREE.SphereGeometry(.255,20,14,0,Math.PI*2,0,Math.PI*.56),yumusak(o.sac),0,.015,-.015,bas);sac.rotation.x=-.32;
  if(o.topuz)M(kure(.11),yumusak(o.sac),0,.22,-.12,bas);
  if(o.uzun)M(kap(.15,.16),yumusak(o.sac),0,-.1,-.13,bas);
  [-1,1].forEach(s=>{M(kure(.026,8,6),mat("#2b2530"),.085*s,-.01,.222,bas);const y=M(kure(.04,8,6),yumusak("#ee9a8c"),.14*s,-.075,.185,bas);y.scale.set(1,.6,.4)});
  const kol=[-1,1].map(s=>{const a=G(govde,.22*s,.34,0);M(kap(.065,.2),yumusak(o.ust),0,-.14,0,a);M(kure(.065,10,8),yumusak(ten),0,-.3,0,a);a.rotation.z=.18*s;return a});
  const bacak=[-1,1].map(s=>{const a=G(k,.11*s,.44,0);M(kap(.085,.22),yumusak(o.alt||"#3d4668"),0,-.2,0,a);M(kap(.075,.08),mat("#2c2a3a"),0,-.38,.05,a).rotation.x=Math.PI/2;return a});
  k.govde=govde;k.bas=bas;k.kol=kol;k.bacak=bacak;
  k.otur=(h=.3)=>{govde.position.y=h;bacak.forEach((b,i)=>{b.position.y=h+.02;b.rotation.x=-1.5;b.rotation.y=(i?1:-1)*.22})};
  k.kalk=()=>{govde.position.y=.42;bacak.forEach(b=>{b.position.y=.44;b.rotation.set(0,0,0)})};
  k.yuru=f=>{bacak[0].rotation.x=Math.sin(f)*.65;bacak[1].rotation.x=-Math.sin(f)*.65;kol[0].rotation.x=-Math.sin(f)*.5;kol[1].rotation.x=Math.sin(f)*.5;govde.position.y=.42+Math.abs(Math.cos(f))*.04};
  return k;
}
/* a'dan b'ye yürüt */
function yurut(k,a,b,p){k.position.lerpVectors(a,b,p);if(p>0&&p<1){k.kalk();k.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);k.yuru(p*a.distanceTo(b)*9)}}

function kediModel(){
  const k=G(),b=yumusak("#fbf7ee"),t=yumusak("#eda25c");
  const gov=M(kap(.17,.2),b,0,.2,0,k);gov.rotation.x=Math.PI/2;
  M(kure(.13,12,10),t,.05,.29,-.1,k);
  const bas=G(k,0,.38,.24);M(kure(.16,16,12),b,0,0,0,bas);
  [-1,1].forEach(s=>{M(koni(.06,.12,4),s>0?t:b,.085*s,.15,0,bas);M(kure(.022,8,6),mat("#2b2530"),.055*s,.01,.15,bas)});
  M(kure(.02,6,5),mat("#e8857c"),0,-.04,.155,bas);
  const q=G(k,0,.22,-.26),par=[];let p=q;for(let i=0;i<5;i++){const s=G(p,0,i?.085:0,0);M(kap(.038,.07),i>3?b:t,0,.04,0,s);s.rotation.x=i?.2:-.9;par.push(s);p=s}
  [[-.1,.12],[.1,.12],[-.1,-.12],[.1,-.12]].forEach(a=>M(kap(.045,.08),b,a[0],.08,a[1],k));
  k.bas=bas;k.kuyruk=par;return k;
}
function kusModel(c="#f0b04e"){const k=G();const g=M(kure(.13,12,10),yumusak(c),0,0,0,k);g.scale.set(1,.9,1.25);M(kure(.09,12,10),yumusak(c),0,.09,.13,k);
  const gg=M(koni(.035,.1,6),mat("#e2673f"),0,.08,.24,k);gg.rotation.x=Math.PI/2;
  k.kanat=[-1,1].map(s=>{const p=G(k,.1*s,.03,0);const w=M(kure(.12,10,6),yumusak("#8a5a44"),.11*s,0,-.02,p);w.scale.set(1,.18,.7);return p});
  k.cirp=T=>k.kanat.forEach((p,i)=>p.rotation.z=(i?1:-1)*Math.sin(T*16)*.8);return k}
function kelebek(c){const k=G();k.kanat=[-1,1].map(s=>{const p=G(k);const w=M(new THREE.CircleGeometry(.11,8),mat(c,{side:THREE.DoubleSide,emissive:c,emissiveIntensity:.25}),.1*s,0,0,p);w.rotation.x=-Math.PI/2;w.castShadow=false;return p});
  k.cirp=T=>k.kanat.forEach((p,i)=>p.rotation.z=(i?1:-1)*(.3+Math.sin(T*15)*.8));return k}
function bulut(p,s=1,c="#ffffff"){const g=G(p);const m=new THREE.MeshStandardMaterial({color:c,roughness:1,emissive:"#8fa3c8",emissiveIntensity:.18});
  [[0,0,0,.6],[.55,-.08,0,.42],[-.55,-.1,.05,.45],[.15,.25,-.1,.42],[-.25,.18,.15,.35]].forEach(a=>M(tas(a[3],2),m,a[0],a[1],a[2],g).castShadow=false);g.scale.setScalar(s);g.mat=m;return g}

/* ---- olaylar ---- */
export function kurEsya(id,ada){
  const Y=(x,z)=>ada.yukseklik(x,z),yer=(x,z)=>V(x,Y(x,z),z);
  const g=G(),gecici=G(g);   /* gecici: yalnızca geliş sırasında görünenler */
  const R=rastgele(id.split("").reduce((a,c)=>a*31+c.charCodeAt(0),7)%2147483646+1);
  const E={g,gecici,odak:V(0,0,0),yakin:1.7,sure:8,gel(){},bos(){}};

  if(id==="kiraz"){
    const P=yer(-3.1,-1.3),agac=G(g,P.x,P.y,P.z),dallar=[],yapraklar=[];
    const govde=M(sil(.14,.3,1.7,7),"#7a5142",0,.85,0,agac);govde.rotation.z=.06;
    [[-.5,1.55,.1,.75],[.55,1.7,-.1,-.7],[.05,1.95,-.35,.1]].forEach(a=>{const d=M(sil(.05,.1,.9,6),"#7a5142",a[0]*.6,a[1],a[2]*.6,agac);d.rotation.z=a[3];dallar.push(d)});
    ["#ffc4d8","#ffadc9","#ffd6e2","#f894b8"].forEach((c,j)=>{for(let i=0;i<5;i++){const a=(i/5)*6.28+j,r=.35+R()*.85;const y=M(tas(.42+R()*.25,1),mat(c,{emissive:c,emissiveIntensity:.1}),Math.cos(a)*r,2.15+j*.17-r*.22+R()*.3,Math.sin(a)*r*.8,agac);yapraklar.push(y)}});
    const pet=tozlar(46,"#ffc1d6",.13,g);pet.material.blending=THREE.NormalBlending;
    const kus=kusModel();gecici.add(kus);const tohum=M(kure(.07),isik("#ffd98a",1),0,0,0,gecici);
    const bas=V(-11,6,3),ust=V(P.x,P.y+2.4,P.z),son=V(9,7,-4);
    E.odak=V(P.x,P.y+1.3,P.z);E.sure=10;
    E.gel=t=>{
      const a=yum(ara(t,0,3)),b=ara(t,4.2,7);
      kus.position.lerpVectors(bas,ust,a);if(t>4.2)kus.position.lerpVectors(ust,son,b*b);
      kus.position.y+=Math.sin(t*3)*.15;kus.rotation.y=t>4.2?Math.atan2(son.x-ust.x,son.z-ust.z):Math.atan2(ust.x-bas.x,ust.z-bas.z);kus.cirp(t);
      const d=ara(t,3,4);tohum.visible=t<4.1;tohum.position.copy(kus.position).y-=.2;if(t>=3)tohum.position.set(P.x,lerp(ust.y-.2,P.y+.1,d*d),P.z);
      const v=cik(ara(t,4.3,6.8));govde.scale.set(yum(v),v,yum(v));govde.position.y=.85*v;govde.visible=t>4.2;
      dallar.forEach((o,i)=>o.scale.setScalar(Math.max(.001,yay(ara(t,5.6+i*.2,7+i*.2)))));
      yapraklar.forEach((o,i)=>o.scale.setScalar(Math.max(.001,yay(ara(t,6.4+i*.09,7.8+i*.09)))));
    };
    E.bos=T=>{yapraklar.forEach((o,i)=>o.rotation.z=Math.sin(T*1.2+i)*.07);
      const v=yapraklar[0].scale.x>.5;pet.visible=v;for(let i=0;i<46;i++){const k=(T*(.09+i%5*.012)+i*.137)%1;pet.koy(i,P.x-1+((i*.61)%2)+k*2.2+Math.sin(T+i)*.25,P.y+2.6-k*2.6,P.z-.8+((i*.37)%1.8))}pet.bitti()};
  }

  if(id==="kedi"){
    const kedi=kediModel();g.add(kedi);const son=yer(1.15,2.05),iskele=yer(2.3,4.2);
    const bl=bulut(gecici,1);const z=hale("#ffffff",.35,gecici);
    E.odak=V(1.5,.6,2.6);E.yakin=2.3;E.sure=10;
    E.gel=t=>{
      const a=cik(ara(t,0,4)),c=ara(t,7.6,10);
      bl.position.lerpVectors(V(11,2,6),V(iskele.x+.5,iskele.y+.15,iskele.z+.9),a);if(t>7.6)bl.position.x+=c*c*10;
      z.visible=false;
      if(t<4.2){kedi.position.set(bl.position.x,bl.position.y+.45,bl.position.z);kedi.rotation.y=-2}
      else if(t<5.2){const p=ara(t,4.2,5.2);kedi.position.lerpVectors(V(iskele.x+.5,iskele.y+.6,iskele.z+.9),iskele,p);kedi.position.y+=Math.sin(p*Math.PI)*.8;kedi.rotation.y=-2.4}
      else{const p=ara(t,5.2,8);kedi.position.lerpVectors(iskele,son,p);kedi.position.y+=Math.abs(Math.sin(p*14))*.08*(p<1);kedi.rotation.y=p<1?Math.atan2(son.x-iskele.x,son.z-iskele.z):-.7}
    };
    E.bos=T=>{kedi.kuyruk.forEach((s,i)=>{if(i)s.rotation.z=Math.sin(T*1.7-i*.6)*.22});kedi.bas.rotation.y=Math.sin(T*.5)*.4;kedi.bas.rotation.z=Math.sin(T*.31)*.12};
  }

  if(id==="defne"){
    const P=yer(-2.7,1.15);const ortu=G(g,P.x,P.y+.03,P.z);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)M(kutu(.34,.03,.34),(i+j)%2?"#f4efe2":"#e8706a",-.51+i*.34,0,-.51+j*.34,ortu);
    const d=insan({ust:"#6fc0b4",sac:"#8a3f2c",alt:"#40527e",uzun:true});g.add(d);
    const kitap=G(d.govde,0,.17,.34);[-1,1].forEach(s=>{const y=M(kutu(.2,.02,.26),"#fff8e6",.1*s,0,0,kitap);y.rotation.z=.28*s;M(kutu(.21,.015,.27),"#5b6fd0",.1*s,-.02,0,kitap).rotation.z=.28*s});
    const balon=G(gecici);const zarf=G(balon,0,2.5,0);
    for(let i=0;i<10;i++){const dil=M(new THREE.SphereGeometry(1.05,4,14,i*Math.PI/5,Math.PI/5),mat(i%2?"#ffefd2":"#ef7f62"),0,0,0,zarf);dil.scale.y=1.15}
    M(sil(.3,.22,.3,8),"#ef7f62",0,-1.25,0,zarf);M(kutu(.75,.42,.75),"#9a6a43",0,.2,0,balon);M(kutu(.82,.09,.82),"#70492f",0,.43,0,balon);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const ip=M(sil(.012,.012,1.1,4),"#5b4636",a[0]*.3,.9,a[1]*.3,balon);ip.rotation.z=a[0]*.09;ip.rotation.x=-a[1]*.09});
    hale("#ffb55e",1.3,balon,0,1.1,0,.7);
    const inis=yer(-4.2,2.6);
    E.odak=V(-3.2,1.2,1.8);E.yakin=1.55;E.sure=12;
    E.gel=t=>{
      const a=cik(ara(t,0,4.5)),c=ara(t,8.5,12);
      balon.position.lerpVectors(V(-12,6,1),V(inis.x-.5,inis.y,inis.z+.3),a);balon.position.y+=Math.sin(t*2)*.08*(1-a)+c*c*9;balon.position.x-=c*c*4;
      kitap.visible=t>9.4;
      if(t<4.8){d.position.set(balon.position.x,balon.position.y+.1,balon.position.z);d.kalk();d.rotation.y=.6;d.kol[1].rotation.z=2.4+Math.sin(t*8)*.35}
      else{d.kol[1].rotation.z=.18;const h=ara(t,4.8,5.6);
        if(t<5.6){d.position.lerpVectors(V(inis.x-.5,inis.y+.45,inis.z+.3),inis,h);d.position.y+=Math.sin(h*Math.PI)*.7}
        else if(t<8.6)yurut(d,inis,P,ara(t,5.8,8.6));
        else{d.position.copy(P);d.rotation.y=lerp(1.6,.55,ara(t,8.6,9.4));d.otur(.12);d.kol.forEach(k=>k.rotation.x=-1.1*ara(t,9,9.6))}}
      const o=yay(ara(t,7,8.6));ortu.scale.set(Math.max(.001,o),1,Math.max(.001,o));
    };
    E.bos=T=>{d.bas.rotation.x=.22+Math.sin(T*.7)*.05;d.bas.rotation.y=Math.sin(T*.23)*.15;d.govde.scale.y=1+Math.sin(T*1.8)*.012};
  }

  if(id==="cicek"){
    const renk=["#fff4f0","#ffd45e","#ff8f9e","#b79bff","#8fd4ff"],liste=[];
    for(let i=0;i<90;i++){let x,z,n=0;do{const a=R()*6.283,r=1.4+Math.sqrt(R())*3.9;x=Math.cos(a)*r;z=Math.sin(a)*r;n++}while(n<20&&!ada.bos(x,z));
      const f=G(g,x,Y(x,z),z);const h=.14+R()*.18;M(sil(.012,.018,h,4),"#4f9a55",0,h/2,0,f);
      const bas=G(f,0,h,0),c=renk[(R()*renk.length)|0];for(let p=0;p<5;p++){const y=M(kure(.05,6,5),mat(c,{emissive:c,emissiveIntensity:.18}),Math.cos(p*1.257)*.055,0,Math.sin(p*1.257)*.055,bas);y.scale.y=.45;y.castShadow=false}
      M(kure(.032,6,5),"#ffc83d",0,.015,0,bas);f.scale.setScalar(.9+R()*.5);liste.push({f,d:Math.hypot(x+5,z-3),s:f.scale.x,bas})}
    const kel=kelebek("#ffb23e");gecici.add(kel);
    E.odak=V(0,.3,1);E.yakin=1.4;E.sure=9;
    E.gel=t=>{const k=ara(t,0,8);kel.position.set(-5.5+k*11,.9+Math.sin(t*3)*.35,3-Math.sin(k*Math.PI)*2+Math.sin(t*2)*.6);kel.rotation.y=1.57;kel.cirp(t);
      liste.forEach(o=>o.f.scale.setScalar(Math.max(.001,o.s*yay(ara(t,.6+o.d*.6,1.8+o.d*.6)))))};
    const k1=kelebek("#8fd4ff"),k2=kelebek("#ff8fb0");g.add(k1,k2);
    E.bos=(T,gece)=>{liste.forEach((o,i)=>o.bas.rotation.z=Math.sin(T*1.6+i)*.12);
      [k1,k2].forEach((k,i)=>{k.visible=gece<.5;const a=T*(.35+i*.11)+i*3;k.position.set(Math.cos(a)*3.2,1+Math.sin(T*2+i)*.35,Math.sin(a*1.3)*2.4);k.rotation.y=-a;k.cirp(T+i)})};
  }

  if(id==="golet"){
    const P=yer(3.05,1.35),gol=G(g,P.x,P.y,P.z);
    const cukur=M(new THREE.CircleGeometry(1.25,26),"#2f5d6b",0,.025,0,gol);cukur.rotation.x=-Math.PI/2;
    const su=M(new THREE.CircleGeometry(1.14,26),mat("#57c3da",{roughness:.15,emissive:"#1d6f94",emissiveIntensity:.35,flatShading:false}),0,.045,0,gol);su.rotation.x=-Math.PI/2;
    const taslar=[];for(let i=0;i<17;i++){const a=i/17*6.283;if(Math.abs(a-.7)<.35)continue;taslar.push(M(tas(.14+R()*.09),"#b9b4c4",Math.cos(a)*1.24,.05,Math.sin(a)*1.24,gol))}
    const niluf=[[-.4,.2],[.35,-.35],[.1,.55]].map(a=>{const n=M(new THREE.CircleGeometry(.17,10,.4,5.6),mat("#5aa862",{side:2}),a[0],.06,a[1],gol);n.rotation.x=-Math.PI/2;return n});
    /* şelale: gölün ağzından ada kenarına akar, sonra aşağı dökülür */
    const d=V(Math.cos(.7),0,Math.sin(.7)),agiz=V(P.x+d.x*1.15,P.y+.05,P.z+d.z*1.15),uc=ada.kenar(Math.atan2(agiz.z,agiz.x),1.0);
    const yol=G(g);const boy=agiz.distanceTo(uc);const ark=M(kutu(.42,.05,boy),su.material,(agiz.x+uc.x)/2,Math.max(agiz.y,uc.y)+.01,(agiz.z+uc.z)/2,yol);ark.lookAt(uc.x,ark.position.y,uc.z);
    const dok=tozlar(260,"#d4f4ff",.34,g);
    const bl=bulut(gecici,1.5,"#c9d2e8"),yag=tozlar(90,"#bfe4ff",.13,gecici);
    E.odak=V(3.3,.6,1.8);E.yakin=1.9;E.sure=10;
    E.gel=t=>{
      const a=cik(ara(t,0,3)),c=ara(t,7.5,10);bl.position.set(lerp(12,P.x,a)-c*c*12,P.y+3.1,P.z);
      yag.visible=t>2.6&&t<7.4;for(let i=0;i<90;i++){const k=(t*1.3+i*.173)%1;yag.koy(i,bl.position.x+Math.sin(i*7.3)*1,P.y+2.8-k*2.8,P.z+Math.cos(i*3.1)*.8)}yag.bitti();
      const s=yum(ara(t,3,6.6));su.scale.setScalar(Math.max(.001,s));cukur.scale.setScalar(Math.max(.001,yum(ara(t,2.4,3.6))));
      taslar.forEach((o,i)=>o.scale.setScalar(Math.max(.001,yay(ara(t,3+i*.1,4.2+i*.1)))));niluf.forEach((o,i)=>o.scale.setScalar(Math.max(.001,yay(ara(t,6+i*.4,7.4+i*.4)))));
      yol.visible=t>6.4;dok.material.opacity=ara(t,6.6,8);
    };
    E.bos=T=>{su.material.emissiveIntensity=.32+Math.sin(T*2)*.06;niluf.forEach((n,i)=>n.rotation.z=T*.1+i*2);
      for(let i=0;i<260;i++){const k=(T*.55+i*.0777)%1,y=((i*.37)%1-.5)*.36;dok.koy(i,uc.x+d.x*k*.7-d.z*y,uc.y-k*k*4.2,uc.z+d.z*k*.7+d.x*y)}dok.bitti()};
  }

  if(id==="ev"){
    const P=yer(2.5,-2.3),ev=G(g,P.x,P.y,P.z);ev.rotation.y=-.35;const par=[];
    const ekle=(m,sira)=>{par.push({m,s:sira,y:m.position.y,x:m.position.x,z:m.position.z,ry:m.rotation.y,rz:m.rotation.z});return m};
    for(let i=0;i<6;i++)ekle(M(kutu(2,.23,1.6),i%2?"#f3dcc0":"#ebcfae",0,.12+i*.23,0,ev),i);
    [-1,1].forEach((s,i)=>{const c=M(kutu(1.34,.14,1.92),"#c4586a",.56*s,1.76,0,ev);c.rotation.z=-.64*s;ekle(c,7+i)});
    const uc=new THREE.Shape([new THREE.Vector2(-1,0),new THREE.Vector2(1,0),new THREE.Vector2(0,.74)]);
    ekle(M(new THREE.ExtrudeGeometry(uc,{depth:1.56,bevelEnabled:false}),"#ebcfae",0,1.38,-.78,ev),6);
    ekle(M(kutu(.46,.78,.08),"#8a5a44",-.45,.4,.81,ev),9);
    const cam=mat("#ffd98c",{emissive:"#ffb347",emissiveIntensity:.2});cam.userData.cam=1;
    ekle(M(kutu(.5,.46,.07),cam,.42,.72,.81,ev),10);ekle(M(kutu(.07,.4,.5),cam,1.01,.74,0,ev),11);
    ekle(M(kutu(.06,.46,.08),"#8a5a44",.42,.72,.83,ev),10);ekle(M(kutu(.28,.75,.28),"#a4707a",.52,1.95,-.3,ev),12);
    const duman=[0,1,2,3,4].map(()=>{const m=new THREE.MeshStandardMaterial({color:"#fff",transparent:true,depthWrite:false});const o=M(tas(.14,1),m,0,0,0,ev);o.castShadow=false;return o});
    const h=hale("#ffb347",2.2,ev,.5,.75,1.1,0);
    E.odak=V(P.x,P.y+1,P.z);E.yakin=2;E.sure=9;
    E.gel=t=>{par.forEach((p,i)=>{const k=cik(ara(t,.4+p.s*.45,2+p.s*.45)),q=1-k;p.m.visible=t>.4+p.s*.45;
      p.m.position.set(p.x+Math.sin(i*4+t*2)*q*1.5,p.y-q*5,p.z+Math.cos(i*3+t*2)*q*1.5);p.m.rotation.y=p.ry+q*5;p.m.rotation.z=p.rz+q*(i%2?1:-1)});
      duman.forEach(o=>o.visible=t>7.4)};
    E.bos=(T,gece)=>{cam.emissiveIntensity=.15+gece*1.5;h.material.opacity=gece*.5;
      duman.forEach((o,i)=>{const k=(T*.16+i/5)%1;o.position.set(.52+Math.sin(k*5+i)*.15+k*.5,2.4+k*1.5,-.3);o.scale.setScalar(.5+k*1.4);o.material.opacity=(1-k)*.55*Math.min(1,k*5)})};
  }

  if(id==="mert"){
    const P=yer(-4.45,-.1),m=insan({ust:"#f2b33d",sac:"#2d2430",alt:"#3b5f73"});g.add(m);m.position.copy(P);
    const sh=new THREE.Shape([new THREE.Vector2(0,.55),new THREE.Vector2(.38,0),new THREE.Vector2(0,-.4),new THREE.Vector2(-.38,0)]);
    const uc=G(g);M(new THREE.ShapeGeometry(sh),mat("#ff6f61",{side:2,emissive:"#ff6f61",emissiveIntensity:.25}),0,0,0,uc);
    const kuyruk=[0,1,2,3].map(i=>M(tas(.07),["#ffd45e","#8fd4ff"][i%2],0,0,0,g));
    const ipG=new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,1,0)]),ip=new THREE.Line(ipG,new THREE.LineBasicMaterial({color:"#ffffff",transparent:true,opacity:.55}));ip.frustumCulled=false;g.add(ip);
    const ucak=G(gecici);const tri=(a,b,c,r)=>{const q=new THREE.BufferGeometry().setFromPoints([a,b,c]);q.computeVertexNormals();M(q,mat(r,{side:2}),0,0,0,ucak)};
    tri(V(0,0,1.7),V(-1.2,.12,-.9),V(0,0,-.7),"#f6f7fb");tri(V(0,0,1.7),V(1.2,.12,-.9),V(0,0,-.7),"#e4e8f4");tri(V(0,0,1.7),V(0,-.45,-.8),V(0,0,-.7),"#cfd6ea");
    E.odak=V(-4,1.4,.4);E.yakin=1.6;E.sure=11;
    E.gel=t=>{
      const a=cik(ara(t,0,4.5)),c=ara(t,5.6,9),in_=V(P.x,P.y+.55,P.z);
      ucak.position.lerpVectors(V(-13,7,6),in_,a);ucak.position.y+=Math.sin(a*Math.PI)*1.2;
      ucak.rotation.set(0,1.2,Math.sin(t*2)*.2*(1-a));if(t>5.6){ucak.position.lerpVectors(in_,V(12,8,-6),c*c);ucak.rotation.y=2.1}
      if(t<5){m.position.copy(ucak.position);m.position.y+=.02;m.otur(.2);m.rotation.y=1.2}
      else{const h=ara(t,5,5.8);m.kalk();m.position.copy(P);m.position.y+=Math.sin(h*Math.PI)*.8;m.rotation.y=lerp(1.2,.5,h)}
      const u=cik(ara(t,7,10.5));uc.visible=ip.visible=t>7;kuyruk.forEach(k=>k.visible=t>7);E._u=u;
    };
    E._u=1;
    E.bos=T=>{const u=E._u,x=lerp(P.x+.3,P.x-.4,u)+Math.sin(T*.9)*.5,y=lerp(P.y+1,P.y+3.6,u)+Math.sin(T*1.4)*.22,z=P.z-u*1.2;
      uc.position.set(x,y,z);uc.rotation.z=Math.sin(T*1.1)*.3;kuyruk.forEach((k,i)=>k.position.set(x+Math.sin(T*3-i)*.12*(i+1),y-.55-i*.24,z));
      m.kol[1].rotation.z=2.2+Math.sin(T*.9)*.15;m.bas.rotation.x=-.3;const el=V(P.x+.42,P.y+1.12,P.z);const a=ipG.attributes.position;a.setXYZ(0,el.x,el.y,el.z);a.setXYZ(1,x,y-.2,z);a.needsUpdate=true};
  }

  if(id==="degirmen"){
    const P=yer(-.5,-3.9),d=G(g,P.x,P.y,P.z),halka=[];
    for(let i=0;i<5;i++)halka.push(M(sil(.62-i*.07,.69-i*.07,.5,9),i%2?"#e9e2d4":"#dcd3c4",0,.25+i*.5,0,d));
    const sapka=M(koni(.52,.75,9),"#5d7fb8",0,2.85,0,d);M(kutu(.34,.55,.1),"#8a5a44",0,.3,.64,d);
    const cark=G(d,0,2.4,.62);M(kure(.11),"#8a5a44",0,0,0,cark);
    for(let i=0;i<4;i++){const k=G(cark);k.rotation.z=i*1.5708;M(kutu(.07,1.5,.05),"#8a5a44",0,.75,0,k);M(kutu(.36,1.05,.03),"#fdf6e4",.2,.92,0,k)}
    const ruz=tozlar(70,"#ffffff",.16,gecici);
    E.odak=V(P.x,P.y+1.6,P.z);E.yakin=1.8;E.sure=9;let hiz=1;
    E.gel=t=>{halka.forEach((h,i)=>{const k=cik(ara(t,.5+i*.7,1.8+i*.7)),q=1-k,a=i*2+t*4;h.visible=t>.5+i*.7;h.position.set(Math.cos(a)*q*4,.25+i*.5+q*2.5,Math.sin(a)*q*4);h.rotation.y=q*8});
      sapka.position.y=2.85+(1-cik(ara(t,4.5,5.8)))*5;sapka.visible=t>4.5;cark.scale.setScalar(Math.max(.001,yay(ara(t,5.8,7.4))));hiz=1+4*Math.sin(Math.PI*ara(t,6.5,9));
      ruz.material.opacity=Math.sin(Math.PI*ara(t,0,7));for(let i=0;i<70;i++){const a=t*4+i*.35,r=1+(i%9)*.12;ruz.koy(i,P.x+Math.cos(a)*r,P.y+(i/70)*3,P.z+Math.sin(a)*r)}ruz.bitti()};
    let aci=0,son=0;E.bos=T=>{const dt=Math.min(.1,T-son);son=T;aci-=dt*.7*hiz;cark.rotation.z=aci};
  }

  if(id==="adacik"){
    const P=V(5.7,.9,-4.3),a=G(g,P.x,P.y,P.z);
    M(sil(1.35,1.2,.28,11),"#8ccf6e",0,0,0,a);const alt=M(koni(1.2,2,9),"#8b6f86",0,-1.12,0,a);alt.rotation.x=Math.PI;
    M(sil(.1,.16,.8,6),"#7a5142",.3,.5,-.2,a);[[.3,1.15,-.2,.55],[.05,1.45,-.2,.4],[.6,1.4,-.25,.34]].forEach(q=>M(tas(q[3],1),"#5fb77a",q[0],q[1],q[2],a));
    M(tas(.28),"#aaa3b8",-.6,.22,.3,a);
    const bas=ada.kenar(Math.atan2(P.z,P.x),.92),son=V(P.x-1,P.y+.14,P.z+.75),tahta=[];
    for(let i=0;i<11;i++){const k=(i+.5)/11,p=V().lerpVectors(bas,son,k);p.y-=Math.sin(k*Math.PI)*.35;const t=M(kutu(.6,.07,.2),"#b98a5e",p.x,p.y,p.z,g);t.lookAt(son.x,p.y,son.z);tahta.push({t,y:p.y})}
    E.odak=V(4.2,.8,-3);E.yakin=1.55;E.sure=9;
    E.gel=t=>{const k=cik(ara(t,0,4.5));a.position.set(lerp(P.x+10,P.x,k),lerp(P.y-4,P.y,k),lerp(P.z-6,P.z,k));a.rotation.y=(1-k)*2;
      tahta.forEach((q,i)=>{const h=yay(ara(t,4.6+i*.25,5.6+i*.25));q.t.visible=t>4.6+i*.25;q.t.position.y=q.y-(1-h)*1.4})};
    E.bos=T=>{if(a.position.distanceTo(P)<.2)a.position.y=P.y+Math.sin(T*.6)*.05};
  }

  if(id==="balina"){
    const b=G(g),govde=G(b);const ust=yumusak("#6d8fd6"),karin=yumusak("#dfe9fb");
    const u=M(kure(1,24,16),ust,0,0,0,govde);u.scale.set(.82,.66,1.7);const k=M(kure(1,24,16),karin,0,-.13,.08,govde);k.scale.set(.76,.57,1.56);
    [-1,1].forEach(s=>{M(kure(.07),mat("#1d2140"),.7*s,.02,1.05,govde)});
    const yuz=[-1,1].map(s=>{const p=G(govde,.66*s,-.3,.35);const y=M(kure(.55,12,8),ust,.4*s,0,-.15,p);y.scale.set(1,.12,.45);y.rotation.y=.4*s;return p});
    const q=G(govde,0,.05,-1.5);const q1=M(koni(.42,1.2,12),ust,0,0,-.35,q);q1.rotation.x=-Math.PI/2;
    [-1,1].forEach(s=>{const y=M(kure(.45,12,8),ust,.34*s,0,-1.05,q);y.scale.set(1,.12,.5);y.rotation.y=.55*s});
    const fis=tozlar(40,"#cfeaff",.18,b);
    const sis=[0,1,2,3,4].map(i=>bulut(gecici,1.2+i*.2));
    E.odak=V(0,1.6,-2);E.yakin=1;E.sure=13;
    const yorunge=(a,v)=>v.set(Math.cos(a)*7.4,2.6+Math.sin(a*2)*.5,Math.sin(a)*4.6-3.2);
    E._k=1;
    E.gel=t=>{E._k=yum(ara(t,6,11));const c=yum(ara(t,1.5,6));
      E._giris=V(lerp(-9,-4.5,c),-6+c*9+Math.sin(c*Math.PI)*1.4,lerp(3,1,c));E._egim=Math.cos(c*Math.PI/2)*-.7;
      sis.forEach((s,i)=>{s.position.set(-8+i*1.3,-4+Math.sin(ara(t,.3+i*.15,3)*Math.PI)*1.8,2.5);s.visible=t<3.6})};
    const h=V(),h2=V();E._t0=0;
    E.bos=T=>{const a=2.6-T*.11;yorunge(a,h);yorunge(a-.05,h2);
      if(E._giris&&E._k<1){b.position.lerpVectors(E._giris,h,E._k);b.rotation.set(E._egim*(1-E._k),lerp(1.3,Math.atan2(h2.x-h.x,h2.z-h.z),E._k),0,"YXZ")}
      else{b.position.copy(h);b.rotation.set(0,Math.atan2(h2.x-h.x,h2.z-h.z),0)}
      q.rotation.x=Math.sin(T*1.5)*.28;yuz.forEach((p,i)=>p.rotation.z=(i?1:-1)*Math.sin(T*1.5)*.3);
      const f=(T%7)/1.6;fis.visible=f<1;for(let i=0;i<40;i++){const s=(i%8-4)*.07;fis.koy(i,s*f*3,.65+Math.sin(f*Math.PI*.8)*(.8+(i%5)*.16),.8+Math.cos(i)*f*.4)}fis.bitti()};
  }

  /* ---------- gece olayları ---------- */
  if(id==="yildiz"){
    const P=yer(-1.55,2.85);const kr=G(g,P.x,P.y,P.z);
    const cm=isik("#ffe9a8",1.1);cm.flatShading=true;
    const bk=M(new THREE.OctahedronGeometry(.3),cm,0,.55,0,kr);bk.scale.y=1.5;
    [[-.3,.14,.1,.5],[.28,.12,-.05,-.4]].forEach(q=>{const s=M(new THREE.OctahedronGeometry(.13),cm,q[0],q[1],q[2],kr);s.scale.y=1.8;s.rotation.z=q[3]});
    for(let i=0;i<7;i++)M(tas(.11+R()*.06),"#8f86a8",Math.cos(i)*.45,.04,Math.sin(i)*.45,kr);
    const h=hale("#ffd97a",2,kr,0,.55,0,.6);
    const bas=hale("#fff6d6",1.6,gecici),iz=tozlar(80,"#ffdf9a",.3,gecici),pat=tozlar(90,"#fff0bd",.22,gecici);
    const a=V(10,10,-8),orta=V(1,6,1);
    const yol=k=>V().set(lerp(lerp(a.x,orta.x,k),lerp(orta.x,P.x,k),k),lerp(lerp(a.y,orta.y,k),lerp(orta.y,P.y+.4,k),k),lerp(lerp(a.z,orta.z,k),lerp(orta.z,P.z,k),k));
    E.odak=V(P.x,P.y+1,P.z);E.yakin=1.8;E.sure=8.5;E.parla=0;
    E.gel=t=>{const k=ara(t,1,3.8),kk=k*k;const s=t<1?1+Math.sin(t*30)*.3:1;
      bas.position.copy(yol(kk));bas.scale.setScalar(1.6*s);bas.visible=t<3.8;
      iz.visible=t>1&&t<4.6;iz.material.opacity=1-ara(t,3.8,4.6);for(let i=0;i<80;i++){const p=yol(kis(kk-i*.004));iz.koy(i,p.x+Math.sin(i*12)*i*.002,p.y+Math.cos(i*7)*i*.002,p.z)}iz.bitti();
      const e=ara(t,3.8,5.6);pat.visible=e>0&&e<1;pat.material.opacity=1-e;for(let i=0;i<90;i++){const u=i*2.4,v=(i%9)/9*1.4,r=cik(e)*(1.2+(i%7)*.25);pat.koy(i,P.x+Math.cos(u)*Math.cos(v)*r,P.y+.4+Math.sin(v)*r-e*e,P.z+Math.sin(u)*Math.cos(v)*r)}pat.bitti();
      kr.scale.setScalar(Math.max(.001,yay(ara(t,3.9,5.6))));kr.visible=t>3.9;E.parla=Math.sin(Math.PI*ara(t,3.7,5))};
    E.bos=(T,gece)=>{bk.rotation.y=T*.7;bk.position.y=.55+Math.sin(T*1.3)*.08;h.material.opacity=.22+gece*.5+Math.sin(T*2)*.06+(E.parla||0);h.scale.setScalar(2+(E.parla||0)*6)};
    E.lamba={p:V(P.x,P.y+.8,P.z),c:"#ffd27a",i:5};
  }

  if(id==="ates"){
    const P=yer(-1.75,.55),a=G(g,P.x,P.y,P.z),odun=[];
    for(let i=0;i<5;i++){const k=G(a);k.rotation.y=i*1.2566;const o=M(sil(.06,.075,.62,6),"#74492f",0,.14,.17,k);o.rotation.x=-1.1;odun.push(k)}
    for(let i=0;i<9;i++)M(tas(.1),"#8d8799",Math.cos(i*.698)*.45,.05,Math.sin(i*.698)*.45,a);
    const alev=["#ff7a2f","#ffb13d","#ffe27a"].map((c,i)=>{const o=M(koni(.2-i*.05,.6-i*.12,7),isik(c,1.4),0,.38-i*.04,i*.03,a);o.castShadow=false;return o});
    const h=hale("#ff9a3c",2.6,a,0,.5,0,.5),kiv=tozlar(30,"#ffc061",.11,a);
    const k=hale("#ffe2a0",.8,gecici);
    E.odak=V(P.x,P.y+.7,P.z);E.yakin=2.3;E.sure=8;E.yan=1;
    E.gel=t=>{odun.forEach((o,i)=>{const q=cik(ara(t,.4+i*.35,1.6+i*.35));o.visible=t>.4+i*.35;o.position.set(Math.sin(i*1.26)*(1-q)*3,(1-q)*1.5,Math.cos(i*1.26)*(1-q)*3)});
      const d=ara(t,3.2,5);k.visible=t>2.6&&t<5.1;k.position.set(P.x+Math.sin(d*9)*(1-d)*1.2,lerp(P.y+6,P.y+.3,d*d),P.z);E.yan=yay(ara(t,5,6.4))};
    E.bos=(T,gece)=>{const y=E.yan;alev.forEach((o,i)=>{o.visible=y>0;o.scale.set(y,y*(1+Math.sin(T*(9+i*3)+i)*.18),y);o.rotation.y=T*(1+i)});
      h.material.opacity=y*(.15+gece*.45+Math.sin(T*11)*.04);kiv.visible=y>.5;for(let i=0;i<30;i++){const q=(T*.5+i*.111)%1;kiv.koy(i,Math.sin(i*3+T*2)*.22*q,.4+q*1.6,Math.cos(i*5+T)*.22*q)}kiv.bitti()};
    E.lamba={p:V(P.x,P.y+.6,P.z),c:"#ff8c3a",i:7};
  }

  if(id==="bocek"){
    const N=70,t_=tozlar(N,"#e6ff8a",.24,g),ev=[];for(let i=0;i<N;i++){const a=R()*6.283,r=1+R()*4.6;ev.push([Math.cos(a)*r,.3+R()*1.7,Math.sin(a)*r*.9,R()*6.28,R()])}
    E.odak=V(0,.9,.8);E.yakin=1.35;E.sure=8;E.k=null;
    E.gel=t=>{E.k=t};
    E.bos=(T,gece)=>{t_.material.opacity=.25+gece*.75;ev.forEach((e,i)=>{const d=E.k===null?1:cik(ara(E.k,.5+e[4]*3.5,3.5+e[4]*3.5));
      const gir=E.k!==null&&E.k<7?Math.sin(E.k*1.6+i)*(1-ara(E.k,4,7))*1.2:0;
      t_.koy(i,e[0]+Math.sin(T*.6+e[3])*.4+gir,Y(e[0],e[2])+e[1]*d+Math.sin(T*1.4+e[3])*.18*d-(d?0:3),e[2]+Math.cos(T*.5+e[3])*.4)});t_.bitti()};
  }

  if(id==="aras"){
    const P=yer(4.35,-.55),a=insan({ust:"#5a54b8",sac:"#4a2f22",alt:"#2e2b52"});g.add(a);
    const tel=G(g,P.x-.65,P.y,P.z+.25);[0,2.1,4.2].forEach(q=>{const b=M(sil(.02,.025,.8,5),"#c9a25e",Math.cos(q)*.17,.36,Math.sin(q)*.17,tel);b.rotation.z=Math.cos(q)*.4;b.rotation.x=-Math.sin(q)*.4});
    const boru=G(tel,0,.82,0);M(sil(.12,.09,.85,12),yumusak("#e8e4f4"),0,0,0,boru).rotation.x=Math.PI/2;M(sil(.13,.13,.08,12),"#c9a25e",0,0,.42,boru).rotation.x=Math.PI/2;
    boru.rotation.set(-.75,-.9,0,"YXZ");
    const yol=[];for(let i=0;i<14;i++){const m=new THREE.MeshBasicMaterial({color:"#dfe6ff",transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});yol.push(M(kutu(.55,.05,.3),m,0,0,0,gecici))}
    const bas=V(9,6.5,1.5),ayak=(k,v)=>v.lerpVectors(bas,P,k);
    E.odak=V(5,2,0);E.yakin=1.5;E.sure=10;
    E.gel=t=>{yol.forEach((o,i)=>{const k=(i+.5)/14;ayak(k,o.position);o.position.y-=.06;o.lookAt(P);o.material.opacity=.7*ara(t,.3+i*.12,1+i*.12)*(1-ara(t,7.6,9))});
      const y=ara(t,2.6,7);ayak(y,a.position);a.kalk();a.rotation.y=Math.atan2(P.x-bas.x,P.z-bas.z);if(y<1&&y>0)a.yuru(y*34);else if(y>=1)a.rotation.y=lerp(a.rotation.y,-1.1,ara(t,7,7.8));a.visible=t>2.4;
      tel.scale.setScalar(Math.max(.001,yay(ara(t,7.6,9))));tel.visible=t>7.6};
    a.position.copy(P);a.rotation.y=-1.1;
    E.bos=T=>{a.bas.rotation.x=-.28+Math.sin(T*.4)*.14;a.kol[0].rotation.x=-.7};
  }

  if(id==="fener"){
    const direk=[[-5,1.9],[-2.6,-2.9],[1.4,-.9-2.6],[4.6,-2.1]].map(q=>yer(q[0],q[1]));
    const dg=direk.map(p=>{const d=G(g,p.x,p.y,p.z);M(sil(.04,.055,2.5,6),"#7a5a48",0,1.25,0,d);return d});
    const isl=[],ipler=[];
    for(let s=0;s<3;s++){const a=direk[s].clone().add(V(0,2.45,0)),b=direk[s+1].clone().add(V(0,2.45,0));const egri=k=>V().lerpVectors(a,b,k).add(V(0,-Math.sin(k*Math.PI)*.55,0));
      const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:20},(_,i)=>egri(i/19))),new THREE.LineBasicMaterial({color:"#5c4a5e"}));g.add(ln);ipler.push(ln);
      for(let i=1;i<6;i++){const p=egri(i/6),f=G(g);const c=["#ffb45e","#ff7e6b","#ffd878"][(s+i)%3];M(kure(.13,10,8),isik(c,.9),0,-.16,0,f).scale.y=1.2;M(sil(.05,.05,.05,6),"#5c4a5e",0,-.01,0,f);const h=hale(c,.95,f,0,-.16,0,.4);isl.push({f,p,h})}}
    E.odak=V(0,2,-1);E.yakin=1.3;E.sure=10;E.k=null;
    E.gel=t=>{E.k=t;dg.forEach((d,i)=>d.scale.y=Math.max(.001,yay(ara(t,.3+i*.2,1.6+i*.2))));ipler.forEach((l,i)=>l.visible=t>1.8+i*.3)};
    E.bos=(T,gece)=>{isl.forEach((o,i)=>{const d=E.k===null?1:cik(ara(E.k,2+i*.22,5.5+i*.22));o.f.position.set(o.p.x+Math.sin(T+i)*.02+(1-d)*Math.sin(i*5)*2,o.p.y-(1-d)*9,o.p.z+(1-d)*Math.cos(i*3)*2);o.f.rotation.z=Math.sin(T*1.3+i)*.09;o.h.material.opacity=.1+gece*.5})};
    E.lamba={p:V(-.5,2.4,-2.6),c:"#ffb45e",i:6};
  }

  if(id==="mantar"){
    const l=[];[[-4.1,2.6,1],[-4.55,2.05,.65],[-3.55,3.05,.55],[-4.9,1.0,.5],[4.5,1.9,.7],[4.85,.9,.5],[.9,4.1,.55],[1.35,3.8,.4]].forEach((q,i)=>{
      const p=yer(q[0],q[1]),m=G(g,p.x,p.y,p.z);const c=i%3?"#6ff0e0":"#c79bff";M(sil(.06,.09,.34,7),yumusak("#eee6f4"),0,.17,0,m);
      const s=M(new THREE.SphereGeometry(.24,14,8,0,6.283,0,1.6),isik(c,.6),0,.3,0,m);const h=hale(c,1.2,m,0,.35,0,.4);l.push({m,h,s:q[2]*1.25,mat:s.material})});
    const sp=tozlar(60,"#9ffff0",.12,gecici);
    E.odak=V(-4,.5,2.4);E.yakin=2.2;E.sure=7.5;
    E.gel=t=>{l.forEach((o,i)=>o.m.scale.setScalar(Math.max(.001,o.s*yay(ara(t,.8+i*.45,2.4+i*.45)))));sp.material.opacity=Math.sin(Math.PI*ara(t,0,7));for(let i=0;i<60;i++){const q=(t*.35+i*.083)%1;sp.koy(i,-4.1+Math.sin(i*7)*1.2,.1+q*1.5,2.4+Math.cos(i*4)*1)}sp.bitti()};
    l.forEach(o=>o.m.scale.setScalar(o.s));
    E.bos=(T,gece)=>l.forEach((o,i)=>{o.h.material.opacity=gece*(.45+Math.sin(T*1.5+i)*.15)});
  }

  if(id==="baykus"){
    const P=yer(-1.35,-2.3);const d=G(g,P.x,P.y,P.z);M(sil(.08,.11,1.25,7),"#7a5142",0,.62,0,d);M(kutu(.72,.1,.16),"#7a5142",0,1.27,0,d);
    const b=G(g),gov=M(kure(.27,16,12),yumusak("#a9825f"),0,.28,0,b);gov.scale.set(1,1.15,.95);M(kure(.2,14,10),yumusak("#eddcc0"),0,.22,.11,b);
    const bas=G(b,0,.64,0);M(kure(.23,16,12),yumusak("#a9825f"),0,0,0,bas);const goz=[-1,1].map(s=>{M(kure(.095,12,10),yumusak("#fff3dc"),.09*s,.01,.17,bas);M(koni(.06,.14,4),"#8a6446",.14*s,.2,0,bas);const g_=M(kure(.05,10,8),isik("#ffc93d",.7),.09*s,.01,.255,bas);M(kure(.024,8,6),mat("#20182c"),.09*s,.01,.298,bas);return g_});
    M(koni(.035,.08,4),"#e29a3f",0,-.06,.23,bas).rotation.x=Math.PI;
    const kan=[-1,1].map(s=>{const p=G(b,.25*s,.42,0);const w=M(kure(.3,12,8),yumusak("#8a6446"),.04*s,-.14,-.02,p);w.scale.set(.25,.85,.6);return p});
    const kon=V(P.x,P.y+1.32,P.z),bas_=V(8,9,-7);
    E.odak=V(P.x,P.y+1.6,P.z);E.yakin=2.3;E.sure=9;E.k=1;
    E.gel=t=>{E.k=ara(t,.6,5.6)};
    E.bos=T=>{const k=yum(E.k),u=1-k;b.position.lerpVectors(bas_,kon,k);b.position.x+=Math.sin(k*Math.PI*2)*2.5*u;b.position.y+=Math.sin(k*Math.PI)*1.2;
      b.rotation.y=u*-1.2+.15;kan.forEach((p,i)=>p.rotation.z=(i?1:-1)*(E.k<.98?1.4+Math.sin(T*11)*.8:0));
      bas.rotation.y=Math.sin(T*.37)*.8*(E.k>=1);const kirp=(T%4.3)<.16?.1:1;bas.children.forEach(o=>{if(o.material.emissiveIntensity>.5)o.scale.y=kirp})};
  }

  if(id==="takim"){
    const P=yer(1.15,-1.15),s=G(g,P.x,P.y,P.z);M(sil(.34,.46,.3,8),"#b3adc2",0,.15,0,s);M(sil(.28,.3,.14,8),"#cdc8da",0,.37,0,s);
    const kure_=M(tas(.17,0),isik("#bcd2ff",1),0,.75,0,s);const h=hale("#a9c4ff",1.3,s,0,.75,0,.5);
    /* gökte kedi şekli: kameraya bağlı katmanda */
    const gok=G();const N=[[-.9,-.55],[-.62,-.05],[-.7,.55],[-.4,.3],[-.12,.56],[-.14,-.02],[.45,-.08],[.8,-.5],[1.05,-.05],[.95,.45],[.3,-.55],[-.3,-.55]];
    const K=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,1],[5,6],[6,7],[7,8],[8,9],[6,10],[10,11],[11,0]];
    const yild=N.map(q=>{const h_=hale("#e8f0ff",.34,gok,q[0],q[1],0,1);h_.material.depthTest=false;return h_});
    const cizgi=K.map(k=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(...N[k[0]],0),V(...N[k[0]],0)]),new THREE.LineBasicMaterial({color:"#b9ccff",transparent:true,opacity:.6,depthTest:false}));gok.add(l);return{l,a:V(...N[k[0]],0),b:V(...N[k[1]],0)}});
    E.gok=gok;E.odak=V(0,3,0);E.yakin=.95;E.sure=10;E.k=null;
    E.gel=t=>{E.k=t};
    E.bos=(T,gece)=>{kure_.rotation.y=T;kure_.position.y=.75+Math.sin(T*1.4)*.05;h.material.opacity=.2+gece*.45;
      yild.forEach((y,i)=>{const d=E.k===null?1:cik(ara(E.k,.5+i*.2,3+i*.2));y.position.set(N[i][0]+(1-d)*Math.sin(i*9)*2,N[i][1]+(1-d)*Math.cos(i*5)*2,0);y.material.opacity=gece*(.8+Math.sin(T*2+i)*.2);y.scale.setScalar(.34*(E.k===null?1:1+Math.sin(Math.PI*ara(E.k,8,9.5))))});
      cizgi.forEach((c,i)=>{const d=E.k===null?1:ara(E.k,4+i*.3,4.6+i*.3);const a=c.l.geometry.attributes.position;const u=V().lerpVectors(c.a,c.b,d);a.setXYZ(1,u.x,u.y,0);a.needsUpdate=true;c.l.visible=d>0;c.l.material.opacity=.55*gece})};
  }

  if(id==="kuzey"){
    /* kendisi gökyüzü gölgelendiricisinde çizilir; adada küçük bir kuzey taşı kalır */
    const P=yer(-4.3,-2.5),s=G(g,P.x,P.y,P.z);const c=mat("#7dffc8",{emissive:"#2fd69a",emissiveIntensity:.6});
    const k=M(new THREE.OctahedronGeometry(.3),c,0,.75,0,s);k.scale.y=2.4;M(sil(.3,.42,.2,7),"#8f86a8",0,.1,0,s);const h=hale("#6affc0",1.8,s,0,.8,0,.4);
    E.odak=V(0,3,-2);E.yakin=.95;E.sure=10;E.aurora=1;
    E.gel=t=>{E.aurora=yum(ara(t,.5,6));s.scale.setScalar(Math.max(.001,yay(ara(t,5,6.8))));s.visible=t>5};
    E.bos=(T,gece)=>{k.rotation.y=T*.4;h.material.opacity=.1+gece*.4};
  }

  if(id==="denizana"){
    const l=[];for(let i=0;i<7;i++){const d=G(g);const c=["#8fd8ff","#d7a8ff","#ffb0d4"][i%3];
      const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.7,transparent:true,opacity:.72,side:2,roughness:.3});
      const s=M(new THREE.SphereGeometry(.34,18,10,0,6.283,0,1.7),m,0,0,0,d);s.castShadow=false;
      const dk=[0,1,2,3,4].map(j=>{const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:7},()=>V(0,0,0))),new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.6}));ln.frustumCulled=false;d.add(ln);return ln});
      const h=hale(c,1.5,d,0,0,0,.4);d.scale.setScalar(.6+R()*.6);
      const a=i/7*6.283;l.push({d,s,dk,h,m,p:V(Math.cos(a)*(5.6+R()*1.2),.6+R()*2.8,Math.sin(a)*4-1),f:R()*6})}
    E.odak=V(0,2,0);E.yakin=1;E.sure=10;E.k=null;
    E.gel=t=>{E.k=t};
    E.bos=(T,gece)=>{l.forEach((o,i)=>{const q=E.k===null?1:cik(ara(E.k,.4+i*.5,4.5+i*.5));o.d.position.lerpVectors(V(7,9,-9),o.p,q);o.d.position.y+=Math.sin(T*.8+o.f)*.35;
      const n=Math.sin(T*2.2+o.f);o.s.scale.set(1-n*.1,1+n*.16,1-n*.1);o.m.opacity=.3+gece*.45;o.h.material.opacity=.08+gece*.4;
      o.dk.forEach((ln,j)=>{const a=ln.geometry.attributes.position,an=j*1.257;for(let k=0;k<7;k++)a.setXYZ(k,Math.cos(an)*.18+Math.sin(T*2+k*.8+j+o.f)*.04*k,-k*.13,Math.sin(an)*.18);a.needsUpdate=true})})};
  }
  return E;
}
