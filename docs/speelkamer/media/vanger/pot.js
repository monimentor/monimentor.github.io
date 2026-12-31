/* Knikkers in een glazen pot: echte botsingen met een kleine Verlet-simulatie. */
export function potfysica({straal=.56,hoogte=1,r=.105,max=70}={}){
 const p=new Float32Array(max*3),q=new Float32Array(max*3),R=new Float32Array(max),H=1/120;let n=0,rest=0;
 return{p,R,get n(){return n},
  erbij(x,y,z,vx=0,vy=0,vz=0,rr=r){if(n>=max)return -1;const i=n++,k=i*3;p[k]=x;p[k+1]=y;p[k+2]=z;q[k]=x-vx*H;q[k+1]=y-vy*H;q[k+2]=z-vz*H;R[i]=rr;return i},
  stap(dt,ax=0,az=0){rest=Math.min(rest+dt,H*5);while(rest>=H){rest-=H;const g=-9*H*H,gx=ax*H*H,gz=az*H*H,mx=6*H;
   for(let i=0;i<n;i++){const k=i*3;let vx=(p[k]-q[k])*.995,vy=(p[k+1]-q[k+1])*.995,vz=(p[k+2]-q[k+2])*.995;const s=Math.hypot(vx,vy,vz);if(s>mx){const f=mx/s;vx*=f;vy*=f;vz*=f}q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];p[k]+=vx+gx;p[k+1]+=vy+g;p[k+2]+=vz+gz}
   for(let it=0;it<5;it++){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=i*3,b=j*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],m=R[i]+R[j],d2=dx*dx+dy*dy+dz*dz;if(d2<m*m&&d2>1e-10){const d=Math.sqrt(d2),o=(m-d)/d*.5;p[a]-=dx*o;p[a+1]-=dy*o;p[a+2]-=dz*o;p[b]+=dx*o;p[b+1]+=dy*o;p[b+2]+=dz*o}}
    for(let i=0;i<n;i++){const k=i*3,r=R[i];let raak=false;if(p[k+1]<r){p[k+1]=r;raak=true}if(p[k+1]<hoogte+r){const l=Math.hypot(p[k],p[k+2]),m=straal-r;if(l>m){p[k]*=m/l;p[k+2]*=m/l;raak=true}}if(raak)for(let c=0;c<3;c++)q[k+c]+=(p[k+c]-q[k+c])*.08}}}},
  leeg(){n=0}}
}
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('pot.js')){const f=potfysica();for(let i=0;i<60;i++){f.erbij((Math.random()-.5)*.6,1.6,(Math.random()-.5)*.6,0,-3);for(let k=0;k<12;k++)f.stap(1/60)}for(let k=0;k<240;k++)f.stap(1/60);let t=0,o=0,b=0;for(let i=0;i<f.n;i++){t=Math.max(t,f.p[i*3+1]);b=Math.max(b,Math.hypot(f.p[i*3],f.p[i*3+2])+f.R[i]-.56);for(let j=0;j<i;j++)o=Math.max(o,f.R[i]+f.R[j]-Math.hypot(...[0,1,2].map(c=>f.p[i*3+c]-f.p[j*3+c])))}console.log('knikkers',f.n,'hoogste',t.toFixed(2),'overlap/r',(o/.105).toFixed(3),'buiten wand',b.toFixed(4))}
