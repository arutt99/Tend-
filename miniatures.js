// Orthographic miniatures. Bake the sun's depth map once per restoration.
// Only the camera or geometry needs a new raster. Weather runs on a second canvas.
function miniature(place,step){
 const mesh=[],lights=[],markers=[],mist=[]
 let seed=8181+place*123
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {cos,sin,PI,max,min,sqrt,hypot}=Math, tau=2*PI
 const pick=a=>a[Math.floor(random()*a.length)]
 const sun=[-.52,.78,.35]
 function face(a,b,c,col,gain=1){
  let [u,v,w]=b.map((n,i)=>n-a[i]),[l,m,n]=c.map((n,i)=>n-a[i])
  let x=v*n-w*m,y=w*l-u*n,z=u*m-v*l,d=hypot(x,y,z)
  if(!d)return
  let diffuse=max(0,(x*sun[0]+y*sun[1]+z*sun[2])/d)
  let h=parseInt(col.replace('#',''),16),unlit=col.startsWith('#')
  mesh.push(...a,...b,...c,(h>>16)*gain,(h>>8&255)*gain,(h&255)*gain,unlit?-1:diffuse,unlit?1:.67+.09*y/d)
 }
 function quad(a,b,c,d,col,k){face(a,b,c,col,k);face(a,c,d,col,k)}
 function box(x,y,z,w,h,d,col,r=0){
  function corner(i,j,k){return [x+(w*i*cos(r)-d*k*sin(r))/2,y+h*j/2,z+(w*i*sin(r)+d*k*cos(r))/2]}
  let a=corner(-1,-1,-1),b=corner(1,-1,-1),c=corner(1,-1,1),e=corner(-1,-1,1),
   A=corner(-1,1,-1),B=corner(1,1,-1),C=corner(1,1,1),E=corner(-1,1,1)
  quad(A,E,C,B,col);quad(a,b,c,e,col);quad(e,c,C,E,col);quad(b,a,A,B,col);quad(c,b,B,C,col);quad(a,e,E,A,col)
 }
 // A lathed profile with optional lobed sides.
 function turn(x,y,z,rings,col,N=12,rough=0,rot=0,scale=1){
  let prev
  for(let t=0;t<rings.length;t++){
   let [height,r,paint]=rings[t],row=[]
   for(let i=0;i<N;i++){
    let a=i*tau/N+rot,R=r*(rough?1+rough*(random()-.5):1)
    row.push([x+cos(a)*R,y+height,z+sin(a)*R*scale])
   }
   if(prev)for(let i=0;i<N;i++){
    let j=(i+1)%N
    quad(prev[i],row[i],row[j],prev[j],paint||col,rough?.92+random()*.16:1)
   }
   prev=row
  }
 }
 function post(x,y,z,r,h,col,N=10,r2=r){turn(x,y,z,[[0,0],[0,r],[h,r2],[h,0]],col,N)}
 function rock(x,y,z,r,h,col,s=1){turn(x,y,z,[[-h*.48,0],[-h*.28,r*.78],[.02*h,r],[h*.32,r*.76],[.53*h,0]],col,8,.37,random(),s)}
 const wood='854431',trim='482f32',gold='e6ac5b',iron='334553',tile='37505a',cream='fce2ac',snow='e4f0fa',red='c04a32',lit='#ffdc87'
 function light(x,y,z,r,c='255,167,51'){lights.push([x,y,z,r,c])}
 function pine(x,z,h,y=0,frost=false){
  post(x,y,z,.06*h,h*.82,trim,7,.01)
  for(let i=0;i<4;i++){
   let r=(.25-.037*i)*h,b=y+h*(.18+i*.16),H=h*(.39-i*.01)
   turn(x,b,z,[[0,0],[0,r],[H,.01]],pick(['22444a','2b5a53','3a6760']),8,.23,i)
   if(frost)turn(x,b+.05*h,z,[[0,0],[0,r*.94],[H,.01]],snow,8,.12,i)
  }
 }
 function maple(x,z,h,colors){
  post(x,0,z,.053*h,h*.78,trim,8,.06)
  for(let i=0;i<9;i++){
   let a=2.4*i,l=(.27-i*.019)*h,X=x+l*cos(a),Z=z+l*sin(a),Y=(.55+i*.052)*h
   box((X+x)/2,Y-.33,(Z+z)/2,l,.09,.1,trim,a)
   for(let j=0;j<5;j++)rock(X+(random()-.5)*.34*h,Y+random()*.28,Z+(random()-.5)*.35*h,(.12+random()*.13)*h,h*.25,pick(colors))
  }
 }
 function base(ground,side,water=false){
  turn(0,0,0,[[-1.27,0],[-1.27,3.52],[-1.14,3.77],[-1.06,3.8,gold],[-1,3.9],[-.38,4.27],[-.14,4.4],[-.11,4.41,ground],[0,4.33,ground],[0,0,ground]],side,32)
  for(let i=0;i<85;i++){
   let a=i*2.4,r=3.98+random()*.22,h=random()*.94+.32
   rock(r*cos(a),-.63,r*sin(a),.32+random()*.29,h,pick([side,'3c4654','566065','534852']))
  }
  for(let i=0;i<160;i++){
   let a=random()*tau,r=sqrt(random())*4.2,x=cos(a)*r,z=sin(a)*r
   if(water)box(x,.015,z,random()*.52+.05,.018,.045,pick(['6098a2','87c2be','386f86']))
   else if(i<95)rock(x,.013,z,random()*.12+.04,.09,pick([ground,side,'aaa184']))
   else if(place!==4)post(x,0,z,.05,.1+random()*.21,pick(['819351','a09644','537050']),4,0)
  }
 }
 function lantern(x,y,z,on){
  post(x,y,z,.24,.16,iron,6,.16);post(x,y+.16,z,.1,.54,iron)
  post(x,y+.64,z,.23,.11,iron,6)
  post(x,y+.75,z,.17,.35,on?lit:'b29b7c',6)
  post(x,y+1.1,z,.34,.25,iron,6,.05);post(x,y+1.35,z,.055,.1,gold)
  if(on)light(x,y+.9,z,.91)
 }
 function roof(x,y,z,w,d,h,frost=false){
  for(let s of [-1,1]){
   const point=(a,b)=>[x+a*(w-.9*b),y+h*b+.19*a*a*(1-b)-sin(PI*b)*.14,z+s*d*(1-b)]
   for(let i=-15;i<15;i++)for(let j=0;j<5;j++){
    let a=i/15,A=(i+1)/15,b=j/5,B=(j+1)/5
    let corners=[point(a,b),point(A,b),point(A,B),point(a,B)]
    if(s<0)corners.reverse()
    quad(...corners,frost?snow:tile,i%2?.92:1.05)
    if(!j){
     let l=point(a,0),r=point(A,0)
     quad(l,r,[r[0],r[1]-.13,r[2]],[l[0],l[1]-.13,l[2]],trim)
    }
   }
   let t=x+s*w
   quad([t,y+.19,z-d],[t,y+.19,z+d],[t-s*.9,y+h,z],[t-s*.9,y+h,z],tile)
   box(x+s*(w-.84),y+h+.08,z,.14,.32,.2,gold)
  }
  box(x,y+h+.03,z,w*2-1.48,.16,.19,trim)
 }
 function house(x,y,z,w,d,h,on,frost=false){
  box(x,y+.16,z,w+.72,.32,d+.8,trim)
  for(let i=0;i<14;i++)box(x+(i-6.5)*(w+.76)/14,y+.34,z,(w+.76)/14-.013,.08,d+.9,wood)
  box(x,y+h/2+.23,z,w,h-.28,d,on?lit:'e3be92')
  for(let s of [-1,1]){
   for(let i=-6;i<=6;i++)box(x+i*w/12,y+h*.5+.22,z+s*d/2,i%3?.036:.12,h-.25,.12,i%3?wood:trim)
   for(let i=-3;i<=3;i++)box(x+s*w/2,y+h*.5+.22,z+i*d/6,.11,h-.25,.08,trim)
   for(let i=0;i<=4;i++)box(x,y+.42+(h-.4)*i/4,z+s*d/2,w+.12,.056,.075,wood)
   box(x,y+h-.08,z+s*d*.5,w+.56,.21,.24,trim)
   if(on)light(x,y+1.1,z+s*d/2,2.2)
  }
  roof(x,y+h,z,w*.5+.62,d*.5+.63,1.06,frost)
 }
 if(place===0){
  base('839455','504845')
  house(.28,0,-1,3.9,2.35,2.45,step>=3)
  for(let i=0;i<3;i++)box(.2,.06+i*.11,.77-i*.21,1.44,.12,.35,wood)
  maple(-2.6,-.56,3.48,['aa3224','ed5929','f47c2d','de391e','fba33e'])
  pine(2.44,-1.94,3.3);pine(3.2,-.8,2.49)
  for(let i=-16;i<=16;i++){
   let x=i*.21,z=1.94+.23*sin(x*1.5)
   box(x,.034,z,.24,.056,1.04,step?'56a8aa':'746f62')
   if(step&&i%2)box(x,.071,z+random()*.65-.32,.25,.01,.04,'a9ece3')
   for(let s of [-1,1])rock(x,.07,z+.54*s,.19+random()*.19,.33,pick(['696959','939386','646869']))
  }
  for(let j=-5;j<=5;j++){
   let y=.47-.009*j*j
   box(.38,y,2.04+.22*j,1.2,.15,.2,red)
   for(let s of [-1,1]){
    if(j%2)post(.38+s*.57,y,2.04+.22*j,.046,.5,trim)
    box(.38+s*.57,y+.39,2.04+.22*j,.085,.08,.236,red)
   }
  }
  for(let i=0;i<18;i++)rock(-2+random()*1.2,.27,2.8+random()*.35,.34,.6,pick(['638044','afac44','819832']))
  turn(-2.46,0,1.15,[[0,.43],[.72,.57],[.72,.43],[.52,.38],[.52,0,step?'#84cfc6':iron]],'7c8780')
  post(-3.13,0,.9,.09,1.5,'9ba852');box(-2.85,1.41,1,.8,.16,.17,'bdc467',.36)
  if(step)post(-2.49,.53,1.14,.035,.86,'#b4f0ee')
  box(2.38,.29,.92,1.33,.19,.95,wood)
  for(let s of [-1,1])box(2.38+s*.5,.16,.92,.13,.32,.8,trim)
  turn(2.38,.38,.92,[[0,.17],[.16,.35],[.43,.29],[.48,.14],[.5,0,gold]],iron)
  post(2.38,.86,.92,.07,.09,gold)
  for(let i of [-1,1])post(2.38+i*.48,.39,1.1,.1,.16,cream,10,.136)
  if(step>=2)mist.push([2.38,1,.92])
  lantern(1.57,0,3,step>=3);lantern(-1.48,.35,.56,step>=3)
  markers.push([-2.57,1.49,1.19],[2.45,1.09,.99],[.26,1.68,.26])
 }
 if(place===1){
  base('316781','293c56',true)
  for(let i=0;i<72;i++){
   let a=i*2.4,r=1+random()*1.68
   rock(cos(a)*r-.52,.21,sin(a)*r-.66,.43+random()*.51,.58+random()*1.2,pick(['405369','64737b','384358','788188']))
  }
  let x=-.67,z=-.74
  turn(x,0,z,[[0,1.44],[.99,1.23],[1.14,1.19,cream],[2.07,1.03,cream],[2.84,.91,red],[3.78,.78,cream],[3.96,1,iron],[4.1,1,iron],[4.1,0,iron]],iron,18)
  for(let i=0;i<14;i++){
   let a=i*tau/14
   post(x+.94*cos(a),4.1,z+.94*sin(a),.026,.44,iron)
   if(!(i%2))post(x+.57*cos(a),4.15,z+.57*sin(a),.048,1.11,iron)
  }
  turn(x,0,z,[[4.52,.99],[4.58,.99]],iron,14)
  post(x,4.12,z,.53,1.04,step>=2?lit:'60939e')
  post(x,5.14,z,.84,.59,red,14,.12);post(x,5.72,z,.06,.44,gold)
  for(let i=0;i<3;i++)box(x,1.41+i*1.01,z+1.11-i*.168,.24,.51,.12,step>=3?lit:iron)
  if(step>=2)light(x,4.66,z,2.3)
  for(let i=0;i<10;i++)box(1.33,.28,1.05+i*.28,1.23,.16,.254,wood)
  for(let j of [1.1,2.4,3.55])for(let i of [.82,1.84])post(i,0,j,.09,.72,trim)
  lantern(1.84,.59,1.1,step>=1)
  let X=-1.48,Z=2.76
  turn(X,.02,Z,[[0,.48],[.46,.83],[.48,0,cream]],red,10,0,0,.48)
  post(X,.44,Z,.041,1.64,trim)
  if(step){
   face([X,2,Z],[X,.68,Z],[X-.68,.68,Z],cream)
   face([X+.06,1.82,Z],[X+.62,.68,Z],[X+.06,.68,Z],red)
  }
  if(step===3)light(X,.61,Z,.86)
  markers.push([X,1,Z],[x,4.93,z],[1.85,1.96,1.1])
 }

 if(place===2){
  base('b59357','624947')
  for(let i=-5;i<=5;i++)pine(.61*i,-2.36+.035*i*i,1.62+random()*2.51)
  maple(-2.84,-.65,3.6,['ef8234','d6842a','ffbc47','f9cc62'])
  box(0,.18,-.39,6.6,.36,2.61,'9b8372')
  box(.54,1.37,-.76,3.91,2,1.62,'a84032')
  box(.52,2.48,-.65,4.8,.23,2.79,iron)
  for(let i=0;i<22;i++)box(-1.77+i*.22,2.61,-.65,.19,.07,2.79,'546573')
  for(let i of [-1.08,-.23,.62,1.47,2.19]){
   box(i,1.45,.07,.67,1.17,.12,cream)
   box(i,1.45,.15,.51,1.01,.07,step?lit:'455565')
   box(i,1.45,.2,.06,1.03,.05,cream)
   box(i,1.6,.2,.56,.07,.05,cream)
  }
  for(let i of [-1.58,2.63])box(i,1.39,.59,.13,2.25,.13,trim)
  for(let i=-3.6;i<=3.6;i+=.32)box(i,.11,1.91,.18,.14,1.38,trim)
  for(let i of [1.5,2.32])box(0,.2,i,6.99,.09,.09,iron)
  for(let i=-4;i<=4;i++)box(i*.55,.065,3.14,.46,.09,.6,'b8a08c')
  for(let x of [-2.21,-.04]){
   box(x,.85,1.93,2.07,.8,1.16,x< -1?red:'2e6360')
   box(x,1.6,1.93,2.02,.82,1.12,trim)
   box(x,2.05,1.93,2.15,.16,1.32,iron)
   for(let side of [-1,1])for(let i=-1;i<=1;i++){
    box(x+i*.61,1.59,1.93+.56*side,.49,.56,.04,step===3?lit:'799ca3')
    box(x,1.13,1.93+side*.59,2,.064,.05,gold)
    rock(x+.65*i,.46,1.93+side*.52,.245,.56,iron,.33)
   }
  }
  post(.61,2.07,1.96,.15,.48,iron,8,.24)
  if(step===3){mist.push([.61,2.6,1.96]);light(1,.99,1.96,1.42)}
  post(2.93,0,.74,.075,2.73,iron)
  for(let i=0;i<32;i++){
   let a=i*tau/32
   box(2.93+.5*cos(a),2.66+.5*sin(a),.75,.15,.15,.28,iron)
   box(2.93+.41*cos(a),2.66+.41*sin(a),.78,.12,.12,.26,gold)
  }
  box(2.93,2.66,.73,.8,.8,.28,cream)
  box(2.93,2.8,.96,.048,.35,.04,trim)
  box(3.07,2.66,.96,.27,.05,.04,trim)
  if(step>=2)light(2.93,2.63,.93,1.1)
  markers.push([-.26,1.76,.19],[2.93,2.71,1],[1.74,.42,2.53])
 }
 if(place===3){
  base('ba7861','68455b')
  for(let i=0;i<42;i++){
   let a=i*2.4,r=3.2+random()*.72
   rock(cos(a)*r,.04,sin(a)*r,.44,.33+random()*.63,pick(['ac6252','945447','7a4346']))
  }
  let x=-.82,z=-.76
  post(x,0,z,2,.46,iron,16)
  turn(x,.46,z,[[0,1.71],[1.91,1.71],[2,1.9,gold],[2.15,1.9,iron],[2.24,1.7,gold],[2.9,1.51,tile],[3.42,1.13,tile],[3.8,.66,tile],[3.9,0,tile]],'de996f',24)
  for(let i=0;i<12;i++){
   let a=tau*i/12,X=x+1.71*cos(a),Z=z+1.71*sin(a)
   box(X,1.49,Z,.1,1.18,.53,iron,a)
   box(X,1.49,Z,.13,.99,.38,step>=1?lit:'6183a3',a)
   post(X,.39,Z,.074,2.1,iron)
  }
  for(let i=0;i<30;i++){
   let X=x+i*.084,Y=3.6+i*.059
   box(X,Y,z,.083,.53,.6,i%8<2?gold:'58494b')
  }
  box(x+2.51,5.39,z,.09,.47,.48,step===3?'#fff4af':'5ea9bc')
  if(step===3)light(x+2.51,5.39,z,1.93,'156,225,255')
  for(let i=0;i<5;i++)box(-.72,.49-.097*i,1.14+.34*i,1.49,.19,.39,'e2b793')
  post(2.23,0,1.31,.91,.39,iron)
  post(2.23,.39,1.31,.81,.09,gold)
  post(2.23,.42,1.31,.062,1.39,gold)
  rock(2.23,1.86,1.31,.31,.6,step>=2?lit:gold)
  if(step>=2)light(2.23,1.86,1.31,1.12)
  for(let i=0;i<3;i++){
   let a=2.4*i,y=.76+i*.32
   box(2.23,y,1.31,1.63,.05,.05,gold,a)
   rock(2.23+.79*cos(a),y,1.31+.79*sin(a),.16,.31,['b6ddf4',red,'61b8b9'][i])
  }
  markers.push([-.6,1.48,1.14],[2.23,1.88,1.31],[1.53,5.29,z])
 }
 if(place===4){
  base(snow,'526479')
  for(let i=-3;i<=3;i++)pine(i*.93,-2.42,.74+random()*3.09,0,true)
  house(.27,.43,-.91,3.62,2.31,2.6,step>=3,true)
  box(.27,.23,-.91,4.54,.46,3.46,'617180')
  for(let i=0;i<6;i++)box(.27,.76-i*.133,.67+i*.38,1.86,.18,.41,i%2?snow:'a6bdcb')
  for(let s of [-1,1]){
   let x=.27+1.19*s
   post(x,.1,2.62,.126,2.45,red)
   post(x,.05,2.62,.16,.56,iron)
   pine(3.08*s,-.16,s>0?3.69:2.71,0,true)
   lantern(.27+s*1.44,.05,1.51,step>=1)
   lantern(.27+s*.96,0,3.44,step>=3)
  }
  box(.27,2.46,2.62,3.4,.18,.24,red)
  box(.27,2.69,2.62,3.67,.23,.39,iron)
  box(.27,2.84,2.62,3.77,.08,.48,snow)
  box(.27,2.08,2.62,3.18,.13,.16,red)
  post(.27,1.51,2.62,.27,.56,step>=2?lit:gold,10,.16)
  markers.push([.27,.32,3.1],[.27,1.91,2.67],[.27,2.54,.31])
 }
 // Depth increases toward the camera. Each triangle stores xyz*3, rgb, diffuse and ambient.
 const data=new Float32Array(mesh)
 const depth=new Float32Array(640*640).fill(-99)
 const shadowCam=camera(Math.atan2(sun[0],sun[2]),Math.asin(sun[1]),640,640,50)
 draw(shadowCam,640,640,depth)
 function camera(a,b,w,h,s){
  let u=cos(a),v=sin(a),l=cos(b),m=sin(b)
  return (x,y,z)=>[w*.5+s*(u*x-v*z),h*.5-s*((y-1.44)*l-m*(v*x+u*z)),(y-1.44)*m+l*(v*x+u*z)]
 }
 function draw(project,w,h,buffer,pixels){
  for(let i=0;i<data.length;i+=14){
   let [x,y,z]=project(data[i],data[i+1],data[i+2]),
    [X,Y,Z]=project(data[i+3],data[i+4],data[i+5]),
    [U,V,W]=project(data[i+6],data[i+7],data[i+8])
   const x0=max(0,Math.ceil(min(x,X,U))),x1=min(w-1,Math.floor(max(x,X,U))),
    y0=max(0,Math.ceil(min(y,Y,V))),y1=min(h-1,Math.floor(max(y,Y,V)))
   let d=(X-x)*(V-y)-(Y-y)*(U-x)
   if(x0>x1||y0>y1||!d)continue
   const dx=(V-y)/d,dy=(x-U)/d,ex=(y-Y)/d,ey=(X-x)/d
   let a,b,c
   let dif=data[i+12],amb=data[i+13]
   if(pixels&&dif>0){
    a=shadowCam(data[i],data[i+1],data[i+2])
    b=shadowCam(data[i+3],data[i+4],data[i+5]).map((n,k)=>n-a[k])
    c=shadowCam(data[i+6],data[i+7],data[i+8]).map((n,k)=>n-a[k])
   }
   for(let py=y0;py<=y1;py++){
    let p=(x0-x)*dx+(py-y)*dy,q=(x0-x)*ex+(py-y)*ey
    for(let px=x0,j=py*w+px;px<=x1;px++,j++,p+=dx,q+=ex){
     if(p<-.00001||q<-.00001||p+q>1.00001)continue
     let t=z+(Z-z)*p+(W-z)*q
     if(t<buffer[j])continue
     buffer[j]=t
     if(!pixels)continue
     let light=0
     if(dif>0){
      let k=Math.round(a[0]+p*b[0]+q*c[0])+640*Math.round(a[1]+p*b[1]+q*c[1])
      let dist=a[2]+p*b[2]+q*c[2]+.045
      light=dif*.58*(Number(depth[k]<=dist)+Number(depth[k+1]<=dist)+Number(depth[k-640]<=dist)) / 3
     }
     const r=j*4,lit=dif<0
     pixels[r]=data[i+9]*(amb+light)+(lit?0:3)
     pixels[r+1]=data[i+10]*(amb+light*.89)+(lit?0:7)
     pixels[r+2]=data[i+11]*(amb+light*.68)+(lit?0:16)
     pixels[r+3]=255
    }
   }
  }
 }
 function render(ctx,a,b,zoom){
  let {width:w,height:h}=ctx.canvas,s=min(w/10.3,h/9.2)*zoom
  let project=camera(a,b,w,h,s),z=new Float32Array(w*h).fill(-99),img=ctx.createImageData(w,h)
  draw(project,w,h,z,img.data)
  // Short contact shadows where objects meet.
  let r=Math.ceil(.087*s)
  for(let j=r*w;j<z.length-r*w;j++){
   if(z[j]===-99)continue
   let k=1
   for(let off of [r,-r,r*w,-r*w]){
    let dz=z[j+off]-z[j]
    if(dz>.14&&dz<1.2)k-=.078
   }
   if(k<1)for(let i=0;i<3;i++)img.data[j*4+i]*=k
  }
  ctx.putImageData(img,0,0)
  return {project,s,visible:(x,y,d)=>d+.36>=z[Math.round(y)*w+Math.round(x)]}
 }
 return {render,markers,mist,lights}
}
if(typeof module!=='undefined')module.exports=miniature
