import {readFileSync,writeFileSync} from 'node:fs'
const page=readFileSync('dist/index.html','utf8')
const html=page.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+readFileSync('dist/'+name,'utf8')+'\n</script>')
writeFileSync(process.argv[2]||'The-Doot.html',html)
