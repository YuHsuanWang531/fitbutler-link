const sharp=require("sharp"),fs=require("fs"),d=__dirname
const items=[["dot","G 實心圓"],["square","H 圓角方框"],["leaves","I 雙葉"],["overlap","J 交疊圓"],["pills","K 斜線"],["quarters","L 四分圓"],["pin","M 地點"],["arch","N 拱門"]]
;(async()=>{
 const layers=[];let txt=""
 for(let i=0;i<items.length;i++){
  const [n,l]=items[i],x=40+(i%4)*270,y=70+Math.floor(i/4)*320,s=fs.readFileSync(`${d}/${n}.svg`)
  const r=z=>sharp(s,{density:288}).resize(z,z).png().toBuffer()
  layers.push({input:await r(180),left:x,top:y},{input:await r(32),left:x,top:y+200},{input:await r(16),left:x+56,top:y+208})
  txt+=`<text x="${x}" y="${y-16}" font-family="PingFang TC" font-size="24">${l}</text>`
 }
 await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="660"><rect width="1100" height="660" fill="#fff"/>${txt}</svg>`)).composite(layers).png().toFile(`${d}/compare-3.png`)
})()