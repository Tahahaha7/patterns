// Tashfinia Madrasa, upper-left panel. The drawing lives on a normalized 88-unit
// square. A small anisotropic scale matches the horizontal and vertical periods
// measured in the digitized watercolor. Coordinates refer to the uploaded plate.
const cx=170.8153,cy=126.3456,dx=88.3037,dy=87.8241;
const brown='#493128', dark='#302722', caramel='#5f4030',
      yellow='#d4a348', blue='#61929a', green='#849064', teal='#286b6a';
const rad=Math.PI/180;
const rot=([x,y],a)=>[x*Math.cos(a*rad)-y*Math.sin(a*rad),x*Math.sin(a*rad)+y*Math.cos(a*rad)];
const polar=(r,a)=>rot([r,0],a);
const mirror=([x,y])=>[x,-y];
const sym=points=>[...points,...points.slice(1).reverse().map(mirror)];
const paired=points=>[...points,...points.slice(1,-1).reverse().map(mirror)];
const star=(n,r,s)=>Array.from({length:2*n},(_,i)=>polar(i%2?s:r,i*180/n));
const point=p=>p.map(x=>+x.toFixed(3)).join(' ');
const path=ps=>'M'+ps.map(point).join('L')+'Z';
let art='', guides='';
const tile=(color,pts)=>{ art+='<path fill="'+color+'" d="'+path(pts)+'"/>'; };

// The petal side from the inner point to the shoulder runs at 18 degrees.
// The first crossings lie on the 9-degree bisector between adjacent petals.
const n=20, step=360/n, half=step/2, w=3.22;
const crossing=j=>w/Math.sin(j*half*rad);
const shoulder=crossing(1)*Math.cos(half*rad), apex=crossing(2), valley=crossing(3);
const petal=sym([[apex,0],[shoulder,w],[29.7,w],[31.24,1.68]]);
const end=paired([[39.25,0],[36.35,w],[32.78,w],[31.24,1.68],[31.24,0]]);
const bisector=([x,y])=>rot([x,-y],step);
const oneSide=[[shoulder,w],[29.7,w],[31.24,1.68],[32.78,w],[35.9,w]];
const spur=[...oneSide,polar(33.7,half),...oneSide.slice(1).reverse().map(bisector)];
const outside=[polar(33.7,half),[35.9,w],[40.4,w],bisector([40.4,w]),bisector([35.9,w])];
const dart=[polar(valley,half),[apex,0],[shoulder,w],polar(apex,step)];
const chevron=paired([[39.25,0],[36.35,w],[40.4,w],[42.8,0]]);

tile(dark,star(n,apex,valley));
for(let i=0;i<n;i++){
 const at=ps=>ps.map(p=>rot(p,i*step));
 tile(brown,at(petal));
 tile(caramel,at(dart));
 tile(i%5===0?dark:brown,at(end));
 tile(dark,at(spur));
 tile(brown,at(outside));
 if(i%5) tile(blue,at(chevron));
}

// The 20-fold local construction changes to a fourfold one at the junctions.
// Four partial copies of the shared corner ornament close the unit square.
art+='<g stroke-linejoin="round">';
for(let quadrant=0;quadrant<4;quadrant++){
 const turn=90*quadrant;
 const corner=ps=>ps.map(([x,y])=>rot([44-x,44-y],turn));
 const place=(color,ps)=>tile(color,corner(ps));
 const both=(color,ps)=>{place(color,ps);place(color,ps.map(([x,y])=>[y,x]));};
 place(teal,star(8,4.76,3.65));
 both(green,paired([[11.1,0],[7.73,3.37],[3.366,3.366],[3.37,1.4],[4.76,0]]));
 both(dark,paired([[16.9,0],[15.35,2.4],[16.55,5.32],[13.35,3.3],[10.3,4.85],[10.9,2.83],[9.1,2],[11.1,0]]));
 both(brown,paired([[23.7,0],[21.83,3.24],[18.77,3.24],[16.9,0]]));
 both(caramel,paired([[32.15,0],[28.9,3.25],[25.54,3.25],[23.7,0]]));
 both(yellow,paired([[39.25,0],[36.35,3.22],[34.579,4.582],[30.77,3.29],[28.9,3.25],[32.15,0]]));
 // At the center of an edge the octagram belongs to both neighboring copies.
 both(dark,star(8,4.75,3.2).map(([x,y])=>[x+44,y]));
 both(dark,[[40.64,3.36],[42.78,2.96],[44,4.75],[40.78,7.65],[40.78,3.6]]);
 both(dark,[[36.35,3.22],[39.25,0],[41.04,1.22],[40.64,3.36],[40.78,3.6],[34.579,4.582]]);
 place(green,[[3.366,3.366],[7.73,3.37],[3.37,7.73]]);
 place(brown,[[7.73,3.37],[9.1,2],[10.9,2.83],[10.3,4.85],[13.35,3.3],[12.05,9.85],[8.2,8.2],[9.85,12.05],[3.3,13.35],[4.85,10.3],[2.83,10.9],[2,9.1],[3.37,7.73]]);
 both(brown,[[13.35,3.3],[16.55,5.32],[15.35,2.4],[16.9,0],[18.77,3.24],[20.05,7.4],[16.45,10.32],[13.1,8.85],[12.05,9.85]]);
 both(yellow,[[18.77,3.24],[21.83,3.24],[23.7,0],[25.54,3.25],[28.9,3.25],[30.77,3.29],[28.42,6.58],[22.88,9.41],[18.84,9.37],[16.45,10.32],[20.05,7.4]]);
 place(yellow,[[8.2,8.2],[12.05,9.85],[13.1,8.85],[16.45,10.32],[18.84,9.37],[17.62,13.23],[13.23,17.62],[9.37,18.84],[10.32,16.45],[8.85,13.1],[9.85,12.05]]);
}

art+='</g>';
const scale='scale('+(dx/88)+' '+(dy/88)+')';
for(const radius of [apex,shoulder/Math.cos(half*rad),31.24,39.25])
 guides+='<circle r="'+radius+'"/>';
let rays='';
for(let i=0;i<n;i++) rays+='M0 0L'+point(polar(43.4,i*step));
guides+='<path d="'+rays+'"/><path d="M-44 -44H44V44H-44ZM-44 -44L44 44M44 -44L-44 44"/>';
art='<g transform="'+scale+'">'+art+'</g>';
guides='<g transform="'+scale+'">'+guides+'</g>';
export default {cx,cy,dx,dy,art,guides};
