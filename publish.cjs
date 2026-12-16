const fs=require('node:fs')
const path=require('node:path')
const {execFile}=require('node:child_process')
const run=require('node:util').promisify(execFile)
const output='public'
fs.mkdirSync(output,{recursive:true})
for(const name of ["cloud.png","logo.svg","shakira.jpg","soho.jpg","holly.webp","lara.jpg"]) fs.copyFileSync(name,path.join(output,name))
let html=fs.readFileSync('index.html','utf8')
const jobs=[...html.matchAll(/<article [^>]*id="([^"]+)"[\s\S]*?<figure><img [^>]*?src="([^"]+)"/g)].filter(m=>m[2].startsWith('https://'))
async function cache([_,slug,url]){
  const file=path.join(output,slug)
  try {
    await run('curl',['-fsSL','--proto','=https','--max-time','18','--max-filesize','7000000','-o',file,url])
    const bytes=fs.readFileSync(file)
    const type=bytes[0]===255&&bytes[1]===216?'jpg':bytes.toString('ascii',1,4)==='PNG'?'png':bytes.toString('ascii',8,12)==='WEBP'?'webp':''
    if(!type||bytes.length<3000)throw Error('Invalid image')
    fs.renameSync(file,file+'.'+type)
    html=html.replace('src="'+url+'"','src="'+slug+'.'+type+'"')
    console.log('Saved',slug)
  } catch {
    fs.rmSync(file,{force:true})
    console.log('Using remote photo for',slug)
  }
}
Promise.all(jobs.map(cache)).then(()=>fs.writeFileSync(path.join(output,'index.html'),html))

