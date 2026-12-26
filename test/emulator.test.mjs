import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, getBytes, uploadBytes, deleteObject } from 'firebase/storage';
import { runMatrix, summarize, requireLocalDemo } from '../src/matrix.mjs';
test('synthetic Firestore and Storage access matrix', async()=>{
 const projectId='demo-rules-regression';
 requireLocalDemo(projectId, process.env.FIRESTORE_EMULATOR_HOST, process.env.FIREBASE_STORAGE_EMULATOR_HOST);
 const env=await initializeTestEnvironment({projectId, firestore:{rules:await readFile(new URL('../examples/firestore.rules',import.meta.url),'utf8')},storage:{rules:await readFile(new URL('../examples/storage.rules',import.meta.url),'utf8')}});
 try {
  const alice=env.authenticatedContext('example-alice'), bob=env.authenticatedContext('example-bob'), anonymous=env.unauthenticatedContext();
  const note=c=>doc(c.firestore(),'notes/example-alice');
  const file=c=>ref(c.storage(),'files/example-alice/demo.txt');
  const bytes=new TextEncoder().encode('synthetic sample');
  const rows=await runMatrix([
   {id:'owner-note-write',expected:'allow',operation:()=>setDoc(note(alice),{body:'sample'})},
   {id:'owner-note-read',expected:'allow',operation:()=>getDoc(note(alice))},
   {id:'other-note-read',expected:'deny',operation:()=>getDoc(note(bob))},
   {id:'other-note-write',expected:'deny',operation:()=>setDoc(note(bob),{body:'x'})},
   {id:'anonymous-note-read',expected:'deny',operation:()=>getDoc(note(anonymous))},
   {id:'owner-file-create',expected:'allow',operation:()=>uploadBytes(file(alice),bytes,{contentType:'text/plain'})},
   {id:'owner-file-read',expected:'allow',operation:()=>getBytes(file(alice))},
   {id:'other-file-read',expected:'deny',operation:()=>getBytes(file(bob))},
   {id:'owner-file-overwrite',expected:'deny',operation:()=>uploadBytes(file(alice),bytes,{contentType:'text/plain'})},
   {id:'owner-file-delete',expected:'deny',operation:()=>deleteObject(file(alice))},
   {id:'invalid-mime',expected:'deny',operation:()=>uploadBytes(ref(alice.storage(),'files/example-alice/wrong.bin'),bytes,{contentType:'application/octet-stream'})},
   {id:'anonymous-file-read',expected:'deny',operation:()=>getBytes(file(anonymous))}
  ]);
  console.table(rows);assert.deepEqual(summarize(rows),{total:12,pass:12,fail:0,error:0});
 } finally { await env.cleanup(); }
});
