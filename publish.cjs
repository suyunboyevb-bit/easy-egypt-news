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

const origin='https://easy-egypt-news.onrender.com'
const briefs={
  "lido": [
    3006315862,
    "С 10 января 2027 года работы будут идти с 10:00 до 17:00 около девяти месяцев. Лобби, рестораны и бары обновят поэтапно. Гостям предложат альтернативные площадки."
  ],
  "amphoras": [
    1282365272,
    "Стейк-хаус уже работает на месте Bistro. К январю 2027 года отель планирует открыть A Club с отдельным пляжем, рестораном и баром. Условия доступа уточняйте при бронировании."
  ],
  "anyma": [
    2188997588,
    "19 и 26 марта 2027 года в Гизе пройдут два шоу ÆDEN MILLENNIUM. Жан-Мишель Жарр выступит с Anyma оба вечера. Билеты продаются отдельно от тура Easybooking."
  ],
  "zamna": [
    3576102987,
    "21 мая 2027 года в 19:00 в Гизе начнётся фестиваль электронной музыки в честь десятилетия Zamna. Вход с 18 лет. Билеты от 200 $ продаются отдельно от тура."
  ],
  "changes": [
    3823252162,
    "С 7 января 2027 года в Cleopatra Luxury примерно на месяц перенесут питание в конференц-зал. Шаттл Xperience Sea Breeze теперь ходит только в Наама-Бей и на SOHO Square."
  ],
  "shakira": [
    934097309,
    "2 апреля 2027 года · 550 $ за человека · 10+. Днём — Большой Египетский музей, пирамиды и Сфинкс, в 18:30 — концерт Шакиры. Включены трансфер, гид, обед и ужин. Билеты ограничены."
  ],
  "new-year": [
    832305351,
    "Новогодние программы отелей Шарм-эль-Шейха собраны в одной папке на Google Диске. Выберите отель и проверьте перед бронированием, входит ли праздничный ужин в стоимость тура."
  ],
  "hollyflam": [
    2351419488,
    "6 января 2027 года вход на выступление включён для гостей SUNRISE Remal Beach, WHITE HILLS Resort и MERAKI Resort, которые уже оплатили рождественский гала-ужин."
  ],
  "lara-fabian": [
    818515286,
    "14 февраля 2027 года · Шарм-эль-Шейх. Для посещения концерта нужно забронировать от 5 ночей в Rixos Radamis, Rixos Premium Seagate или Rixos Sharm El Sheikh, включая 14 февраля. Трансфер организуют отели."
  ],
  "baron": [
    4288133653,
    "С 25 декабря 2026 года в Baron Resort Sharm El Sheikh открываются продажи 78 номеров и сьютов с питанием Premium All Inclusive. Возраст гостей — от 16 лет. Даты заезда уточняйте отдельно."
  ],
  "radamis": [
    1630415468,
    "В обеих категориях Beach Side по две спальни. В Family Room одна общая ванная, в Deluxe Family Room у каждой спальни своя. В статье — фотографии, планировка и варианты размещения."
  ],
  "family": [
    2315266047,
    "В SUNRISE Remal Resort открылся детский клуб, в Charmillion Club Aqua Park зимой подогревают аквапарк, а в Pickalbatros Royal Moderna с 19:00 до 22:00 работает VR-комната."
  ],
  "neverland": [
    2543885825,
    "Гости Pickalbatros Aqua Park и Aqua Blu могут пользоваться аквапарками, бассейнами, ресторанами и барами обоих отелей без доплаты. Условия посещения Neverland Night Show уточняйте отдельно."
  ],
  "cleopatra": [
    1285327239,
    "С лета 2027 года обе части Cleopatra Luxury в Шарм-эль-Шейхе будут работать как единый семейный курорт. При подборе тура проверьте условия размещения детей в выбранной категории номера."
  ]
}

const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function describe(id,card){
  // Regenerate from the story if an editor updates its facts.
  let hash=0
  for(const c of card.replace(/<[^>]*>|\s/g,''))hash=(hash*31+c.charCodeAt(0))>>>0
  if(briefs[id]?.[0]===hash)return briefs[id][1]
  const s=card.replace(/<figure>[\s\S]*?<\/figure>|<h2>.*?<\/h2>|<a [^>]*>.*?<\/a>/g,'').replace(/<\/(p|li|div)>/g,' ').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
  return s.length>225?s.slice(0,224).replace(/\s+\S*$/,'')+'…':s
}
async function publish(){
  const link="location.href.split('#')[0]+'#'+a.id"
  if(!html.includes(link))throw Error('Check news copy button')
  html=html.replace(link,"new URL('/news/'+encodeURIComponent(a.id)+'/',location.origin).href")
    .replace('</head>', '<style>.telegram,.allnews{display:flex;align-items:center;gap:8px;width:fit-content;font-size:15px;text-decoration:none;border-radius:24px;padding:9px 16px}.telegram{background:#e6f5ff;color:#0068a4;margin-top:18px}.telegram:hover{background:#cef0ff}.allnews{margin:0 0 14px;padding-left:2px}</style></head>')
  let sharp,logo
  try {
    try{sharp=require('sharp')}catch{
      await run('npm',['install','--no-save','--no-package-lock','--no-audit','--no-fund','sharp@0.33.5'],{timeout:45000})
      sharp=require('sharp')
    }
    logo=await sharp('logo.svg',{density:160}).resize(192,56,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
  }catch(e){console.warn('Original photo fallback',e.message.slice(0,100))}
  let count=0,photos=0
  for(const [card,id] of [...html.matchAll(/<article [^>]*id="([\w-]+)"[\s\S]*?<\/article>/g)]){
    const url=origin+'/news/'+id+'/'
    const title=card.match(/<h2>(.*?)<\/h2>/)[1].replace(/<[^>]+>/g,'').replaceAll('&amp;','&')
    const summary=describe(id,card)
    const src=card.match(/<figure>\s*<img [^>]*src="([^"]+)"/)?.[1]||'soho.jpg'
    let photo=new URL(src,origin).href,dimensions=''
    if(sharp&&!photo.startsWith('data:')&&photo.startsWith(origin+'/')){
      try{
        const file='share-'+id+'.jpg'
        const layers=[]
        if(logo){
          layers.push({input:Buffer.from('<svg width="240" height="84" xmlns="http://www.w3.org/2000/svg"><rect width="240" height="84" rx="20" fill="white" fill-opacity=".95"/></svg>'),left:32,top:514},
            {input:logo.data,left:32+Math.round((240-logo.info.width)/2),top:514+Math.round((84-logo.info.height)/2)})
        }
        await sharp(path.join(output,src)).rotate().resize(1200,630,{fit:'cover',position:sharp.strategy.attention}).composite(layers).jpeg({quality:86}).toFile(path.join(output,file))
        photo=origin+'/'+file
        dimensions='<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
        photos++
      }catch(e){console.warn('Using original for',id,e.message)}
    }
    const tags={'og:type':'article','og:site_name':'EASY EGYPT NEWS · Easybooking','og:url':url,'og:title':title,'og:description':summary,'og:image':photo,'og:image:alt':title,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':summary,'twitter:image':photo,description:summary}
    const head='<base href="/"><title>'+escape(title)+' | EASY EGYPT NEWS</title><link rel="canonical" href="'+url+'">'+Object.entries(tags).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+escape(v)+'">').join('\n')+dimensions
    const tg='https://t.me/share/url?url='+encodeURIComponent(url)+'&amp;text='+encodeURIComponent(title+'\n\n'+summary)
    const share='<a class="telegram" target="_blank" rel="noopener noreferrer" href="'+tg+'"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M2 10 21 2q2-1 1.5 2L19 21q-.3 1.5-2 .5l-7-5.3 8-9-10 7-6-2Q0 11 2 10"/></svg>Поделиться в Telegram</a>'
    const story=card.replace('</article>',share+'</article>')
    html=html.replace(card,()=>story)
    const page=html.replace(/<title>.*?<\/title>|<meta (?:property="og:[^"]+"|name="description")[^>]*>/g,'')
      .replace('<meta charset="utf-8">',()=>'<meta charset="utf-8">'+head)
      .replace(/<main>[\s\S]*?<footer>/,()=>'<main><a class="allnews" href="/#'+id+'">← Все новости Египта</a>'+story.replace('loading="lazy"','fetchpriority="high"')+'<footer>')
    if((page.match(/<article /g)||[]).length!==1||!page.includes('og:image"'))throw Error('Invalid article '+id)
    const dir=path.join(output,'news',id)
    fs.mkdirSync(dir,{recursive:true})
    fs.writeFileSync(path.join(dir,'index.html'),page)
    count++
  }
  if(!count||count!==(html.match(/<article /g)||[]).length)throw Error('Check article IDs')
  fs.writeFileSync(path.join(output,'index.html'),html)
  console.log('Published',count,'news pages with',photos,'branded previews')
}
Promise.all(jobs.map(cache)).then(publish)
