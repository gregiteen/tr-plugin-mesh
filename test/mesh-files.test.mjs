import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {putMeshFile} from '../src/core/mesh-files.mjs';
test('mesh transfer uses stdin and verifies actual destination bytes',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mesh-file-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const source=path.join(dir,'source'),destination=path.join(dir,"literal ' file");fs.writeFileSync(source,'literal $(not-a-command) data\n');
 let seen;
 const result=await putMeshFile({node:'fixture',source,destination,exec:async(node,command,options)=>{seen={node,command,options};const res=spawnSync('/bin/sh',['-c',command],{input:options.input,encoding:'utf8'});return {success:res.status===0,stdout:res.stdout,stderr:res.stderr};}});
 assert.equal(result.ok,true);assert.equal(fs.readFileSync(destination,'utf8'),fs.readFileSync(source,'utf8'));
 assert.ok(!seen.command.includes('not-a-command'));assert.equal(fs.statSync(destination).mode & 0o777,0o600);
 await assert.rejects(putMeshFile({node:'fixture',source,destination,exec:async()=>({success:true,stdout:'{}'})}),/verification mismatch/);
});
