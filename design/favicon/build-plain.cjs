// Plain black rounded square, no drawing: writes src/app/icon.png, apple-icon.png and favicon.ico, plus a preview.
const sharp=require("sharp"),fs=require("fs"),d=__dirname,app=d+"/../../src/app"
// Browser tab: 448 of 512 = exactly 14px at 16, 28px at 32, with a transparent margin. rx 0 (iOS) fills the canvas.
const svg=rx=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${rx?`<rect x="32" y="32" width="448" height="448" rx="98"/>`:`<rect width="512" height="512"/>`}</svg>`)
const png=(z,rx=112)=>sharp(svg(rx),{density:288}).resize(z,z).png().toBuffer()
;(async()=>{
 fs.writeFileSync(d+"/plain-black.svg",svg(112))
 fs.writeFileSync(app+"/icon.png",await png(512))
 // iOS rounds the corners itself, so this one is a full opaque square.
 fs.writeFileSync(app+"/apple-icon.png",await sharp(await png(180,0)).flatten({background:"#000"}).ensureAlpha().png().toBuffer())
 const sizes=[16,32,48],imgs=await Promise.all(sizes.map(z=>png(z)))
 const head=Buffer.alloc(6+16*sizes.length);head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4)
 let off=head.length
 sizes.forEach((z,i)=>{const o=6+16*i;head[o]=z;head[o+1]=z;head.writeUInt16LE(1,o+4);head.writeUInt16LE(32,o+6);head.writeUInt32LE(imgs[i].length,o+8);head.writeUInt32LE(off,o+12);off+=imgs[i].length})
 fs.writeFileSync(app+"/favicon.ico",Buffer.concat([head,...imgs]))
 await sharp({create:{width:760,height:240,channels:3,background:"#e5e5e5"}}).composite([
  {input:app+"/apple-icon.png",left:30,top:30},{input:imgs[1],left:260,top:104},{input:imgs[0],left:340,top:112},
  {input:await sharp(imgs[0]).resize(160,160,{kernel:"nearest"}).png().toBuffer(),left:560,top:40},
  {input:await sharp(imgs[1]).resize(160,160,{kernel:"nearest"}).png().toBuffer(),left:385,top:40}]).png().toFile(d+"/plain-preview.png")
})()
