// 層層拱門 on black, next to 房間 for comparison. Doesn't touch src/app.
const sharp=require("sharp"),fs=require("fs"),d=__dirname
const arch=(x,top,c)=>{const r=256-x;return `<path d="M${x} 400V${top+r}A${r} ${r} 0 0 1 ${512-x} ${top+r}V400Z" fill="${c}"/>`}
const big=arch(104,96,"#4a4a4a")+arch(156,156,"#969696")+arch(208,216,"#fff")
// 16/32px: two layers only, on the 32-unit (= 1px at 16) grid.
const small=arch(64,64,"#7a7a7a").replaceAll("400","448")+arch(160,176,"#fff").replaceAll("400","448")
const svg=(b)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112"/>${b}</svg>`)
const png=(s,z)=>sharp(s,{density:288}).resize(z,z).png().toBuffer()
;(async()=>{
 fs.writeFileSync(d+"/arches-black.svg",svg(big));fs.writeFileSync(d+"/arches-black-small.svg",svg(small))
 const zoom=b=>sharp(b).resize(160,160,{kernel:"nearest"}).png().toBuffer()
 const ico=fs.readFileSync(d+"/../../src/app/favicon.ico"),pick=i=>{const o=6+16*i,n=ico.readUInt32LE(o+8),f=ico.readUInt32LE(o+12);return ico.subarray(f,f+n)}
 const rows=[["房間",await png(fs.readFileSync(d+"/room-black.svg"),180),pick(1),pick(0)],["層層拱門",await png(svg(big),180),await png(svg(small),32),await png(svg(small),16)]]
 const L=[];let t="";const T=(x,y,s,z=20)=>`<text x="${x}" y="${y}" font-family="PingFang TC" font-size="${z}">${s}</text>`
 t+=T(200,40,"主畫面 180px")+T(430,40,"32px")+T(520,40,"16px")+T(620,40,"16px 放大看")
 for(let i=0;i<2;i++){const [n,a,b,c]=rows[i],y=60+i*220;t+=T(40,y+98,n,26);L.push({input:a,left:200,top:y},{input:b,left:432,top:y+74},{input:c,left:530,top:y+82},{input:await zoom(c),left:620,top:y+10})}
 await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="830" height="500"><rect width="830" height="500" fill="#fff"/>${t}</svg>`)).composite(L).png().toFile(d+"/compare-6.png")
})()
