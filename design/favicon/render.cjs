const sharp=require("sharp"),fs=require("fs"),d=__dirname
;(async()=>{
 const layers=[],t=(x,y,s,sz=20,c="#737373")=>`<text x="${x}" y="${y}" font-family="PingFang TC" font-size="${sz}" fill="${c}">${s}</text>`
 let txt=t(230,50,"主畫面 180px")+t(500,50,"分頁 32px")+t(660,50,"分頁 16px")+t(840,50,"16px 放大看")
 let y=80
 for(const [n,l] of [["dumbbell","A 啞鈴"],["figure","B 人形"]]){
  const s=fs.readFileSync(`${d}/${n}.svg`)
  const r=z=>sharp(s,{density:72*4}).resize(z,z).png().toBuffer()
  const p16=await r(16)
  layers.push({input:await r(180),left:230,top:y},{input:await r(32),left:520,top:y+74},{input:p16,left:690,top:y+82},{input:await sharp(p16).resize(160,160,{kernel:"nearest"}).png().toBuffer(),left:840,top:y+10})
  txt+=t(50,y+100,l,28,"#000"); y+=230
 }
 await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="550"><rect width="1060" height="550" fill="#fff"/>${txt}</svg>`)).composite(layers).png().toFile(`${d}/compare.png`)
})()
