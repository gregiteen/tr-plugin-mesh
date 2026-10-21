import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyMeshAccess} from '../src/core/mesh-access-verify.mjs';
test('access proof requires every configured direction to return the recorded login',async()=>{
 const nodes=[{ip:'a',self:true,online:true,access:{ssh_user:'alice'}},{ip:'b',online:true,access:{ssh_user:'bob'}},{ip:'phone',online:true}];
 const calls=[];
 const result=await verifyMeshAccess({allPairs:true,listNodes:()=>nodes,exec:async(node,command)=>{calls.push({node,command});return {success:true,stdout:command==='id -un'?'bob':'alice'};}});
 assert.equal(result.ok,true);assert.equal(result.results.length,2);assert.equal(result.unconfigured.length,1);
 assert.ok(calls[1].command.includes('total-recall mesh exec'));
 const failed=await verifyMeshAccess({allPairs:true,listNodes:()=>nodes,exec:async()=>({success:true,stdout:'wrong-user'})});assert.equal(failed.ok,false);
});
