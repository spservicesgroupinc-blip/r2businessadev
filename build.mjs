import {build} from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const dir = 'dist'
const serve = process.argv.includes('--serve')
const script = (process.env.VITE_GOOGLE_SCRIPT_URL || '').trim()
if (script && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(script)) throw Error('Expected an Apps Script web app /exec URL.')
const pack = async () => {
  let [html, css, bundle] = await Promise.all([
    readFile('src/index.html','utf8'),
    build({entryPoints:['src/site.css'], bundle:true,minify:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}}),
    build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,format:'iife',define:{__CONTACT_URL__:JSON.stringify(script)},legalComments:'inline',target:['es2020']})
  ])
  html = await Promise.all(html.split(/ASSET\(([\w.-]+)\)/).map(async (part,i)=>{
    if (i%2===0) return part
    const type = {svg:'svg+xml',png:'png',webp:'webp'}[part.split('.').pop()]
    if (!type) throw Error('Unknown image '+part)
    return 'data:image/'+type+';base64,'+(await readFile('assets/clients/'+part)).toString('base64')
  })).then(parts=>parts.join(''))
  const notices = await Promise.all(['three','@fontsource-variable/dm-sans','@fontsource/ibm-plex-mono'].map(async name=>{
    const text = await readFile('node_modules/'+name+'/LICENSE','utf8')
    return name+'\n'+text
  }))
  html = html.replace('</head>',()=> '<!--\n'+notices.join('\n\n').replaceAll('--','- -')+'\n-->\n</head>')
  return html.replace('/*STYLE*/',()=>css.outputFiles[0].text).replace('/*CODE*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
}
if (serve) {
  const port=Number(process.env.PORT||4178)
  createServer(async (req,res)=>{
    const path=req.url.split('?')[0]
    if(req.method!=='GET'&&req.method!=='HEAD')return res.writeHead(405).end()
    if(path!=='/'&&path!=='/index.html')return res.writeHead(404).end()
    try { const data=await pack(); res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(data) }
    catch(err){ console.error(err); res.writeHead(500).end(String(err)) }
  }).listen(port,'127.0.0.1',()=>console.log('R² Development Group available at http://127.0.0.1:'+port))
} else {
  await mkdir(dir,{recursive:true})
  const site=await pack()
  await Promise.all([writeFile(dir+'/index.html',site),writeFile('index.html',site)])
  console.log('Built standalone R² site in dist/ and index.html. Inquiry endpoint '+(script?'configured':'not configured')+'.')
}
