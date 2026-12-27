import { build } from 'vite'
import { readFile,writeFile,mkdir } from 'node:fs/promises'
const result=await build({base:'./',build:{write:false,cssCodeSplit:false,rolldownOptions:{output:{codeSplitting:false}}}})
const {output}=Array.isArray(result)?result[0]:result
const chunks=output.filter(x=>x.type==='chunk')
const css=output.find(x=>x.fileName.endsWith('.css'))
if(chunks.length!==1 || !css) throw Error('Expected a self-contained bundle')
const js=chunks[0].code.replaceAll(/<\/script/gi,'<\\/script')
const doc=(await readFile('index.html','utf8'))
  .replace('</head>',()=>'<style>'+css.source+'</style></head>')
  .replace('<script type="module" src="/src/main.jsx"></script>',()=>'<script type="module">'+js+'</script>')
if(doc.includes('src="/src/main.jsx"')||!doc.includes(js))throw Error('Missing embedded code')
await mkdir('release',{recursive:true})
await writeFile('release/Winnow.html',doc)
console.log('Built release/Winnow.html')
