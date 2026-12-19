import {installManagedPython} from '../services/managed-python.mjs'
import {fileURLToPath} from 'node:url'
const home=process.argv[2]
const requirements=fileURLToPath(new URL('../services/character-tools/windows-x64.txt',import.meta.url))
try{
  await installManagedPython(home,{progress:p=>console.log(p.message),wheels:async()=>({requirements,message:'Installing packages'}),check:async()=>true})
  console.log('PYTHON OK')
}catch(e){console.log('FAILED',e.message);console.log('CAUSE',e.cause?.stderr||e.cause?.message||e.cause);process.exit(1)}
