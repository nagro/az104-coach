const R=(x,y,w,h,c='box')=>`<rect class='${c}' x='${x}' y='${y}' width='${w}' height='${h}' rx='6'/>`;
const T=(x,y,s,c='t')=>`<text class='${c}' x='${x}' y='${y}'>${s}</text>`;
const L=(x1,y1,x2,y2,c='line')=>`<line class='${c}' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}'/>`;
const A=(x1,y1,x2,y2)=>`<line class='arrow' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' marker-end='url(#arr)'/>`;
const svg=(w,h,label,body)=>`<svg viewBox='0 0 ${w} ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
module.exports={R,T,L,A,svg};
