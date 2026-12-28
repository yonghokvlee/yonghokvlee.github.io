/* La calle, la alfombra y las herramientas. Cada cuadro depende sólo del tiempo t,
   así la vista previa y el video final son idénticos. */
const Calle = (() => {
  const DURA = 16, EMPIEZA = 12,  LX = 1, LY = 1.6;                 // media alfombra en el mundo
  /* El archivo empieza en EMPIEZA: primero se ve la alfombra terminada y la barren, luego se hace. Así la miniatura
     es la alfombra, y el final empalma con el principio. */
  /* capa → [inicio, duración] */
  const PASOS = [[0, 1.0], [1.0, 1.0], [2.0, 1.0], [3.0, 1.0], [4.0, 0.46], [4.415, 0.46], [4.83, 0.46], [5.245, 0.46], [5.66, 0.46], [6.075, 0.46], [6.49, 0.46], [6.905, 0.46], [7.32, 0.46], [7.75, 1.0], [8.75, 0.6], [2.7, 0.5], [2.7, 0.5], [2.7, 0.5]];
  /* con molde de cartón sólo algunas: así se ve crecer el dibujo, y el último lo destapa */
  const CON_MOLDE = { 2: 1, 13: 1 };
  const PINO = 9.0, FOTO = 10.4, ESCOBA = 12.7, BARRIDA = 1.0;

  const VS = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p; gl_Position=vec4(p,0.,1.); }`;

  const PIEDRA = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
vec2 h(vec2 p){ p=mod(p,11.); return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float r1(vec2 p,float m){ p=mod(p,m); return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453); }
float n(vec2 p,float m){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(r1(i,m),r1(i+vec2(1,0),m),f.x),mix(r1(i+vec2(0,1),m),r1(i+vec2(1,1),m),f.x),f.y); }
float fb(vec2 p,float m){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p,m); p*=2.; m*=2.; a*=.5; } return s; }
void main(){
  vec2 u=(q*.5+.5), g=u*11.+.22*vec2(n(u*22.,22.),n(u*22.+7.,22.)), c=floor(g), f=fract(g), id=c, mr; float d1=9.,d2=9.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 k=vec2(i,j), r=k+.5+.36*(h(c+k)-.5)*2.-f; float d=dot(r,r); if(d<d1){ d1=d; id=c+k; mr=r; } }
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 k=vec2(i,j), r=k+.5+.36*(h(c+k)-.5)*2.-f; if(dot(r-mr,r-mr)>.0001) d2=min(d2,dot(.5*(mr+r),normalize(r-mr))); }
  vec2 a=h(id); float gr=fb(u*44.,44.), fi=fb(u*176.,176.);
  float borde=smoothstep(.03,.2,d2+.05*(gr-.5)), alto=borde*(.72+.28*a.x)+.1*gr*borde+.05*fi;
  vec3 col=mix(vec3(.30,.29,.29),vec3(.50,.47,.44),a.y); col=mix(col,vec3(.46,.38,.33),step(.8,a.x)*.8);
  col*=.68+.5*gr+.28*(fi-.5); col=mix(vec3(.17,.145,.12)*(.6+.8*fi),col,smoothstep(.02,.13,d2+.05*(gr-.5)));
  o=vec4(col,alto);
}`;

  const FS = `#version 300 es
precision highp float; precision highp int;
in vec2 q; out vec4 o;
uniform vec2 res; uniform float t; uniform vec3 ojo,mira; uniform float zoom;
uniform sampler2D tIdx,tPiedra,tGrano,tPino,tHerr,tFoto,tRuido;
uniform vec3 col[18]; uniform vec4 caja[18]; uniform vec2 paso[18];
uniform vec4 colador; uniform float moldeZ; uniform int molde; uniform float moldeA; uniform vec4 moldeB; /* centro y mitad del cartón */
uniform vec4 escoba; uniform vec4 foto; uniform float barrida[3];
const vec3 SOL=normalize(vec3(-.55,.5,.86));
const vec2 L=vec2(${LX.toFixed(1)},${LY.toFixed(1)});
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
float capaEn(vec2 p){ return floor(texture(tIdx,vec2(.5+p.x/(2.*L.x),.5-p.y/(2.*L.y))).r*255.+.5); }
float suave(vec2 p){ return texture(tRuido,p).r; }

/* cuándo cae la capa k en p */
float llega(int k,vec2 p){
  vec4 c=caja[k]; float s=(k%2==0)?(p.x-c.x)/max(.01,c.z-c.x):(c.w-p.y)/max(.01,c.w-c.y);
  return paso[k].x+paso[k].y*(.2+.56*clamp(s,0.,1.))+.07*(suave(p*.9+float(k)*.31)-.5);
}
/* x: capa visible (-1 = calle), y: frescura */
vec2 capas(vec2 p,vec3 g){
  if(abs(p.x)>L.x||abs(p.y)>L.y) return vec2(-1.,0.);
  float v=-1.;
  float d0=(t-(paso[0].x+paso[0].y*(.95*(.5-.5*p.y/L.y))))/.16; if(d0>0.&&g.g<d0) v=0.;
  int k=int(capaEn(p)+.5);
  if(k>0){ float d=(t-llega(k,p))/.1; if(d>0.&&g.g<d*d) v=float(k); }
  return vec2(v,0.);
}
float frente(int i){ return barrida[i]; }

void main(){
  vec2 s=q*vec2(res.x/res.y,1.);
  vec3 f=normalize(mira-ojo), r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f);
  vec3 d=normalize(f*zoom+r*s.x+u*s.y);
  vec2 P=ojo.xy-d.xy*ojo.z/d.z;
  float lejos=1./zoom*ojo.z/res.y*2.;            // tamaño de un píxel en el suelo

  /* --- suelo --- */
  vec2 guv=P*2.5; vec3 g=texture(tGrano,guv).rgb;
  vec2 emp=(g.rb-.5)*.013;                       // los granos rompen el borde del molde
  vec2 A=P+emp;
  vec4 pi=texture(tPiedra,P/2.7+.13); 
  float e=.006; float hx=texture(tPiedra,(P+vec2(e,0.))/2.7+.13).a-pi.a, hy=texture(tPiedra,(P+vec2(0.,e))/2.7+.13).a-pi.a;
  vec3 N=normalize(vec3(-hx*3.2,-hy*3.2,1.));
  vec3 base=lin(pi.rgb)*1.25; float brillo=.12*pi.a;
  /* polvo que siempre queda entre las piedras */
  float pol=step(g.g,.22*(1.-pi.a)+.05*smoothstep(1.3,.8,abs(P.x))); 
  base=mix(base,lin(vec3(.80,.62,.40))*(.4+.8*g.r),pol*.7*smoothstep(1.45,1.1,abs(P.x))*smoothstep(2.1,1.7,abs(P.y)));

  int b=int(clamp(floor((P.x+1.41+.09*(suave(P*vec2(1.3,2.1))-.5)+.05*(g.b-.5))/.94),0.,2.)); 
  float fr=frente(b)+.05*(suave(P*2.3)-.5)+.03*sin(P.x*61.); 
  bool limpio=P.y>fr; float cerca=P.y-fr;        // <0: por delante de la escoba
  float empuje=smoothstep(-.62,-.05,cerca)*step(cerca,0.)*step(fr,2.);

  vec2 c=capas(A,g); float alto=0.; vec3 color=base;
  if(!limpio){
    if(c.x>=0.){
      int k=int(c.x+.5); vec3 cc=lin(col[k]);
      float h0=float(k>3?3:k)*.35; 
      /* relieve: diferencia de altura con los vecinos hacia la luz */
      vec2 w=vec2(-.0105,.0095)*max(1.,lejos*160.); vec3 g2=texture(tGrano,(P+w*.35)*2.5).rgb;
      vec2 c2=capas(A+w,g); float h2=c2.x<0.?-1.2:float(int(c2.x+.5)>3?3:int(c2.x+.5))*.35;
      float rel=clamp((h0-h2)*.30,-.30,.34);
      float ond=suave(P*3.7)-.5;
      cc=mix(cc,cc*vec3(1.12,1.,.84),g.b*.5);
      cc*=.36+1.06*g.r; cc+=.05*step(.93,g.g)*(.4+cc);
      cc=mix(cc,lin(col[0])*(.5+.8*g.r),step(.965,g.b)*.65);   // granos sin teñir
      cc*=1.+(g.r-g2.r)*.55*smoothstep(.012,.003,lejos)+rel+ond*.16;
      color=cc; N=vec3(0.,0.,1.); brillo=.02; alto=1.;
    } else {
      /* sombra de la alfombra sobre la calle */
      vec2 w=vec2(-.022,.02); if(capas(P+w,g).x>=0.) color*=.55;
    }
    /* pino y flores alrededor */
    vec2 pu=P/vec2(3.,4.2)+.5; 
    if(t>${PINO.toFixed(2)}&&all(greaterThan(pu,vec2(0.)))&&all(lessThan(pu,vec2(1.)))){
      float a=smoothstep(0.,.12,(t-${PINO.toFixed(2)})/1.15-.86*(.5+.5*sin(atan(P.x,P.y)*.5+3.14159*.5))*1. ); 
      vec4 so=texture(tPino,vec2(pu.x,1.-pu.y)+vec2(-.007,-.0045)); vec4 pn=texture(tPino,vec2(pu.x,1.-pu.y));
      color*=1.-.55*so.a*a; if(pn.a>.01){ color=mix(color,lin(pn.rgb/pn.a),pn.a*a); N=mix(N,vec3(0.,0.,1.),pn.a*a);} 
    }
    /* montón revuelto delante de la escoba */
    if(empuje>0.){
      vec2 z=vec2(P.x+(g.b-.5)*.5,P.y+.05+g.g*1.5*empuje+.2); vec2 zz=clamp(z,-L*.98,L*.98); int k=int(capaEn(zz)+.5);
      float dentro=smoothstep(1.25,.95,abs(P.x)+.15*(g.g-.5));
      vec3 cc=lin(mix(col[k],vec3(.60,.42,.27),.22))*(.36+1.1*g.r)*(1.+.5*(suave(P*vec2(9.,5.)+vec2(0.,fr*2.))-.5));
      color=mix(color,cc,step(g.g,empuje*1.9*dentro)); alto=1.; N=mix(N,vec3(0.,0.,1.),empuje);
    }
  } else {
    /* lo que deja la escoba: rayas finas que se van perdiendo */
    float ra=texture(tGrano,vec2(P.x*3.7,P.y*.21)).r; 
    float queda=(.10+.50*exp(-cerca*1.3))*(1.-smoothstep(${(DURA - 0.9).toFixed(1)},${DURA.toFixed(1)},t));
    vec2 zz=clamp(P+vec2(0.,(g.g-.2)*.5),-L*.98,L*.98); int k=int(capaEn(zz)+.5);
    if(g.g<queda*(.3+1.5*ra)*smoothstep(1.2,.95,abs(P.x))) color=lin(mix(col[k],vec3(.62,.46,.3),.35))*(.45+.8*g.r);
  }

  /* --- sombras de las herramientas --- */
  float luz=1.;
  vec3 pie=vec3(P,0.);
  if(molde>=0&&moldeA>0.){
    vec2 m=P+SOL.xy/SOL.z*moldeZ; vec2 mb=abs(m-moldeB.xy);
    if(mb.x<moldeB.z&&mb.y<moldeB.w){ bool hueco=abs(m.x)<L.x&&abs(m.y)<L.y&&int(capaEn(m)+.5)==molde; if(!hueco) luz*=mix(1.,.42,moldeA); }
  }
  if(colador.w>0.){ vec2 m=P+SOL.xy/SOL.z*colador.z; vec2 x=(m-colador.xy)/.92+.5; if(all(greaterThan(x,vec2(0.)))&&all(lessThan(x,vec2(1.)))) luz*=1.-colador.w*max(.6*textureLod(tHerr,vec2(x.x*.5,x.y),4.).a,.55*smoothstep(.46,.26,length(x-.5))); }
  if(escoba.w>0.){ vec2 m=P+SOL.xy/SOL.z*.16; vec2 x=(m-escoba.xy)/vec2(1.2,2.4)+vec2(.5,.13); if(all(greaterThan(x,vec2(0.)))&&all(lessThan(x,vec2(1.)))) luz*=1.-.62*textureLod(tHerr,vec2(.5+x.x*.5,x.y),3.).a; }

  /* sol entre hojas */
  float h1=suave(P*.17+vec2(.006*sin(t*.785398),.01)), h2=suave(P*.33+vec2(.4,.012*sin(t*.785398+1.)));
  float hojas=smoothstep(.36,.66,h1*.62+h2*.38);
  vec3 sol=mix(vec3(.66,.69,.76),vec3(1.24,1.17,1.03),hojas);
  float dif=max(0.,dot(N,SOL))/SOL.z; vec3 H=normalize(SOL+vec3(0.,0.,1.));
  vec3 ilu=vec3(.20,.23,.30)+sol*dif*luz*.95; 
  color=color*ilu+brillo*pow(max(0.,dot(N,H)),24.)*sol*luz*.5;

  /* --- foto original sobre la calle --- */
  if(foto.w>0.){
    float ca=cos(foto.z),sa=sin(foto.z); vec2 z=P-foto.xy; vec2 zs=z+vec2(-.028,.026); z=mat2(ca,-sa,sa,ca)*z; zs=mat2(ca,-sa,sa,ca)*zs;
    vec2 T=vec2(.33,.415)*foto.w; 
    vec2 ds=abs(zs)-T; color*=1.-.5*smoothstep(.03,-.02,max(ds.x,ds.y));
    if(abs(z.x)<T.x&&abs(z.y)<T.y){ vec2 i=(z/foto.w-vec2(0.,.033))/vec2(.58,.70)+.5; vec3 pa=vec3(.96,.95,.92);
      if(all(greaterThan(i,vec2(0.)))&&all(lessThan(i,vec2(1.)))) pa=texture(tFoto,vec2(i.x,1.-i.y)).rgb; color=lin(pa)*(.35+.75*sol*.85); }
  }

  /* --- molde de cartón --- */
  if(molde>=0&&moldeA>0.){
    vec2 m=ojo.xy-d.xy*(ojo.z-moldeZ)/d.z; vec2 mb=abs(m-moldeB.xy);
    if(mb.x<moldeB.z&&mb.y<moldeB.w){
      bool aq=abs(m.x)<L.x&&abs(m.y)<L.y; bool hueco=aq&&int(capaEn(m)+.5)==molde;
      if(!hueco){
        float fib=texture(tGrano,m*vec2(.35,2.2)).r, ma=suave(m*1.7);
        vec3 ct=lin(vec3(.74,.57,.39))*(.82+.22*fib+.2*(ma-.5));
        vec3 gm=texture(tGrano,m*3.1).rgb; float pas=smoothstep(0.,.3,t-llega(molde,clamp(m,-L,L))); 
        if(gm.g<.34*pas*(.4+ma)&&aq) ct=lin(col[molde])*(.5+.8*gm.r);
        vec2 mm=m+vec2(-.008,.007); bool h3=abs(mm.x)<L.x&&abs(mm.y)<L.y&&int(capaEn(mm)+.5)==molde; if(h3) ct*=1.35;
        float l2=1.; if(colador.w>0.){ vec2 x=(m+SOL.xy/SOL.z*(colador.z-moldeZ)-colador.xy)/.92+.5; if(all(greaterThan(x,vec2(0.)))&&all(lessThan(x,vec2(1.)))) l2-=colador.w*max(.55*textureLod(tHerr,vec2(x.x*.5,x.y),3.5).a,.5*smoothstep(.45,.28,length(x-.5))); }
        ct*=vec3(.22,.24,.3)+sol*.9*l2; color=mix(color,ct,moldeA);
      }
    }
  }
  /* --- colador --- */
  if(colador.w>0.){
    vec2 m=ojo.xy-d.xy*(ojo.z-colador.z)/d.z; vec2 x=(m-colador.xy)/.92+.5;
    if(all(greaterThan(x,vec2(0.)))&&all(lessThan(x,vec2(1.)))){ vec4 k=texture(tHerr,vec2(x.x*.5,x.y)); 
      vec2 y=x-.5; float R=length(y); vec3 kc=k.a>.001?k.rgb/k.a:vec3(0.);
      if(R<.40&&molde>=0){ vec3 gm=texture(tGrano,m*3.4+t*.6).rgb; float mon=smoothstep(.40,.12,R+.10*(suave(x*1.3+t*.2)-.5)*2.); kc=mix(kc,pow(lin(col[molde])*(.5+.8*gm.r)*(1.-.35*y.x+.35*y.y),vec3(.4545)),step(gm.g,mon*1.5)); k.a=max(k.a,step(gm.g,mon*1.5)); }
      color=mix(color,lin(kc)*(vec3(.25)+sol*.85),k.a*colador.w); }
  }
  /* --- escoba --- */
  if(escoba.w>0.){
    vec2 m=ojo.xy-d.xy*(ojo.z-.1)/d.z; vec2 x=(m-escoba.xy); x.x-=escoba.z*x.y; x=x/vec2(1.2,2.4)+vec2(.5,.13);
    if(all(greaterThan(x,vec2(0.)))&&all(lessThan(x,vec2(1.)))){ vec4 k=texture(tHerr,vec2(.5+x.x*.5,x.y)); if(k.a>.004) color=mix(color,lin(k.rgb/k.a)*(vec3(.25)+sol*.85),k.a); }
  }
  color*=1.-.20*dot(q,q)*.5;
  color=color*(1.+color*.12)/(1.+color*.32)*1.16;
  color=pow(max(color,0.),vec3(.4545)); color=mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.10);
  o=vec4(color,1.);
}`;

  /* granos en el aire */
  const VP = `#version 300 es
precision highp float; in float n; out vec3 vc; out float va;
uniform vec2 res; uniform vec3 ojo,mira; uniform float zoom,t; uniform vec4 sem; /* modo, inicio, dura, - */
uniform vec4 cj; uniform vec3 tinte; uniform float par; uniform float barrida[3];
uniform vec3 col[18];
float h(float a){ return fract(sin(a*12.9898)*43758.5453); }
void main(){
  float a=h(n+.1),b=h(n+.37),c=h(n+.71),e=h(n+.93); vec3 P; va=1.; vc=tinte*(.55+.75*e);
  if(sem.x<.5){
    float tb=sem.y+sem.z*(.16+.62*a), ed=(t-tb)/.2; if(ed<0.||ed>1.) va=0.;
    float s=(tb-sem.y)/sem.z; s=(s-.2)/.56; vec2 ce=par>.5?vec2(mix(cj.x,cj.z,s),mix(cj.y,cj.w,.5)+(cj.w-cj.y)*.32*sin(tb*19.)):vec2(mix(cj.x,cj.z,.5)+(cj.z-cj.x)*.32*sin(tb*19.),mix(cj.w,cj.y,s));
    float rr=.34*sqrt(b), an=6.283*c; P=vec3(ce+rr*vec2(cos(an),sin(an))+(vec2(b,e)-.5)*.10*ed,.5*(1.-ed*ed));
  } else {
    int i=int(sem.w); float tb=sem.y+sem.z*a, ed=(t-tb)/.42; if(ed<0.||ed>1.) va=0.;
    float y0=mix(2.0,-2.2,a)-.05; P=vec3(-.94+.94*float(i)+(b-.5)*.95+(c-.5)*.5*ed,y0-(.25+.55*e)*ed,(.10+.32*c)*4.*ed*(1.-ed));
    if(abs(P.x)>1.1||y0>1.6||y0<-1.75) va=0.; vc=mix(col[int(1.+10.9*h(n+.55))],vec3(.7,.5,.3),.35)*(.5+.8*e);
  }
  vec3 f=normalize(mira-ojo), r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f), v=P-ojo; float z=dot(v,f);
  gl_Position=vec4(dot(v,r)*zoom/z*res.y/res.x,dot(v,u)*zoom/z,0.,1.); if(va<.5) gl_Position=vec4(9.);
  gl_PointSize=max(1.2,(.006+.010*b)*zoom/z*res.y*.5);
}`;
  const FP = `#version 300 es
precision mediump float; in vec3 vc; in float va; out vec4 o; void main(){ vec2 p=gl_PointCoord-.5; if(abs(p.x)*1.7+abs(p.y)>.5) discard; o=vec4(vc,1.); }`;

  const { lienzo, azar } = Dibujo;
  const mezcla = (a, b, s) => a + (b - a) * s, tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const curva = s => (s = tope(s), s * s * (3 - 2 * s));

  /* viruta: palitos claros y oscuros, repetible en los bordes */
  function granos() {
    const N = 512, c = lienzo(N, N), g = c.getContext('2d'), r = azar(11);
    g.fillStyle = 'rgb(70,128,128)'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
    for (let i = 0; i < 26000; i++) {
      const x = r() * N, y = r() * N, a = r() * 6.3, l = 1 + r() * r() * 7, v = 50 + 205 * r() ** 0.8;
      g.strokeStyle = `rgb(${v | 0},${r() * 255 | 0},${r() * 255 | 0})`; g.lineWidth = 1.3 + r() * 1.7;
      const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
      for (const ox of x < 9 ? [0, N] : x > N - 9 ? [0, -N] : [0]) for (const oy of y < 9 ? [0, N] : y > N - 9 ? [0, -N] : [0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + dx, y + oy + dy); g.stroke(); }
    }
    return c;
  }
  function ruido() {
    const N = 256, r = azar(5), f = new Float32Array(N * N);
    for (const [p, a] of [[4, 0.42], [8, 0.27], [16, 0.17], [32, 0.09], [64, 0.05]]) {
      const v = Array.from({ length: p * p }, r);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const X = x / N * p, Y = y / N * p, i = X | 0, j = Y | 0, u = curva(X - i), w = curva(Y - j), q = (a, b) => v[(b % p) * p + a % p];
        f[y * N + x] += a * mezcla(mezcla(q(i, j), q(i + 1, j), u), mezcla(q(i, j + 1), q(i + 1, j + 1), u), w);
      }
    }
    const c = lienzo(N, N), g = c.getContext('2d'), d = g.createImageData(N, N);
    for (let i = 0; i < f.length; i++) { const v = tope((f[i] - 0.5) * 1.7 + 0.5) * 255; d.data.set([v, v, v, 255], i * 4); }
    g.putImageData(d, 0, 0); return c;
  }

  /* agujas de pino, pétalos y corozo alrededor */
  function pino() {
    const W = 1024, H = 1434, c = lienzo(W, H), g = c.getContext('2d'), r = azar(23), E = W / 3;
    const orilla = (s, d) => { const p = 2 * (LX + LY) * 2 * s; let x, y; const X = LX + d, Y = LY + d; if (p < 2 * LX) { x = p - LX; y = Y; } else if (p < 2 * LX + 2 * LY) { x = X; y = LY - (p - 2 * LX); } else if (p < 4 * LX + 2 * LY) { x = LX - (p - 2 * LX - 2 * LY); y = -Y; } else { x = -X; y = p - 4 * LX - 2 * LY - LY; } return [(x + 1.5) * E, (2.1 - y) * E]; };
    g.lineCap = 'round';
    for (let i = 0; i < 5200; i++) {
      const [x, y] = orilla(r(), 0.10 + (r() + r() + r() - 1.5) * 0.12), a = r() * 6.3, l = 22 + r() * 34, q = r();
      g.strokeStyle = `hsl(${78 + r() * 40},${38 + r() * 26}%,${15 + q * 27}%)`; g.lineWidth = 1.1 + r() * 1.3;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a + 0.15) * l, y + Math.sin(a + 0.15) * l); g.stroke();
    }
    const petalos = (x, y, R, tono, n, cap) => {
      g.save(); g.translate(x, y); g.rotate(r() * 6); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 5; g.shadowOffsetX = 3; g.shadowOffsetY = 3;
      for (let k = 0; k < cap; k++) for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + k * 0.4 + r() * 0.12, f = 1 - k * 0.24;
        g.save(); g.rotate(a); const m = g.createLinearGradient(0, 0, R * f, 0); m.addColorStop(0, `hsl(${tono[0]},${tono[1]}%,${tono[2] - 20}%)`); m.addColorStop(1, `hsl(${tono[0] + 4},${tono[1]}%,${tono[2] + 4 + r() * 9}%)`);
        g.fillStyle = m; g.beginPath(); g.ellipse(R * f * 0.56, 0, R * f * 0.46, R * f * (2.1 / n), 0, 0, 7); g.fill(); g.restore();
      }
      g.shadowColor = 'transparent'; g.fillStyle = '#E9A820'; g.beginPath(); g.arc(0, 0, R * 0.16, 0, 7); g.fill(); g.restore();
    };
    const tonos = [[338, 74, 58], [276, 52, 52], [44, 94, 56], [16, 88, 56], [0, 0, 92], [352, 78, 46]];
    const n = 46;
    for (let i = 0; i < n; i++) { const [x, y] = orilla((i + 0.5 + (r() - 0.5) * 0.35) / n, 0.105 + (r() - 0.5) * 0.05), tn = tonos[i % 6]; petalos(x, y, 26 + r() * 12, tn, tn[0] === 44 || tn[0] === 16 ? 14 : 7, tn[0] === 44 || tn[0] === 16 ? 3 : 2); }
    for (let i = 0; i < 260; i++) { const [x, y] = orilla(r(), 0.2 + r() * 0.13), tn = tonos[r() * 6 | 0]; g.fillStyle = `hsl(${tn[0]},${tn[1]}%,${tn[2] - 6 + r() * 14}%)`; g.beginPath(); g.ellipse(x, y, 6 + r() * 4, 3.4, r() * 6, 0, 7); g.fill(); }
    return c;
  }

  /* colador (izquierda) y escoba de palma (derecha); origen abajo */
  function herramientas() {
    const c = lienzo(1024, 1024), g = c.getContext('2d'), r = azar(31);
    /* colador de cedazo */
    g.save(); g.translate(256, 512); g.scale(1, 2); const R = 222;
    g.strokeStyle = 'rgba(70,58,44,.34)'; g.lineWidth = 1.1; g.save(); g.beginPath(); g.arc(0, 0, R - 14, 0, 7); g.clip();
    for (let i = -R; i < R; i += 5) { g.beginPath(); g.moveTo(i, -R); g.lineTo(i, R); g.moveTo(-R, i); g.lineTo(R, i); g.stroke(); } g.restore();
    for (const [rr, w, a, b] of [[R - 8, 30, '#8A5A2E', '#E0B071'], [R - 17, 7, '#4A2E16', '#7A5028'], [R + 5, 4, '#F1CE96', '#B98448']]) { const m = g.createLinearGradient(-R, -R, R, R); m.addColorStop(0, b); m.addColorStop(1, a); g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); }
    g.strokeStyle = 'rgba(60,34,12,.22)'; g.lineWidth = 1.2; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(0, 0, R - 19 + k * 3.7, r() * 6, r() * 6 + 3); g.stroke(); }
    g.restore();
    /* escoba: mundo 1.2×2.4 en 512×1024 px, cerdas hacia abajo */
    const Y = v => 1024 - v * 1024 / 2.4, X = v => 768 + v * 512 / 1.2;
    g.lineCap = 'round';
    const pal = g.createLinearGradient(X(-0.03), 0, X(0.03), 0); pal.addColorStop(0, '#E3B87C'); pal.addColorStop(0.45, '#C99455'); pal.addColorStop(1, '#7E5427');
    g.fillStyle = pal; g.fillRect(X(-0.026), 0, X(0.026) - X(-0.026), Y(0.62));
    for (let i = 0; i < 1500; i++) {
      const s = r() * 2 - 1, x0 = s * 0.1, x1 = s * 0.47 + (r() - 0.5) * 0.05, y1 = 0.27 + 0.05 * Math.abs(s) + r() * 0.045 + (r() < 0.06 ? -0.05 : 0);
      g.strokeStyle = `hsl(${36 + r() * 10},${44 + r() * 26}%,${30 + r() * 36}%)`; g.lineWidth = 1 + r() * 1.6;
      g.beginPath(); g.moveTo(X(x0), Y(0.70)); g.quadraticCurveTo(X(mezcla(x0, x1, 0.62)), Y(0.52), X(x1), Y(y1)); g.stroke();
    }
    for (const [y, a] of [[0.69, '#C21F2B'], [0.655, '#C21F2B'], [0.57, '#1D7A4D']]) { g.strokeStyle = a; g.lineWidth = 9; const w = 0.1 + (0.7 - y) * 0.98; g.beginPath(); g.moveTo(X(-w), Y(y)); g.quadraticCurveTo(X(0), Y(y - 0.02), X(w), Y(y)); g.stroke(); }
    return c;
  }

  function crear(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    const programa = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; return { p, u: n => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
    };
    const E = programa(VS, FS), K = programa(VS, PIEDRA), G = programa(VP, FP);
    const cuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const NP = 1500, nums = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nums); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: NP }, (_, i) => i * 0.731), gl.STATIC_DRAW);
    const usa = (P, b, n, k) => { gl.useProgram(P.p); const l = gl.getAttribLocation(P.p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); };
    const mejor = gl.getExtension('EXT_texture_filter_anisotropic');
    const textura = (rep, mip = true) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST);
      return t;
    };
    const sube = (t, c, voltea) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!voltea); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };

    const T = { tIdx: textura(false, false), tPiedra: textura(true), tGrano: textura(true), tPino: textura(false), tHerr: textura(false), tFoto: textura(false), tRuido: textura(true) };
    /* piedras: se calculan una vez */
    { gl.bindTexture(gl.TEXTURE_2D, T.tPiedra); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tPiedra, 0);
      gl.viewport(0, 0, 1024, 1024); usa(K, cuad, 'p', 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
      gl.bindTexture(gl.TEXTURE_2D, T.tPiedra); gl.generateMipmap(gl.TEXTURE_2D);
      if (mejor) gl.texParameterf(gl.TEXTURE_2D, mejor.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    sube(T.tGrano, granos()); sube(T.tRuido, ruido()); sube(T.tPino, pino()); sube(T.tHerr, herramientas(), true); sube(T.tFoto, lienzo(4, 4));

    let col = new Float32Array(48), cajas = new Float32Array(64), listo = false;
    const mundo = (x, y) => [(x / Dibujo.AN * 2 - 1) * LX, (1 - y / Dibujo.AL * 2) * LY];

    function poner(plano, foto) {
      gl.bindTexture(gl.TEXTURE_2D, T.tIdx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Dibujo.AN, Dibujo.AL, 0, gl.RED, gl.UNSIGNED_BYTE, plano.idx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      col = Float32Array.from(plano.colores.flat(), v => v / 255);
      cajas = Float32Array.from(plano.cajas.flatMap(([a, b, c, d]) => { if (c < a) return [-0.1, -0.1, 0.1, 0.1]; const [x0, y1] = mundo(a, b), [x1, y0] = mundo(c, d); return [x0, y0, x1, y1]; }));
      if (foto) sube(T.tFoto, foto);
      listo = true;
    }

    function camara(t) {
      /* [t, ojo xyz, mira xy] */
      const R = [[0, 0, -2.9, 2.5, 0, 0.5], [1.1, 0, -2.6, 2.7, 0, 0.15], [3.1, 0.18, -1.5, 4.3, 0, -0.05], [4.6, -0.2, -1.2, 4.2, 0, 0.05], [8.2, 0.2, -0.95, 4.0, 0, 0.08], [9.1, 0.1, -1.1, 4.4, 0, 0.1], [10.4, 0, -0.55, 5.0, 0, 0.04], [12.6, 0, -0.45, 4.8, 0, 0.04], [13.6, 0, -1.2, 4.8, 0, 0], [15.0, 0, -2.4, 3.6, 0, 0.3], [16, 0, -2.9, 2.5, 0, 0.5]];
      let i = 0; while (i < R.length - 2 && t > R[i + 1][0]) i++;
      const a = R[i], b = R[i + 1], h = b[0] - a[0], s = tope((t - a[0]) / h);
      /* Catmull-Rom con pendientes suaves */
      const p = R[Math.max(0, i - 1)], n = R[Math.min(R.length - 1, i + 2)];
      const v = [1, 2, 3, 4, 5].map(k => { const m0 = i ? (b[k] - p[k]) / (b[0] - p[0]) * h : (b[k] - a[k]) * 0.5, m1 = i < R.length - 2 ? (n[k] - a[k]) / (n[0] - a[0]) * h : (b[k] - a[k]) * 0.5; const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * a[k] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * b[k] + (s3 - s2) * m1; });
      return { ojo: [v[0], v[1], v[2]], mira: [v[3], v[4], 0], zoom: 2.0 };
    }

    function pinta(t, sinFoto) {
      if (!listo) return;
      const W = canvas.width, H = canvas.height, { ojo, mira, zoom } = camara(t);
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); usa(E, cuad, 'p', 2);
      Object.keys(T).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n]); gl.uniform1i(E.u(n), i); }); gl.activeTexture(gl.TEXTURE0);
      const comun = P => { gl.uniform2f(P.u('res'), W, H); gl.uniform1f(P.u('t'), t); gl.uniform3fv(P.u('ojo'), ojo); gl.uniform3fv(P.u('mira'), mira); gl.uniform1f(P.u('zoom'), zoom); gl.uniform3fv(P.u('col'), col); };
      comun(E); gl.uniform4fv(E.u('caja'), cajas); gl.uniform2fv(E.u('paso'), PASOS.flat());

      /* molde y colador de la capa que toca */
      let k = -1; for (let i = 1; i <= 14; i++) if (t >= PASOS[i][0] && t < PASOS[i][0] + PASOS[i][1]) k = i;
      let cz = [0, 0, 0, 0], mz = 0, ma = 0;
      if (k > 0) {
        const [a, d] = PASOS[k], s = (t - a) / d, baja = curva(s / 0.17), sube2 = curva((s - 0.82) / 0.18);
        mz = 0.035 + 0.9 * (1 - baja) + 1.5 * sube2; ma = Math.min(tope(s / 0.1), tope((1 - s) / 0.1));
        const c = cajas.subarray(k * 4, k * 4 + 4), v = (s - 0.2) / 0.56, w = Math.sin(t * 19) * 0.32;
        const x = k % 2 === 0 ? mezcla(c[0], c[2], v) : (c[0] + c[2]) / 2 + (c[2] - c[0]) * w, y = k % 2 === 0 ? (c[1] + c[3]) / 2 + (c[3] - c[1]) * w : mezcla(c[3], c[1], v);
        cz = [x + 0.03 * Math.sin(t * 70), y, 0.55, Math.min(tope((s - 0.06) / 0.1), tope((0.92 - s) / 0.1))];
      }
      gl.uniform1i(E.u('molde'), k); gl.uniform1f(E.u('moldeZ'), mz); /* el último cartón tapa sólo la foto, no la orilla ni el nombre */
      gl.uniform4f(E.u('moldeB'), ...(k > 3 ? [0, 0.395, 0.93, 1.13] : [0, 0, LX + 0.13, LY + 0.13])); gl.uniform1f(E.u('moldeA'), CON_MOLDE[k] ? ma : 0); gl.uniform4fv(E.u('colador'), cz);

      /* tres pasadas de escoba */
      const fr = [99, 99, 99]; let es = [0, 0, 0, 0], pasada = -1;
      for (let i = 0; i < 3; i++) {
        const s = (t - ESCOBA - i * BARRIDA) / BARRIDA; if (s < 0) continue;
        fr[i] = mezcla(2.05, -2.35, tope(s) ** 1.15);
        if (s < 1) { pasada = i; es = [-0.94 + 0.94 * i, fr[i] - 0.03, 0.10 * Math.sin(s * 9), 1]; }
      }
      gl.uniform1fv(E.u('barrida'), fr); gl.uniform4fv(E.u('escoba'), es);
      /* foto original: cae, y se levanta antes de barrer */
      const f0 = sinFoto ? 0 : curva((t - FOTO) / 0.35), f1 = curva((t - (ESCOBA - 0.35)) / 0.3), fv = f0 * (1 - f1);
      gl.uniform4f(E.u('foto'), -0.84, 1.80 + 0.5 * (1 - f0) + 1.2 * f1, 0.13 + 0.5 * (1 - f0), fv > 0.01 ? 1 + 0.5 * (1 - fv) : 0);
      if (fv < 0.4 && f1 > 0) gl.uniform4f(E.u('foto'), 0, 0, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const nube = (modo, a, d, i) => {
        usa(G, nums, 'n', 1); comun(G); gl.uniform4f(G.u('sem'), modo, a, d, i); gl.uniform1fv(G.u('barrida'), fr);
        if (!modo) { gl.uniform4fv(G.u('cj'), cajas.subarray(i * 4, i * 4 + 4)); gl.uniform3fv(G.u('tinte'), col.subarray(i * 3, i * 3 + 3)); gl.uniform1f(G.u('par'), i % 2 === 0 ? 1 : 0); }
        gl.drawArrays(gl.POINTS, 0, NP);
      };
      if (k > 0) nube(0, ...PASOS[k], k);
      for (let i = 0; i < 3; i++) { const a = ESCOBA + i * BARRIDA; if (t > a && t < a + BARRIDA + 0.45) nube(1, a, BARRIDA, i); }
    }
    return { poner, pinta, gl, canvas };
  }
  return { crear, DURA, EMPIEZA, PASOS, PINO, FOTO, ESCOBA, BARRIDA };
})();
