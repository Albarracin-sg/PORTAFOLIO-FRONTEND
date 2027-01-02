const { min, max, sin, cos, abs, sqrt, pow } = Math;

// Adapted from the pond character in Albarracin-sg/jardin, index.html (teatro).
export type Face = 'awake' | 'waiting' | 'lost' | 'surprised' | 'happy' | 'offline';

export function createPainter(ctx:CanvasRenderingContext2D, dark:boolean) {
  let cols=0,rows=0,unit=0,field=new Float32Array(0),impulse=-10,side=0;
  const ink=' .:;~+=ox*%#@';
  function put(x:number,y:number,v:number){
const i=Math.round((cols-1)/2+x*unit),j=Math.round((rows-1)/2+y*unit/1.65)
if(i>=0&&i<cols&&j>=0&&j<rows)field[i+j*cols]=2+v
}
function curve(x:number,y:number,b:number,c:number,X:number,Y:number,r:number,R:number,light=1){
const n=Math.ceil(unit*2.1*(Math.hypot(x-b,y-c)+Math.hypot(X-b,Y-c)))
for(let i=0;i<=n;i++){
const u=i/n,f=1-u,dx=f*(b-x)+u*(X-b),dy=f*(c-y)+u*(Y-c),d=Math.hypot(dx,dy)||1
const px=f*f*x+2*f*u*b+u*u*X,py=f*f*y+2*f*u*c+u*u*Y,w=r*f+R*u
const k=Math.ceil(w*unit*1.5)
for(let j=-k;j<=k;j++){const v=j/k
put(px-v*w*dy/d,py+v*w*dx/d,light*(.18+.74*sqrt(1-v*v)*(.75+.25*v)+.08*sin(u*22)))}
}}
function eye(time:number,hit:number,face:Face){
const sleepy=face==='waiting';
const lost=face==='lost';
const wide=face==='surprised';
const happy=face==='happy';
const tiny=cols<48;
let blink=1-pow(max(0,cos(1.52*time+2)),100)
blink*=1-.97*Math.exp(-100*(time-impulse-.115)**2)
let gaze=.075*sin(time*1.26)+side*.13,phase=.053*sin(time*.83)+hit*.14
if(sleepy) gaze=.13*sin(time*1.8);
if(lost) gaze=.115*Math.tanh(4*sin(time*2.1));
if(wide) gaze=0;
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
const x=(i-(cols-1)/2)/unit,y=(j-(rows-1)/2)*1.65/unit
const a=Math.atan2(y,x)+phase,r=Math.hypot(x,y),b=abs(Math.atan2(sin(a*8),cos(a*8)))/8
const lim=(.944+.029*sin(time*2+3*a))/(cos(b)+2.82*sin(b))
if(r<lim)field[j*cols+i]=.69+.16*cos(17*r+time*2)+.13*sin(43*a+time)+.09*sin(i*24+j*7)
const u=x/(tiny ? .43:.37);
if(abs(u)<1){
  const bend=happy ? .15*u*u-.075:lost?-.2*x:0;
  const dy=y-bend;
  const height=(wide ? .23:lost ? .185:sleepy ? .065:tiny ? .19:.145)*(1-u*u)*blink;
  const rim=tiny ? .082:.032;
  if(happy || face==='offline'){
    if(abs(dy-(happy?0:.08-.14*u*u))<rim*1.6)field[j*cols+i]=3;
  }else if(abs(dy)<height+rim){
    const pupil=Math.hypot(x-gaze,dy);
    const glint=!tiny && Math.hypot(x-gaze+.035,dy+.038)<.026;
    const iris=pupil<(wide ? .065:tiny ? .14:.101) && !glint;
    const lid=abs(dy)>=height;
    field[j*cols+i]=lid || (dark?!iris:iris) ? 3 : 0;
  }
}}
for(const s of [-1,1]){
const lev=(wide?-.16:lost?s*.115:sleepy ? .12:happy?-.09:0)+.026*sin(time*1.5)+.065*hit,tilt=.024*sin(time*1.74)
function stroke(points:number[]){
for(let n=2;n<points.length;n+=4){
const [x,y,b,c,X,Y]=points.slice(n-2,n+4)
curve(s*x,y+lev,s*b,c+lev,s*X,Y+lev,.025,.025,1.15)}}
stroke([.88,.12,.98,.44,.81,.51,.64,.63,.45,.43,.36,.33,.19,.283,.157,.187,.35,.21,.56,.24,.526,.061,.49,-.07,.34+tilt,-.44,.34,-.54,.45,-.42,.565,-.29,.644,-.066,.627,-.47,.69,-.5,.762,-.56,.761,-.35,.76,-.129,.777,.084])
stroke([.76,-.18,.82,-.29,.872,-.167,.97,-.162,.93,.028,.95,.14,.788,.105])
stroke([.867,-.18,.84,.04,.87,.107])
if(s<0){
stroke([.61,.185,.715,.27,.783,.39]);stroke([.786,.198,.71,.286,.605,.36])
}else{
for(let k=0;k<290;k++){const a=k*.029,r=.014+.015*a
for(let q=-.011;q<.012;q+=.008)put(.702+(r+q)*cos(a),.297+lev+(r+q)*sin(a),2.9)}
}}
}

  return (time:number, width:number, gaze:number, tap:number, accent:boolean, face:Face='awake') => {
    side=gaze;
    impulse=tap;
    const density=width>340?112:width>180?76:width>95?52:32;
    if(cols!==density){
      cols=density;
      rows=Math.round(cols/1.65);
      unit=min((cols-2)/2,(rows-2)*1.65/1.96);
      field=new Float32Array(cols*rows);
      ctx.canvas.width=cols*10;
      ctx.canvas.height=rows*17;
      ctx.font='bold 17px monospace';
      ctx.textBaseline='middle';
    }
    field.fill(0);
    eye(time,Math.exp(-4*max(0,time-tap)),face);
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    const star=accent ? (dark?'#ff977a':'#b93520') : (dark?'#c298ff':'#5310b4');
    const hands=dark?'#fff3d6':'#150a2b';
    for(let y=0;y<rows;y++){
      let row='',light=false;
      for(let x=0;x<=cols;x++){
        let v=x===cols?0:field[y*cols+x];
        if((v>=2)!==light || x===cols){
          ctx.fillStyle=light?hands:star;
          if(row.trim()){
            const left=(x-row.length)*10;
            ctx.fillText(row,left,y*17+8,row.length*10);
            if(!dark || cols<48)ctx.fillText(row,left+.6,y*17+8,row.length*10);
          }
          row='';light=!light;
        }
        if(v>=2) v=.7+.3*(v-2);
        row+=ink[min(ink.length-1,max(0,Math.floor(v*12.5+((x+y)%2)*.7)))];
      }
    }
  };
}

