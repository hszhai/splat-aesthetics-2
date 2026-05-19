import { useState, useRef, useEffect, useCallback, useMemo } from "react";

// ─── Utah Teapot Bézier Patches ───
const TEAPOT_PATCHES = [
  { name:"body", controls:[[0,0,1.4],[.784,0,1.4],[1.4,0,.784],[1.4,0,0],[0,.3,1.5],[.84,.3,1.5],[1.5,.3,.84],[1.5,.3,0],[0,.9,1.5],[.84,.9,1.5],[1.5,.9,.84],[1.5,.9,0],[0,1.2,1.35],[.756,1.2,1.35],[1.35,1.2,.756],[1.35,1.2,0]] },
  { name:"body", controls:[[1.4,0,0],[1.4,0,-.784],[.784,0,-1.4],[0,0,-1.4],[1.5,.3,0],[1.5,.3,-.84],[.84,.3,-1.5],[0,.3,-1.5],[1.5,.9,0],[1.5,.9,-.84],[.84,.9,-1.5],[0,.9,-1.5],[1.35,1.2,0],[1.35,1.2,-.756],[.756,1.2,-1.35],[0,1.2,-1.35]] },
  { name:"body", controls:[[0,0,-1.4],[-.784,0,-1.4],[-1.4,0,-.784],[-1.4,0,0],[0,.3,-1.5],[-.84,.3,-1.5],[-1.5,.3,-.84],[-1.5,.3,0],[0,.9,-1.5],[-.84,.9,-1.5],[-1.5,.9,-.84],[-1.5,.9,0],[0,1.2,-1.35],[-.756,1.2,-1.35],[-1.35,1.2,-.756],[-1.35,1.2,0]] },
  { name:"body", controls:[[-1.4,0,0],[-1.4,0,.784],[-.784,0,1.4],[0,0,1.4],[-1.5,.3,0],[-1.5,.3,.84],[-.84,.3,1.5],[0,.3,1.5],[-1.5,.9,0],[-1.5,.9,.84],[-.84,.9,1.5],[0,.9,1.5],[-1.35,1.2,0],[-1.35,1.2,.756],[-.756,1.2,1.35],[0,1.2,1.35]] },
  { name:"body_u", controls:[[0,1.2,1.35],[.756,1.2,1.35],[1.35,1.2,.756],[1.35,1.2,0],[0,1.5,1.2],[.672,1.5,1.2],[1.2,1.5,.672],[1.2,1.5,0],[0,1.8,.9],[.504,1.8,.9],[.9,1.8,.504],[.9,1.8,0],[0,2,.6],[.336,2,.6],[.6,2,.336],[.6,2,0]] },
  { name:"body_u", controls:[[1.35,1.2,0],[1.35,1.2,-.756],[.756,1.2,-1.35],[0,1.2,-1.35],[1.2,1.5,0],[1.2,1.5,-.672],[.672,1.5,-1.2],[0,1.5,-1.2],[.9,1.8,0],[.9,1.8,-.504],[.504,1.8,-.9],[0,1.8,-.9],[.6,2,0],[.6,2,-.336],[.336,2,-.6],[0,2,-.6]] },
  { name:"body_u", controls:[[0,1.2,-1.35],[-.756,1.2,-1.35],[-1.35,1.2,-.756],[-1.35,1.2,0],[0,1.5,-1.2],[-.672,1.5,-1.2],[-1.2,1.5,-.672],[-1.2,1.5,0],[0,1.8,-.9],[-.504,1.8,-.9],[-.9,1.8,-.504],[-.9,1.8,0],[0,2,-.6],[-.336,2,-.6],[-.6,2,-.336],[-.6,2,0]] },
  { name:"body_u", controls:[[-1.35,1.2,0],[-1.35,1.2,.756],[-.756,1.2,1.35],[0,1.2,1.35],[-1.2,1.5,0],[-1.2,1.5,.672],[-.672,1.5,1.2],[0,1.5,1.2],[-.9,1.8,0],[-.9,1.8,.504],[-.504,1.8,.9],[0,1.8,.9],[-.6,2,0],[-.6,2,.336],[-.336,2,.6],[0,2,.6]] },
  { name:"spout", controls:[[1.7,1.275,0],[1.7,1.275,.66],[1.7,.45,.66],[1.7,.45,0],[2.6,1.275,0],[2.6,1.275,.66],[3.1,.675,.66],[3.1,.675,0],[2.3,1.95,0],[2.3,1.95,.25],[2.4,1.875,.25],[2.4,1.875,0],[2.7,2.25,0],[2.7,2.25,.25],[3.3,2.25,.25],[3.3,2.25,0]] },
  { name:"spout", controls:[[1.7,.45,0],[1.7,.45,-.66],[1.7,1.275,-.66],[1.7,1.275,0],[3.1,.675,0],[3.1,.675,-.66],[2.6,1.275,-.66],[2.6,1.275,0],[2.4,1.875,0],[2.4,1.875,-.25],[2.3,1.95,-.25],[2.3,1.95,0],[3.3,2.25,0],[3.3,2.25,-.25],[2.7,2.25,-.25],[2.7,2.25,0]] },
  { name:"handle", controls:[[-1.6,1.875,0],[-1.6,1.875,.3],[-2.3,1.875,.3],[-2.3,1.875,0],[-1.5,2.1,0],[-1.5,2.1,.3],[-2.5,2.1,.3],[-2.5,2.1,0],[-2.5,2.1,0],[-2.5,2.1,.3],[-3,1.65,.3],[-3,1.65,0],[-2.5,.975,0],[-2.5,.975,.3],[-1.6,.975,.3],[-1.6,.975,0]] },
  { name:"handle", controls:[[-2.3,1.875,0],[-2.3,1.875,-.3],[-1.6,1.875,-.3],[-1.6,1.875,0],[-2.5,2.1,0],[-2.5,2.1,-.3],[-1.5,2.1,-.3],[-1.5,2.1,0],[-3,1.65,0],[-3,1.65,-.3],[-2.5,2.1,-.3],[-2.5,2.1,0],[-1.6,.975,0],[-1.6,.975,-.3],[-2.5,.975,-.3],[-2.5,.975,0]] },
  { name:"lid", controls:[[0,2,.6],[.336,2,.6],[.6,2,.336],[.6,2,0],[0,2.1,.6],[.336,2.1,.6],[.6,2.1,.336],[.6,2.1,0],[0,2.2,.45],[.252,2.2,.45],[.45,2.2,.252],[.45,2.2,0],[0,2.4,.2],[.112,2.4,.2],[.2,2.4,.112],[.2,2.4,0]] },
  { name:"lid", controls:[[.6,2,0],[.6,2,-.336],[.336,2,-.6],[0,2,-.6],[.6,2.1,0],[.6,2.1,-.336],[.336,2.1,-.6],[0,2.1,-.6],[.45,2.2,0],[.45,2.2,-.252],[.252,2.2,-.45],[0,2.2,-.45],[.2,2.4,0],[.2,2.4,-.112],[.112,2.4,-.2],[0,2.4,-.2]] },
  { name:"lid", controls:[[0,2,-.6],[-.336,2,-.6],[-.6,2,-.336],[-.6,2,0],[0,2.1,-.6],[-.336,2.1,-.6],[-.6,2.1,-.336],[-.6,2.1,0],[0,2.2,-.45],[-.252,2.2,-.45],[-.45,2.2,-.252],[-.45,2.2,0],[0,2.4,-.2],[-.112,2.4,-.2],[-.2,2.4,-.112],[-.2,2.4,0]] },
  { name:"lid", controls:[[-.6,2,0],[-.6,2,.336],[-.336,2,.6],[0,2,.6],[-.6,2.1,0],[-.6,2.1,.336],[-.336,2.1,.6],[0,2.1,.6],[-.45,2.2,0],[-.45,2.2,.252],[-.252,2.2,.45],[0,2.2,.45],[-.2,2.4,0],[-.2,2.4,.112],[-.112,2.4,.2],[0,2.4,.2]] },
  { name:"knob", controls:[[0,2.4,.2],[.112,2.4,.2],[.2,2.4,.112],[.2,2.4,0],[0,2.55,.3],[.168,2.55,.3],[.3,2.55,.168],[.3,2.55,0],[0,2.7,.12],[.0672,2.7,.12],[.12,2.7,.0672],[.12,2.7,0],[0,2.7,0],[0,2.7,0],[0,2.7,0],[0,2.7,0]] },
  { name:"bottom", controls:[[0,0,1.4],[.784,0,1.4],[1.4,0,.784],[1.4,0,0],[0,-.05,1.3],[.728,-.05,1.3],[1.3,-.05,.728],[1.3,-.05,0],[0,-.05,.7],[.392,-.05,.7],[.7,-.05,.392],[.7,-.05,0],[0,-.05,0],[0,-.05,0],[0,-.05,0],[0,-.05,0]] },
];

const B3 = (t, i) => {
  const c = [1, 3, 3, 1];
  return c[i] * Math.pow(t, i) * Math.pow(1 - t, 3 - i);
};

function evalPatch(ctrls, u, v) {
  let x=0,y=0,z=0;
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) {
    const w = B3(u,i)*B3(v,j), k=i*4+j;
    x+=w*ctrls[k][0]; y+=w*ctrls[k][1]; z+=w*ctrls[k][2];
  }
  return [x,y,z];
}

function patchNormal(ctrls, u, v) {
  const e=0.002, p=evalPatch(ctrls,u,v);
  const pu=evalPatch(ctrls,Math.min(u+e,1),v), pv=evalPatch(ctrls,u,Math.min(v+e,1));
  const du=[pu[0]-p[0],pu[1]-p[1],pu[2]-p[2]], dv=[pv[0]-p[0],pv[1]-p[1],pv[2]-p[2]];
  const nx=du[1]*dv[2]-du[2]*dv[1], ny=du[2]*dv[0]-du[0]*dv[2], nz=du[0]*dv[1]-du[1]*dv[0];
  const len=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
  return [nx/len,ny/len,nz/len];
}

function getControlPoints() {
  const seen=new Set(), pts=[];
  for (const p of TEAPOT_PATCHES) for (const c of p.controls) {
    const k=c.map(v=>v.toFixed(4)).join(",");
    if (!seen.has(k)) { seen.add(k); pts.push([...c]); }
  }
  return pts;
}

function getSplats(density) {
  const splats=[], s=density;
  for (const patch of TEAPOT_PATCHES)
    for (let i=0;i<=s;i++) for (let j=0;j<=s;j++) {
      const u=i/s, v=j/s;
      splats.push({ pos:evalPatch(patch.controls,u,v), normal:patchNormal(patch.controls,u,v), part:patch.name });
    }
  return splats;
}

function project(pt, rY, rX, sc, cx, cy) {
  let [x,y,z]=pt; y-=1.2;
  const cY=Math.cos(rY),sY=Math.sin(rY), x1=x*cY-z*sY, z1=x*sY+z*cY;
  const cX=Math.cos(rX),sX=Math.sin(rX), y1=y*cX-z1*sX, z2=y*sX+z1*cX;
  const d=8, p=d/(d+z2);
  return { x:cx+x1*sc*p, y:cy-y1*sc*p, z:z2, scale:p };
}

const LIGHT = (()=>{ const l=[0.5,0.8,0.6],n=Math.sqrt(l[0]**2+l[1]**2+l[2]**2); return l.map(v=>v/n); })();
const COLORS = { body:[180,160,130],body_u:[190,170,140],spout:[170,150,120],handle:[170,150,120],lid:[195,175,145],knob:[200,180,150],bottom:[160,140,110] };

function computeCoverage(projected, getRadius, W, H) {
  const res=80, grid=new Uint8Array(res*res);
  let bx0=res,bx1=0,by0=res,by1=0;
  for (const p of projected) {
    const r=getRadius(p);
    const gx=(p.x/W)*res, gy=(p.y/H)*res, gr=(r/W)*res;
    const x0=Math.max(0,Math.floor(gx-gr)), x1=Math.min(res-1,Math.ceil(gx+gr));
    const y0=Math.max(0,Math.floor(gy-gr)), y1=Math.min(res-1,Math.ceil(gy+gr));
    for (let yi=y0;yi<=y1;yi++) for (let xi=x0;xi<=x1;xi++) {
      if ((xi-gx)**2+(yi-gy)**2 <= gr*gr*0.65) grid[yi*res+xi]=1;
    }
    bx0=Math.min(bx0,Math.floor(gx)); bx1=Math.max(bx1,Math.ceil(gx));
    by0=Math.min(by0,Math.floor(gy)); by1=Math.max(by1,Math.ceil(gy));
  }
  let filled=0,total=0;
  for (let yi=Math.max(0,by0);yi<=Math.min(res-1,by1);yi++)
    for (let xi=Math.max(0,bx0);xi<=Math.min(res-1,bx1);xi++) { total++; if(grid[yi*res+xi]) filled++; }
  return total>0 ? filled/total : 0;
}

export default function TeapotSplatting() {
  const cLRef=useRef(null), cRRef=useRef(null);
  const [density,setDensity]=useState(8);
  const [splatSz,setSplatSz]=useState(10);
  const [opacity,setOpacity]=useState(0.55);
  const [rot,setRot]=useState({y:0.5,x:0.3});
  const [drag,setDrag]=useState(false);
  const lastM=useRef({x:0,y:0});
  const [autoRot,setAutoRot]=useState(true);
  const [showGaps,setShowGaps]=useState(false);
  const [covL,setCovL]=useState(0);
  const [covR,setCovR]=useState(0);

  const ctrlPts=useMemo(()=>getControlPoints(),[]);
  const splats=useMemo(()=>getSplats(density),[density]);

  const W=380, H=380;

  const draw = useCallback(()=>{
    const cL=cLRef.current, cR=cRRef.current;
    if(!cL||!cR) return;
    const xL=cL.getContext("2d"), xR=cR.getContext("2d");
    const cx=W/2, cy=H/2, sc=W*0.17;
    const {y:rY,x:rX}=rot;
    const bg="#08080d";

    for (const ctx of [xL,xR]) {
      ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle="rgba(255,255,255,0.02)";
      for(let g=0;g<W;g+=30){
        ctx.beginPath();ctx.moveTo(g,0);ctx.lineTo(g,H);ctx.stroke();
        ctx.beginPath();ctx.moveTo(0,g);ctx.lineTo(W,g);ctx.stroke();
      }
    }

    // LEFT: control pts as splats
    const ctrlP=ctrlPts.map(p=>({...project(p,rY,rX,sc,cx,cy)}));
    ctrlP.sort((a,b)=>a.z-b.z);
    for (const p of ctrlP) {
      const r=splatSz*2.8*p.scale;
      const grd=xL.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      grd.addColorStop(0,`rgba(255,110,70,${opacity*0.85})`);
      grd.addColorStop(0.35,`rgba(255,80,45,${opacity*0.4})`);
      grd.addColorStop(1,`rgba(255,50,25,0)`);
      xL.fillStyle=grd; xL.beginPath(); xL.arc(p.x,p.y,r,0,Math.PI*2); xL.fill();
    }
    for (const p of ctrlP) {
      xL.fillStyle="rgba(255,230,210,0.9)";
      xL.beginPath(); xL.arc(p.x,p.y,1.5,0,Math.PI*2); xL.fill();
    }

    // RIGHT: surface splats
    const splatP=splats.map(s=>{
      const proj=project(s.pos,rY,rX,sc,cx,cy);
      const cY=Math.cos(rY),sY=Math.sin(rY),cX=Math.cos(rX),sX=Math.sin(rX);
      const [nx,ny,nz]=s.normal;
      const nx1=nx*cY-nz*sY, nz1=nx*sY+nz*cY, ny1=ny*cX-nz1*sX;
      const diff=Math.max(0,LIGHT[0]*nx1+LIGHT[1]*ny1+LIGHT[2]*nz1);
      return {...proj, light:Math.min(1,0.22+diff*0.78), part:s.part};
    });
    splatP.sort((a,b)=>a.z-b.z);
    for (const p of splatP) {
      const bc=COLORS[p.part]||[180,160,130];
      const r=Math.round(bc[0]*p.light),g=Math.round(bc[1]*p.light),b=Math.round(bc[2]*p.light);
      const radius=splatSz*p.scale;
      const grd=xR.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
      grd.addColorStop(0,`rgba(${r},${g},${b},${opacity})`);
      grd.addColorStop(0.45,`rgba(${r},${g},${b},${opacity*0.35})`);
      grd.addColorStop(1,`rgba(${r},${g},${b},0)`);
      xR.fillStyle=grd; xR.beginPath(); xR.arc(p.x,p.y,radius,0,Math.PI*2); xR.fill();
    }

    // Gap highlighting
    if (showGaps) {
      for (const [ctx, proj, padR] of [[xL, ctrlP, 40],[xR, splatP, 15]]) {
        const img=ctx.getImageData(0,0,W,H), d=img.data;
        let bx0=W,bx1=0,by0=H,by1=0;
        for (const p of proj) {
          bx0=Math.min(bx0,p.x-padR); bx1=Math.max(bx1,p.x+padR);
          by0=Math.min(by0,p.y-padR); by1=Math.max(by1,p.y+padR);
        }
        for (let py=Math.max(0,Math.floor(by0));py<Math.min(H,Math.ceil(by1));py++)
          for (let px=Math.max(0,Math.floor(bx0));px<Math.min(W,Math.ceil(bx1));px++) {
            const idx=(py*W+px)*4;
            if (d[idx]+d[idx+1]+d[idx+2]<25) {
              d[idx]=Math.min(255,d[idx]+45); d[idx+3]=255;
            }
          }
        ctx.putImageData(img,0,0);
      }
    }

    setCovL(computeCoverage(ctrlP, p=>splatSz*2.8*p.scale, W, H));
    setCovR(computeCoverage(splatP, p=>splatSz*p.scale, W, H));

    xL.fillStyle="rgba(255,255,255,0.4)"; xL.font="10px monospace";
    xL.fillText(`${ctrlPts.length} ctrl pts`,10,H-10);
    xR.fillStyle="rgba(255,255,255,0.4)"; xR.font="10px monospace";
    xR.fillText(`${splats.length} splats (${density}×${density}/patch)`,10,H-10);
  },[ctrlPts,splats,rot,splatSz,opacity,showGaps]);

  useEffect(()=>{draw();},[draw]);

  useEffect(()=>{
    if(!autoRot) return;
    let f; const tick=()=>{setRot(r=>({...r,y:r.y+0.007}));f=requestAnimationFrame(tick);};
    f=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(f);
  },[autoRot]);

  const onDown=e=>{
    setAutoRot(false);setDrag(true);
    const pt=e.touches?e.touches[0]:e;
    lastM.current={x:pt.clientX,y:pt.clientY};
  };
  const onMove=useCallback(e=>{
    if(!drag)return;
    const pt=e.touches?e.touches[0]:e;
    const dx=pt.clientX-lastM.current.x, dy=pt.clientY-lastM.current.y;
    lastM.current={x:pt.clientX,y:pt.clientY};
    setRot(r=>({y:r.y+dx*0.01,x:Math.max(-1.2,Math.min(1.2,r.x+dy*0.01))}));
  },[drag]);
  const onUp=useCallback(()=>setDrag(false),[]);

  useEffect(()=>{
    const opts={passive:false};
    window.addEventListener("mousemove",onMove);window.addEventListener("mouseup",onUp);
    window.addEventListener("touchmove",onMove,opts);window.addEventListener("touchend",onUp);
    return()=>{
      window.removeEventListener("mousemove",onMove);window.removeEventListener("mouseup",onUp);
      window.removeEventListener("touchmove",onMove);window.removeEventListener("touchend",onUp);
    };
  },[onMove,onUp]);

  const covGood=covR>0.85;
  const covStatus=covR>0.92?"FULL COVERAGE":covR>0.75?"PARTIAL — gaps visible":covR>0.5?"SPARSE — holes everywhere":"INSUFFICIENT";

  const Bar=({value,label,color})=>(
    <div style={{marginBottom:6}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,marginBottom:3}}>
        <span style={{color:"#777"}}>{label}</span>
        <span style={{color,fontWeight:600}}>{(value*100).toFixed(1)}%</span>
      </div>
      <div style={{height:4,background:"rgba(255,255,255,0.05)",borderRadius:2,overflow:"hidden"}}>
        <div style={{width:`${value*100}%`,height:"100%",background:color,borderRadius:2,transition:"width 0.3s"}}/>
      </div>
    </div>
  );

  const Btn=({label,onClick,active})=>(
    <button onClick={onClick} style={{
      background:active?"rgba(180,160,130,0.12)":"rgba(255,255,255,0.03)",
      border:`1px solid ${active?"rgba(180,160,130,0.3)":"rgba(255,255,255,0.08)"}`,
      color:active?"#c4b498":"#777", padding:"5px 14px", fontSize:10,
      letterSpacing:1.2, cursor:"pointer", fontFamily:"inherit",
    }}>{label}</button>
  );

  const sLabel={fontSize:10,color:"#666",letterSpacing:1.2,textTransform:"uppercase",display:"block",marginBottom:5};

  return (
    <div style={{
      background:"#08080d",minHeight:"100vh",color:"#e0d8cc",
      fontFamily:"'SF Mono','Fira Code','Consolas',monospace",padding:"20px 16px",
    }}>
      <div style={{maxWidth:820,margin:"0 auto"}}>
        <div style={{marginBottom:20}}>
          <div style={{fontSize:9,letterSpacing:3.5,color:"#555",textTransform:"uppercase",marginBottom:4}}>
            Surface Coverage Analysis
          </div>
          <h1 style={{fontSize:20,fontWeight:400,margin:0,letterSpacing:-0.3}}>
            Teapot: Splat Density vs Coverage
          </h1>
          <p style={{fontSize:11,color:"#666",margin:"6px 0 0",lineHeight:1.6,maxWidth:560}}>
            Rule of thumb: splats must overlap to cover the entire surface — no background showing through.
            Crank density up to see coverage fill in. Toggle "SHOW GAPS" to see uncovered areas in red.
          </p>
        </div>

        <div style={{display:"flex",gap:2,marginBottom:16,flexWrap:"wrap",justifyContent:"center"}}>
          {[{ref:cLRef,label:"CONTROL MESH",color:"rgba(255,110,70,0.6)"},
            {ref:cRRef,label:"SURFACE SAMPLED",color:"rgba(180,160,130,0.6)"}
          ].map(({ref,label,color},i)=>(
            <div key={i} style={{position:"relative"}}>
              <div style={{position:"absolute",top:8,left:10,fontSize:9,color,letterSpacing:2,textTransform:"uppercase",zIndex:2}}>{label}</div>
              <canvas ref={ref} width={W} height={H}
                style={{cursor:drag?"grabbing":"grab",display:"block",width:W,height:H}}
                onMouseDown={onDown} onTouchStart={onDown}/>
            </div>
          ))}
        </div>

        <div style={{
          display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,
          marginBottom:16,padding:"12px 14px",
          background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)",
        }}>
          <Bar value={covL} label={`${ctrlPts.length} control points`} color="rgba(255,110,70,0.8)"/>
          <Bar value={covR} label={`${splats.length} surface splats`} color={covGood?"rgba(100,200,120,0.8)":"rgba(200,160,80,0.8)"}/>
        </div>

        <div style={{
          padding:"8px 12px",marginBottom:16,
          background:covGood?"rgba(100,200,120,0.06)":"rgba(200,160,80,0.06)",
          border:`1px solid ${covGood?"rgba(100,200,120,0.15)":"rgba(200,160,80,0.15)"}`,
          fontSize:11,color:covGood?"rgba(100,200,120,0.9)":"rgba(200,160,80,0.9)",letterSpacing:1,
        }}>
          {covGood?"✓":"⚠"} {covStatus}
          <span style={{color:"#666",marginLeft:12}}>
            {covR>0.92?"Splats overlap — reads as solid surface"
             :covR>0.75?"Increase density or radius to close gaps"
             :"Need significantly more points"}
          </span>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:14}}>
          <div>
            <label style={sLabel}>Density: <strong>{density}</strong> → {splats.length} splats</label>
            <input type="range" min={2} max={32} value={density}
              onChange={e=>setDensity(Number(e.target.value))} style={{width:"100%",accentColor:"#9a8a6e"}}/>
          </div>
          <div>
            <label style={sLabel}>Splat Radius: <strong>{splatSz}px</strong></label>
            <input type="range" min={2} max={25} value={splatSz}
              onChange={e=>setSplatSz(Number(e.target.value))} style={{width:"100%",accentColor:"#9a8a6e"}}/>
          </div>
          <div>
            <label style={sLabel}>Opacity: <strong>{opacity.toFixed(2)}</strong></label>
            <input type="range" min={10} max={100} value={Math.round(opacity*100)}
              onChange={e=>setOpacity(Number(e.target.value)/100)} style={{width:"100%",accentColor:"#9a8a6e"}}/>
          </div>
        </div>

        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20}}>
          <Btn label={autoRot?"■ PAUSE":"▶ ROTATE"} onClick={()=>setAutoRot(!autoRot)} active={autoRot}/>
          <Btn label={showGaps?"GAPS: ON":"GAPS: OFF"} onClick={()=>setShowGaps(!showGaps)} active={showGaps}/>
        </div>

        <div style={{borderTop:"1px solid rgba(255,255,255,0.06)",paddingTop:16,fontSize:11,color:"#777",lineHeight:1.9}}>
          <div style={{marginBottom:6,color:"#999",fontSize:10,letterSpacing:1.5,textTransform:"uppercase"}}>
            The Coverage Rule
          </div>
          <div style={{maxWidth:560}}>
            Spacing between splat centers must be ≤ ~1.5× the effective Gaussian radius (where opacity drops to ~5%).
            At density <strong style={{color:"#ccc"}}>{density}</strong>, each of {TEAPOT_PATCHES.length} patches gets {density}×{density} = {density*density} samples → <strong style={{color:"#ccc"}}>{splats.length}</strong> total 
            vs <strong style={{color:"#ccc"}}>{ctrlPts.length}</strong> control vertices ({(splats.length/ctrlPts.length).toFixed(0)}× more).
            {covR<0.85?" Still gaps — keep pushing density.":""} Try density 20+ with radius 8–12 for solid coverage.
          </div>
        </div>
      </div>
    </div>
  );
}
