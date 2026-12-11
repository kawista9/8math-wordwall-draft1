import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './db.mjs';
import { addPreviewCookie,previewAPI,previewAsset,previewRecords } from '../preview-access.mjs';

test('preview enrolls one email and browser, gates assets, expires and records owner data',async()=>{
 const env={DB:database(),SITE_URL:'https://wall.example'};
 const prepare=env.DB.prepare;
 env.DB.prepare=sql=>{
  const statement=prepare(sql),run=statement.run;
  statement.run=async()=>({meta:{changes:Number((await run()).changes)}});
  return statement;
 };
 env.ASSETS={fetch:async request=>new Response(new URL(request.url).pathname)};
 const origin=env.SITE_URL;
 const cookie=()=>{
  const headers=new Headers();
  addPreviewCookie(new Request(origin),headers);
  return headers.get('Set-Cookie').split(';')[0];
 };
 const first=cookie(),second=cookie(),time=Date.now();
 const post=(action,id,body,now=time,from=origin)=>{
  const path='/api/preview/'+action;
  return previewAPI(path,new Request(origin+path,{method:'POST',headers:{Cookie:id,Origin:from},body}),env,now);
 };
 const form=email=>new URLSearchParams({email});
 assert.equal((await post('start',first,form('bad'))).status,400);
 assert.equal((await post('start',first,form('Teacher@Example.com'),time,'https://other.example')).status,403);
 assert.equal((await post('start',first,form('Teacher@Example.com'))).status,200);
 assert.equal((await post('start',second,form('teacher@example.com'))).status,409);
 assert.equal((await post('start',first,form('other@example.com'))).status,409);
 const path='/preview/app.js';
 const asset=(id,now)=>previewAsset(path,new Request(origin+path,{headers:{Cookie:id}}),env,now);
 assert.equal((await asset(second,time)).status,403);
 const allowed=await asset(first,time);
 assert.equal(await allowed.text(),'/app.js');
 assert.match(allowed.headers.get('Cache-Control'),/no-store/);
 assert.equal((await asset(first,time+3600000)).status,403);
 const videoPath='/preview/lesson-videos/cTe3f2niYMB.mp4';
 const bytes=new Uint8Array([1,2,3,4,5,6]);
 env.LESSON_VIDEOS={
  head:async key=>{assert.equal(key,'word-wall/cTe3f2niYMB.mp4');return {size:bytes.length,etag:'video'};},
  get:async (key,{range})=>{assert.equal(key,'word-wall/cTe3f2niYMB.mp4');return {size:bytes.length,httpEtag:'"video"',body:bytes.slice(range.offset,range.offset+range.length)};}
 };
 const video=(id,now)=>previewAsset(videoPath,new Request(origin+videoPath,{headers:{Cookie:id,Range:'bytes=2-4'}}),env,now);
 assert.equal((await video(second,time)).status,403);
 assert.equal((await video(first,time+3600000)).status,403);
 const clip=await video(first,time);
 assert.equal(clip.status,206);
 assert.equal(clip.headers.get('Content-Range'),'bytes 2-4/6');
 assert.deepEqual(new Uint8Array(await clip.arrayBuffer()),bytes.slice(2,5));

 assert.equal((await post('feedback',first,JSON.stringify({answers:[['q0','The price is outside my budget'],['q0','The price is outside my budget'],['q0','Unsupported option'],['other0','Private words']]}))).status,200);
 assert.equal((await asset(first,time)).status,403);
 assert.equal((await post('help',first,new URLSearchParams({email:'teacher@example.com',message:'Please help.'}))).status,200);
 const records=await previewRecords(env.DB);
 assert.equal(records.previews[0].email,'teacher@example.com');
 assert.equal(records.help[0].message,'Please help.');
 assert.equal(records.survey.started,1);
 assert.equal(records.survey.submitted,1);
 assert.equal(records.survey.questions[0].options[0].count,1);
 assert.equal(records.survey.questions[0].options.at(-1).count,1);
 assert.equal(records.previews[0].feedback,undefined);
 assert.doesNotMatch(JSON.stringify(records),/Private words|Unsupported option/);
});
