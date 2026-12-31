function valleyBells(heights) {
  let total=0
  for(let i=0,j; i<heights.length; i=j) {
    j=i+1
    while(heights[j]===heights[i]) j++
    const h=heights[i], w=j-i
    if(heights[i-1]>h && heights[j]>h)
      total+=Math.max(0,Math.min(w,heights[i-1]-h)+Math.min(w,heights[j]-h)-w)
  }
  return total
}
function sandSeals(marks,budget) {
  let used=0, left=0, best=0
  const counts=new Map()
  function change(x,delta) {
    const a=counts.get(x)||0, b=counts.get(-x)||0
    used+=Math.max(a+delta,b)-Math.max(a,b)
    if(b && !a) used++
    if(b && !(a+delta)) used--
    counts.set(x,a+delta)
  }
  for(let i=0;i<marks.length;i++) {
    change(marks[i],1)
    while(used>budget) change(marks[left++],-1)
    best=Math.max(best,i-left+1)
  }
  return best
}
function starGlow(events,d) {
  // Sweep by start time. For each color, keep a decreasing queue of dp + end.
  const byStart=events.map(([s,e,c,v])=>({s,e,c,v})).sort((a,b)=>a.s-b.s)
  const byEnd=byStart.slice().sort((a,b)=>a.e-b.e)
  const q=Array.from({length:7},()=>[]), head=Array(7).fill(0)
  let enter=0, leave=0, cold=0, best=0
  for(const t of byStart) {
    while(enter<byEnd.length && byEnd[enter].e<t.s) {
      const a=byEnd[enter++], line=q[a.c]
      while(line.length>head[a.c] && line[line.length-1].key<=a.key) line.pop()
      line.push(a)
    }
    while(leave<enter && byEnd[leave].e<t.s-d) {
      const a=byEnd[leave++]
      cold=Math.max(cold,a.dp)
      if(q[a.c][head[a.c]]===a) head[a.c]++
    }
    let prev=cold
    for(let c=1;c<=6;c++) {
      const a=q[c][head[c]]
      if(c!==t.c && a) prev=Math.max(prev,a.key+d-t.s+1)
    }
    t.dp=prev+t.v
    t.key=t.dp+t.e
    best=Math.max(best,t.dp)
  }
  return best
}