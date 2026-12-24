const sharp=require("sharp"),fs=require("fs"),d=__dirname
const items=[["s-corner","1 牆角"],["s-room","2 房間"],["s-door","3 門與光"],["s-arches","4 層層拱門"],["s-open","5 開門"],["s-window","6 拱窗"],["s-frames","7 縱深"],["s-steps","8 階梯"]]
;(async()=>{
 const layers=[];let txt=""
 for(let i=0;i<items.length;i++){
  const [n,l]=items[i],x=40+(i%4)*270,y=70+Math.floor(i/4)*320,s=fs.readFileSync(`${d}/${n}.svg`)
  const r=z=>sharp(s,{density:288}).resize(z,z).png().toBuffer()
  layers.push({input:await r(180),left:x,top:y},{input:await r(32),left:x,top:y+200},{input:await r(16),left:x+56,top:y+208})
  txt+=`<text x="${x}" y="${y-16}" font-family="PingFang TC" font-size="24">${l}</text>`
 }
 await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="660"><rect width="1100" height="660" fill="#fff"/>${txt}</svg>`)).composite(layers).png().toFile(`${d}/compare-5.png`)
})()