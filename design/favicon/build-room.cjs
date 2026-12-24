// 房間 icon (black): writes src/app/icon.png, apple-icon.png and favicon.ico, plus a preview.
const sharp=require("sharp"),fs=require("fs"),d=__dirname,app=d+"/../../src/app"
// Two walls and a lit floor meeting at the room's far corner (256,248), 10px gaps between faces.
const room=`<path d="M249 76V240L98 327V163Z" fill="#6b6b6b"/><path d="M263 76L414 163V327L263 240Z" fill="#a3a3a3"/><path d="M256 252L407 339L256 426L105 339Z" fill="#fff"/>`
// `small` (browser tab): bigger drawing and lighter walls so 16px stays readable.
const svg=(rx,small)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}"/><g transform="${small?"translate(256 256) scale(1.24) translate(-256 -251)":"translate(0 5)"}">${small?room.replace("#6b6b6b","#808080").replace("#a3a3a3","#bdbdbd"):room}</g></svg>`)
const png=(z,rx=112)=>sharp(svg(rx,z<=48),{density:288}).resize(z,z).png().toBuffer()
;(async()=>{
 fs.writeFileSync(d+"/room-black.svg",svg(112))
 fs.writeFileSync(app+"/icon.png",await png(512))
 // iOS rounds the corners itself, so this one is a full opaque square.
 fs.writeFileSync(app+"/apple-icon.png",await sharp(await png(180,0)).flatten({background:"#000"}).ensureAlpha().png().toBuffer())
 const sizes=[16,32,48],imgs=await Promise.all(sizes.map(z=>png(z)))
 const head=Buffer.alloc(6+16*sizes.length);head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4)
 let off=head.length
 sizes.forEach((z,i)=>{const o=6+16*i;head[o]=z;head[o+1]=z;head.writeUInt16LE(1,o+4);head.writeUInt16LE(32,o+6);head.writeUInt32LE(imgs[i].length,o+8);head.writeUInt32LE(off,o+12);off+=imgs[i].length})
 fs.writeFileSync(app+"/favicon.ico",Buffer.concat([head,...imgs]))
 await sharp({create:{width:760,height:240,channels:3,background:"#fff"}}).composite([
  {input:await png(180),left:30,top:30},{input:imgs[1],left:260,top:104},{input:imgs[0],left:340,top:112},
  {input:await sharp(imgs[0]).resize(160,160,{kernel:"nearest"}).png().toBuffer(),left:560,top:40},
  {input:await sharp(imgs[1]).resize(160,160,{kernel:"nearest"}).png().toBuffer(),left:385,top:40}]).png().toFile(d+"/room-preview.png")
})()
