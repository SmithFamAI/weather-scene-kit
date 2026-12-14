registerEffect('solstice-lights',['12/24','12/25'],(c,state,t)=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#ffd982':'#fb7356';c.beginPath();c.arc(1250+i*7,458,2.5,0,Math.PI*2);c.fill()}});
