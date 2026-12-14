import * as T from "three";

const { sin, cos, abs, PI, exp, pow, max, min } = Math, TAU=2*PI;
const V=(...a)=>new T.Vector3(...a);
const white=0xfff4da, gold=0xffc554, bark=0x663827;
const gems=[0x087fb6,0xffc023,0x24ad8b,0xfff2d5,0xd13b30];

// Flatten static detail into a single indexed vertex-colour mesh per site.
function workshop(root,seed,compact=false) {
  const pos=[],norm=[],colors=[],indices=[];
  const vec=V(), matrix=new T.Matrix4(), normal=new T.Matrix3(), rot=new T.Quaternion();
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rng()*a.length)];
  const cube=new T.BoxGeometry(), stone=new T.IcosahedronGeometry(1,0), round=new T.SphereGeometry(1,10,7);
  const cylinders=new Map();
  function add(g,x,y,z,w,h,d,c,rotation=0){
    const q=rotation.isQuaternion?rotation:rot.setFromEuler(new T.Euler(0,rotation,0));
    matrix.compose(vec.set(x,y,z),q,V(w,h,d));normal.getNormalMatrix(matrix);
    const {position:p,normal:n,color:k}=g.attributes, offset=pos.length/3, col=new T.Color(c);
    for(let i=0;i<p.count;i++){
      vec.fromBufferAttribute(p,i).applyMatrix4(matrix);pos.push(vec.x,vec.y,vec.z);
      vec.fromBufferAttribute(n,i).applyNormalMatrix(normal);norm.push(vec.x,vec.y,vec.z);
      if(k) colors.push(k.getX(i),k.getY(i),k.getZ(i));else colors.push(col.r,col.g,col.b);
    }
    const idx=g.index;
    for(let i=0;i<(idx?idx.count:p.count);i++)indices.push(offset+(idx?idx.getX(i):i));
  }
  const box=(...a)=>add(cube,...a),rock=(...a)=>add(stone,...a),ball=(...a)=>add(round,...a);
  function cyl(x,y,z,r,h,c,n=12,t=1,q=0){
    const key=n+':'+t;
    if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(t,1,1,n));
    add(cylinders.get(key),x,y,z,r,h,r,c,q);
  }
  function rod(a,b,r,c,t=.68,n=6){
    const v=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(v,.5), len=v.length();
    cyl(mid.x,mid.y,mid.z,r,len,c,n,t,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
  }
  function grid(n,m,fn){
    if(compact){n=Math.ceil(n/2);m=Math.ceil(m/2)}
    const pts=[],rgb=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,c]=fn(i/n,j/m);
      pts.push(x,y,z);rgb.push(c.r,c.g,c.b);
      if(i*j){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
    add(g,0,0,0,1,1,1,white);
  }
  function flowers(x,z,y,count,r,size=1){
    for(let i=0;i<count;i++){
      const a=i*2.4, R=r*Math.sqrt(rng()), X=x+R*sin(a),Z=z+R*cos(a),h=(.044+.126*rng())*size;
      rod([X,y,Z],[X+.018,y+h,Z],.006*size,0x709338);
      rock(X,y+h*.45,Z,.036*size,.018*size,.021*size,0x90ad44,a);
      const c=pick([0xffadc3,0xff6ba0,0xffe6dd,0xf95586,white]);
      for(let j=0;j<6;j++){
        const b=j*TAU/6;
        rock(X+.018+.021*size*sin(b),y+h+.018*size*cos(b),Z+.014*size*cos(b),.016*size,.015*size,.019*size,c,b);
      }
      rock(X+.018,y+h+.006,Z,.012,.012,.012,gold);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    for(const [name,data] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    g.setIndex(indices);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}));
    root.add(mesh);
  }
  return {compact,rng,pick,box,rock,ball,cyl,rod,grid,flowers,finish};
}

function walnut({grid,box,rock,ball,cyl,flowers,rng}) {
  // A continuous shell with bilateral suture, meandering grooves and cross folds.
  grid(192,112,(u,v)=>{
    const a=TAU*u,t=(v-.5)*PI, y=sin(t), b=cos(t), seam=abs(sin(a+.37+.014*sin(9*t)));
    const s=a+.086*sin(8*t+2*sin(3*a))+.046*sin(17*t+5*a)+.02*sin(29*t+8*a);
    const wave=sin(4*s+.62*sin(4*s+3*t)), wrinkle=sin(13*t+2*sin(6*a)+sin(11*a+12*t));
    const cleft=exp(-wave*wave*11), pit=exp(-wrinkle*wrinkle*7);
    const ridge=exp(-seam*seam*215), edge=exp(-((seam-.102)**2)*735);
    const grain=.5*sin(45*a+9*sin(6*t))*sin(38*t+5*a)+.5*sin(70*a+40*t);
    const relief=.058*abs(wave)-.196*cleft-.067*pit+.033*wrinkle+.014*grain;
    const r=.54*b*(1-.09*y+b*(relief*(1-ridge)+.185*ridge-.127*edge));
    const color=new T.Color(0x51260e).lerp(new T.Color(0xffcf82),min(1,max(0,.63+relief*2.7-.29*cleft-.23*pit+.115*grain+.49*ridge-.74*edge+.09*y)));
    return [r*sin(a),1.184+.54*y+.061*pow(max(y,0),14)+.018*b*wrinkle,r*cos(a),color];
  });
  const a=PI/8;
  for(const [h,r,d,c] of [[.32,.81,.08,0x526266],[.375,.77,.038,0xd6ac60],[.49,.738,.21,0x667376],[.606,.768,.035,0x293f3c],[.638,.795,.035,0xefbc69],[.665,.765,.022,0xd4c4a4]])
    cyl(0,h,0,r,d,c,8,1,a);
  for(let i=0;i<8;i++){
    const t=i*PI/4;
    function facet(x,y,z,w,h,d,c){box(x*cos(t)+z*sin(t),y,z*cos(t)-x*sin(t),w,h,d,c,t)}
    facet(0,.488,.683,.517,.173,.01,0xd6a259);
    facet(0,.488,.691,.491,.15,.01,0x344c47);
    for(let k=-1;k<=1;k++)for(let j=0;j<8;j++){
      const b=j*PI/4, x=.16*k+.038*sin(b),z=.7;
      rock(x*cos(t)+z*sin(t),.49+.04*cos(b),z*cos(t)-x*sin(t),.015,.022,.009,k===0?gold:0xd9a961,t)
    }
    for(let j=0;j<3;j++){
      let b=t+j*TAU/24;
      ball(.526*sin(b),.707,.526*cos(b),.058,.056,.073,gems[(i*3+j)%5],b);
      rock(.589*sin(b),.728,.589*cos(b),.017,.014,.012,white,b);
    }
    const x=sin(t)*.98,z=cos(t)*.98;
    ball(x,.281,z,.218,.071,.395,0x657934,t+PI/2);
    flowers(x,z,.317,21,.207,1.05+rng()*.37);
  }
  for(let i=0;i<190;i++){
    const a=TAU*rng(),r=.8+rng()*.39;
    rock(r*sin(a),.341,r*cos(a),.012,.025+rng()*.041,.037,i%2?0x9dab42:0x50772e,a*3);
  }
  cyl(0,.283,0,1.235,.009,0x788c45,64);
}

function pine(k,x,y,z,h){
  k.cyl(x,y+h*.32,z,h*.045,h*.65,bark,6,.58);
  const c=k.pick([0x154e43,0x21643b,0x315e44,0x32755b]);
  for(let i=0;i<4;i++)k.cyl(x,y+h*(.37+.145*i),z,h*(.226-.038*i),h*.39,i===3?0x518150:c,8,.01,i*.73);
}
function grove(k,x,y,z,h,pink=false){
  const {rod,rock,rng,pick}=k;
  const palette=pink?[0xf98ca9,0xffbbd0,0xffe6e2,0xf77ca4]:[0x437832,0x6d913c,0x40662a,0x97ad46];
  let p=[x+.04*h,y+.36*h,z];
  rod([x,y,z],p,h*.062,bark);
  for(let i=0;i<6;i++){
    const a=2.4*i,r=(.17+.19*rng())*h;
    let q=[p[0]+sin(a)*r,y+h*(.53+i*.06),z+cos(a)*r];
    rod(p,q,.034*h,bark,.32);
    for(let j=0;j<4;j++){
      const b=j*2.4,u=q[0]+.136*h*sin(b),v=q[1]+rng()*.15*h,w=q[2]+.136*h*cos(b);
      rod(q,[u,v,w],h*.014,bark,.22,4);
      rock(u,v,w,.15*h,.102*h,.15*h,pick(palette),b);
      if(pink && !k.compact)for(let f=0;f<7;f++)rock(u+.12*h*sin(f),v+.085*h*rng(),w+.12*h*cos(f),h*.044,h*.043,h*.05,pick(palette));
    }
  }
}
function house(k,x,y,z,s){
  const B=(u,v,w,a,b,d,c)=>k.box(x+u*s,y+v*s,z+w*s,a*s,b*s,d*s,c);
  B(0,.27,0,1,.54,.72,white);B(0,.44,0,1.04,.115,.76,0x934032);
  B(0,.55,0,1.16,.06,.9,bark);
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++)B(0,.58+.026*i,sign*(.44-i*.053),1.2,.051,.08,0x464749);
    for(let i=-2;i<=2;i++)B(.18*i,.28,sign*.366,.116,.215,.024,0x302b2d);
    B(.504*sign,.28,0,.025,.19,.3,bark);
  }
  B(0,.19,.38,.16,.38,.03,0x893723);B(.34,.74,-.17,.102,.3,.11,white)
}
function mountain(k,x,z,r,h,snow=.57,warm=false){
  // Ring samples share a radial ridge pattern so gullies run from summit to foot.
  const phase=k.rng()*6;
  k.grid(64,20,(u,t)=>{
    let a=TAU*u,f=sin(9*a+phase+t*2)+.53*cos(19*a-t*4)+.3*sin(32*a+9*t);
    const R=r*pow(1-t,snow>1?.49:.72)*(.87+.106*f+.04*cos(35*t+11*a));
    const sp=t+.092*f+.08*cos(4*a+phase)+.026*sin(27*t+a*13);
    const col=new T.Color(sp>snow?(warm?(sp>.84?0xffdfa3:0xf6a674):0xe6f4ff):sp>snow-.23?0x687a86:sp>.25?0x345557:0x365534);
    col.multiplyScalar(.94+.132*f);
    return [x+R*sin(a)+r*.264*t*sin(phase),.281+h*t,z+R*.84*cos(a),col];
  });
}
function ridge(k,h,warm=false){
  for(let i=-2;i<=2;i++)mountain(k,.371*i,-.69+.07*i*i,.52-abs(i)*.055,h*[.54,.8,1,.748,.505][i+2],.54,warm);
}
function walk(k,x,y,z,w,len,steps,rise,c=0xa57345){
  for(let i=0;i<steps;i++){
    const Z=z-i*len/steps,H=y+i*rise/steps;
    k.box(x,H,Z,w,.034,len/steps*.96,c);
    if(i%3===0)for(let s of [-1,1])k.cyl(x+s*w/2,H+.058,Z,.014,.15,c,6)
  }
  for(const s of [-1,1])k.rod([x+s*w/2,y+.136,z],[x+s*w/2,y+.136+rise,z-len],.017,c,1);
}

function pavilion(k){
  const {box,cyl,rod,grid}=k;
  const red=0x9b2824, slate=0x475262;
  box(0,.38,0,1.19,.2,.91,0xa7a698);
  walk(k,0,.31,.948,.43,.518,10,.18,0xc0beba);
  for(let i=0;i<3;i++){
    const w=1.28-.23*i, y=.48+i*.37;
    box(0,y+.135,0,w*.74,.27,w*.59,red);
    box(0,y+.25,0,w*.88,.04,w*.71,white);
    for(const s of [-1,1]){
      for(let j=-2;j<=2;j++){
        const X=j*w*.14;
        box(X,y+.139,s*w*.30,w*.098,.162,.024,0x302632);
        box(X,y+.136,s*w*.317,.011,.15,.014,gold);
        box(s*w*.375,y+.139,X*.78,.024,.16,w*.073,0x312f37);
      }
      for(let j=-3;j<=3;j++){
        const X=j*w*.13;
        cyl(X,y+.12,s*w*.34,.017,.24,red);
        box(X,y+.207,s*w*.34,.065,.028,.052,gold);
        if(i>0)box(X,y+.05,s*w*.36,.013,.105,.018,white);
      }
      if(i)box(0,y+.094,s*w*.36,w*.8,.02,.025,gold);
    }

    // Swept tile eaves and raised corner ridges.
    for(let side=0;side<4;side++){
      const a=side*PI/2;
      function roof(u,v){
        const p=2*u-1,f=1-.58*v;
        return [w*.545*f*(p*cos(a)+sin(a)),y+.263+.16*v*v+.096*p**6*(1-v)**3,w*.44*f*(cos(a)-p*sin(a))];
      }
      grid(32,7,(u,v)=>[...roof(u,v),new T.Color(slate)]);
      for(let j=0;j<32;j++){
        rod(roof(j/32,0),roof((j+1)/32,0),.012,gold,1);
        if(k.compact && j%4)continue;
        for(let l=0;l<3;l++)rod(roof(j/32,l/3),roof(j/32,(l+1)/3),j===0?.012:.004,j===0?gold:0x90949a,1,4);
      }
      const q=roof(0,0);cyl(q[0],q[1]+.029,q[2],.018,.068,gold,7,.1);
    }
    box(0,y+.414,0,w*.47,.029,w*.395,slate);
  }
  box(0,.59,.395,.185,.22,.031,0x3b2420);
  cyl(0,1.69,0,.104,.21,gold,12,.025);
  for(let i=0;i<3;i++)cyl(0,1.635+.04*i,0,.094-i*.022,.022,gold);
}
function cypress(k){
  const {box,rod,rock,rng,grid,cyl}=k;
  grid(96,36,(u,v)=>{
    let a=u*TAU,f=sin(a*15+v*1.6)+.54*cos(a*27-v*2),r=(.188+.17*exp(-v*10)-.094*v)*(.99+.11*f);
    return [r*sin(a),.28+1.39*v,r*cos(a),new T.Color(0xad6442).multiplyScalar(.85+.26*f)];
  });
  for(let i=0;i<15;i++){
    const a=i*2.40;rod([.092*sin(a),.79,.092*cos(a)],[.48*sin(a),.29,.48*cos(a)],.065,0x89502d,.24);
  }
  for(let i=0;i<45;i++){
    const a=i*2.4,v=i/45,h=1.177+v*.505,R=(.215+rng()*.237)*(1-v*.84);
    const x=R*sin(a),z=R*cos(a);
    rod([0,h-.18,0],[x,h,z],.033,bark,.28);
    for(let j=0;j<(k.compact?3:7);j++)rock(x+.101*sin(j),h+.148*rng()-.02,z+.105*cos(j),.105,.134,.097,k.pick([0x164537,0x245946,0x337053,0x618442]),a);
  }
  cyl(0,.32,0,.86,.08,0xa29482,32);
  walk(k,0,.3,1.19,.39,.42,8,.087,0xd3c5a6);
  for(let i=1;i<20;i++){
    const a=i*TAU/20;
    cyl(.818*sin(a),.479,.818*cos(a),.04,.25,white,8);
    rock(.818*sin(a),.618,.818*cos(a),.048,.053,.048,gold);
    if(i!==19)box(.81*sin(a+PI/20),.468,.81*cos(a+PI/20),.255,.114,.044,white,a+PI/20);
  }
}


function water(k,R,c){
  k.cyl(0,.29,0,R,.018,c,72);
  k.grid(72,20,(u,v)=>{
    const x=R*v*sin(TAU*u),z=R*v*cos(TAU*u),glow=.36+.23*sin(5*x+sin(7*z))+.18*cos(z*7+x*3);
    return [x,.2996,z,new T.Color(c).lerp(new T.Color(0x71d9ce),glow*glow)];
  });
  for(let i=0;i<60;i++){
    let a=k.rng()*TAU,r=(R-.09)*Math.sqrt(k.rng());
    k.rock(r*sin(a),.3,r*cos(a),.026+.05*k.rng(),.002,.005,0x83ceca);
  }
}
function gorge(k,root,anims){
  const {rng,pick,rock,cyl,rod}=k;
  water(k,1.19,0x208e92);
  for(let i=-9;i<=9;i++){
    const x=i*.106,z=-.57+.53*x*x,h=1.197+.163*cos(x*8)+.092*rng();
    for(let j=0;j<3;j++){
      const H=h*(1-j*.21),Z=z+j*.135-(abs(i)<2?.31:0);
      const base=pick([0x958d7c,0x86867d,0xb6aea1,0x6f716b]);
      k.grid(12,10,(u,v)=>{
        let a=TAU*u,r=.131+.026*sin(a*5+i)+.013*sin(23*v+a*4)-.027*v;
        return [x+r*sin(a)+.045*v,.28+H*v,Z+r*cos(a),new T.Color(base).multiplyScalar(.91+.14*cos(a*3+9*v))];
      });
      rock(x,.29+H,Z,.127,.072,.135,0x48642f,i);
      if(!j&&i%2===0)pine(k,x,.308+H,Z,.16+rng()*.16);
    }
  }
  for(let i=0;i<75;i++){
    const a=TAU*rng(),r=.51+.55*rng(),x=r*sin(a),z=r*cos(a),h=.053+rng()*.196;
    if(abs(x)<.23)continue;
    rock(x,.31,z,h,h,h,pick([0x435051,0x555c5b,0x343e38]),a);
    rock(x,.31+.75*h,z,h*.78,.048,h*.7,0x6d7937,a);
    if(i%6===0)pine(k,x,.31+h,z,.34+.21*rng());
  }
  walk(k,0,.373,1.15,.326,.71,16,0);
  for(let i=-3;i<=3;i++)rod([i*.019,1.633,-.648],[i*.036,.304,-.18],.016,i%2?0xa9d9e3:0xf8ffff,1.62);
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xe6fcff}),75);
  const mx=new T.Matrix4();root.add(spray);
  anims.push(t=>{
    for(let i=0;i<75;i++){
      const u=(i*.618+t*.97)%1,s=u*u;
      if(i<45)mx.makeScale(.012,.065,.016).setPosition(.058*sin(i),1.63-1.3*s,-.62+.465*s);
      else mx.makeScale(.041,.032,.04).setPosition(.32*u*cos(i),.32+.17*sin(u*PI),-.18+.32*u*sin(i));
      spray.setMatrixAt(i,mx);
    }
    spray.instanceMatrix.needsUpdate=true;
  });
}
function lake(k){
  water(k,1.235,0x146e78);ridge(k,1.16);
  for(let i=0;i<97;i++){
    let a=1.27+3.99*k.rng(),r=.72+.418*k.rng();
    pine(k,sin(a)*r,.29,cos(a)*r,.23+.47*k.rng());
  }
  for(let i=0;i<24;i++)k.rock(-.72+k.rng()*.44,.29,.45+.37*k.rng(),.16,.045,.138,0x898769);
  k.rod([-.92,.373,.51],[-.16,.409,.71],.072,0xb9afa2,1.25,10);
  for(let i=0;i<13;i++)k.rod([-.16,.412,.71],[-.11+.13*sin(i),.4+.22*k.rng(),.71+.19*cos(i)],.031,0xd3c6b7,.085);
}
function wetland(k){
  water(k,1.22,0x1fa8aa);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)mountain(k,s*(.86-.062*i),-.65+.144*i,.332,.235+.066*i,1.52);
  }
  for(let i=-3;i<4;i++){
    let x=i*.239,z0=.3*sin(6*x),len=1.55-abs(x)*.76;
    for(let j=0;j<20;j+=k.compact?2:1){
      let t=(j+.5)/20,z=z0+(t-.5)*len,X=x+.136*sin(5*z+2*x),w=.121*sin(PI*t);
      k.rock(X,.305,z,w,.023,.135,0xedd299,.51*cos(5*z+2*x));
      if(j>2&&j<15){
        k.rock(X,.324,z,w*.69,.03,.068,0x769743);
        if(!k.compact && k.rng()>.57)pine(k,X,.336,z,.08+k.rng()*.1);
      }
    }
  }
  walk(k,-.22,.37,1.124,.258,.573,14,0);
}
function pass(k,peak){
  water(k,1.212,0x5499a3);
  ridge(k,peak?1.41:1.28,peak);
  // Match each fir's root to the valley mesh. Leave the meandering river visible.
  for(const s of [-1,1]){
    function slope(u,v){
      const z=-.49+1.635*v, center=.161*sin(6*z+.5);
      const bank=center+s*(.101+.038*cos(7*z));
      const outside=s*Math.sqrt(1.48-z*z);
      const x=bank+u*(outside-bank);
      const y=.276+(.79-.59*v)*min(1,(1-v)*9,v*9)*abs(sin(PI*u))**.83*(.96+.185*sin(z*9+s)+.058*cos(u*34+z*13));
      return [x,y,z];
    }
    k.grid(32,42,(u,v)=>{
      let [x,y,z]=slope(u,v);
      return [x,y,z,new T.Color(u<.06?0xc6b093:y>.56?0x2a594b:0x507547).multiplyScalar(.96+.15*cos(29*u+v*9))];
    });
    for(let i=0;i<(k.compact?20:85);i++){
      const [x,y,z]=slope(.135+k.rng()*.726,.1+.827*k.rng());
      pine(k,x,y-.038,z,(peak?.081:.13)+.156*k.rng());
    }
  }
  if(!peak)for(let s of [-1,1])k.cyl(.68*s,.789,.56,.018,1.02,bark);
}
function village(k,peach){
  const {box,rock,rng}=k;
  k.cyl(0,.292,0,.99,.022,0x8ea94b,64);
  if(peach){
    for(let i=0;i<8;i++){
      const z=-.7+i*.195,w=1.86*Math.sqrt(1-z*z);
      box(0,.308,z,w,.015,.17,[0x93af45,0x678639,0xabbb58][i%3]);
      box(0,.314,z+.09,w,.019,.02,0xd5b87c);
    }
    house(k,.37,.325,-.203,.54);house(k,.02,.322,-.455,.366);
    for(let i=0;i<9;i++){
      let a=1.34+.42*i;
      grove(k,.792*sin(a),.32,.792*cos(a),.394+.39*rng(),true);
    }
    grove(k,-.388,.317,.279,1.14,true);
    if(!k.compact)for(let i=0;i<7;i++)k.flowers(.064+.095*i,.441-.03*i,.315,6,.086,.51);
  }else{
    mountain(k,-.383,-.507,.517,.681,1.6);mountain(k,.364,-.533,.495,.806,1.45);
    for(let i=-3;i<=3;i++)house(k,i*.237,.322,-.262+.012*i*i,.257);
    k.ball(0,.31,.053,.817,.032,.272,0x459fa7);
    for(let i=0;i<22;i++)rock(-.71+i*.067,.342,.053+sin(i)*.08,.022,.002,.006,white);
    for(let i of [0,1,4])grove(k,-.668+i*.314,.3,.44+.1*cos(i),i===0?.85:.19+rng()*.151);
    k.flowers(.04,.747,.312,26,.17,.56);
  }
}
const scenes={walnut,niyangge:pavilion,cypress,kading:gorge,cuomu:lake,yani:wetland,
  namcha:k=>pass(k,true),sejila:k=>pass(k,false),gala:k=>village(k,true),lulang:k=>village(k,false)};
export function landscape(root,spot,anims){
  const kit=workshop(root,spot.id*9089);
  scenes[spot.diorama](kit,root,anims);
  kit.finish();
}


// Lobby and arena share geometry, while retaining independent world transforms.
const landmarks=new Map();
export function territoryModel(key,scale){
  if(!landmarks.has(key)){
    const model=new T.Group();
    const kit=workshop(model,9089,true);
    scenes[key](kit);
    kit.finish();
    model.position.y=-.28;
    landmarks.set(key,model);
  }
  const group=new T.Group();
  group.add(landmarks.get(key).clone());
  group.scale.set(scale,scale*(key==='namcha'?1.42:1.16),scale);
  return group;
}
