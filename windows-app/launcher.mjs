// Humanoit for Windows: one launcher for the local editor, Companion and the
// Claude Desktop MCP entry. Third-party AI services stay disabled.
process.env.HUMANOIT_LOCAL_ONLY='1'
process.env.HUMANOIT_EDITOR_ORIGIN=''

import {spawn} from 'node:child_process'
import {existsSync,readdirSync,readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

// Windows refuses to create Python's version links under a folder reached
// through a junction or redirected profile (os error 448). Keep Humanoit's
// data on a plain path in that case.
import {lstatSync} from 'node:fs'
import {homedir} from 'node:os'
function hasReparsePoint(target){
  const parts=target.split(/[\\/]+/)
  for(let i=2;i<=parts.length;i++){
    try{if(lstatSync(parts.slice(0,i).join('\\')).isSymbolicLink())return true}catch{return false}
  }
  return false
}
if(process.platform==='win32'&&!process.env.HUMANOIT_HOME&&true){
  process.env.HUMANOIT_HOME=(process.env.SystemDrive||'C:')+'\\Humanoit'
  console.log('Using '+process.env.HUMANOIT_HOME+' for Humanoit data.')
}

const app=fileURLToPath(new URL('../',import.meta.url))
const port=5848
const origin='http://localhost:'+port
process.chdir(app)

const {serveEditor}=await import('../scripts/start-editor.mjs')
const {stageLocalCompanion}=await import('../scripts/local-companion.mjs')
const {indexLocalLibrary}=await import('../scripts/local-library.mjs')
const {startCompanion}=await import('../companion/main.mjs')

// Register the MCP server with every Claude Desktop install we can find.
function claudeConfigs(){
  const dirs=[]
  if(process.env.APPDATA)dirs.push(join(process.env.APPDATA,'Claude'))
  const packages=process.env.LOCALAPPDATA&&join(process.env.LOCALAPPDATA,'Packages')
  if(packages&&existsSync(packages))
    for(const name of readdirSync(packages))if(/^(AnthropicPBC\.)?Claude_/i.test(name))
      dirs.push(join(packages,name,'LocalCache','Roaming','Claude'))
  return dirs.filter((dir,i)=>i===0||existsSync(dir)).map(dir=>join(dir,'claude_desktop_config.json'))
}
function registerMcp(){
  const entry={command:process.execPath,args:[join(app,'mcp','server.mjs'),origin]}
  for(const file of claudeConfigs()){
    try{
      let config={}
      if(existsSync(file)){
        config=JSON.parse(readFileSync(file,'utf8')||'{}')
        const current=config.mcpServers?.humanoit
        if(current&&JSON.stringify(current)===JSON.stringify(entry))continue
        copyFileSync(file,file+'.bak')
      }else mkdirSync(dirname(file),{recursive:true})
      config.mcpServers={...config.mcpServers,humanoit:entry}
      writeFileSync(file,JSON.stringify(config,null,2))
      console.log('Added Humanoit to Claude Desktop. Restart Claude Desktop once to load it.')
    }catch(error){console.warn('Could not update '+file+': '+error.message)}
  }
}

console.log('Starting Humanoit (local only). Keep this window open; close it to stop.')
registerMcp()
try{await stageLocalCompanion('output/web')}catch{}
try{await indexLocalLibrary()}catch{}
await startCompanion()
await serveEditor(port)
console.log('Humanoit Editor at '+origin+'/editor')
if(!process.argv.includes('--no-browser'))
  spawn('cmd',['/c','start','',origin+'/editor'],{detached:true,stdio:'ignore',windowsHide:true}).unref()
