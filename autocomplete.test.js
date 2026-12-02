import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildChoices,createAutocomplete} from './autocomplete.js';
const track = (id='abcdefghijk', title='CYBERTRUCK', author='Bad Bunny', sourceName='youtube') => ({info:{identifier:id,title,author,sourceName,length:191000}});
const searchResult = (...tracks) => ({loadType:'search',data:tracks});
const interaction = (q,opts={}) => ({inGuild:()=>true,commandName:'play', options:{getFocused:(full)=>full?{name:'query',value:q}:q},respond:async function(choices){this.choices=choices;this.responses=(this.responses||0)+1;},...opts});
test('choices show metadata and exact canonical URL; duplicates and non-YouTube omitted',()=>{
 assert.deepEqual(buildChoices(searchResult(track(),track(),track('12345678901','Other','Artist','soundcloud'))),[{name:'🎵 Bad Bunny – CYBERTRUCK – 03:11',value:'https://www.youtube.com/watch?v=abcdefghijk'}]);
});
test('choice limits preserve duration, Unicode and max 25',()=>{
 const choices=buildChoices(searchResult(...Array.from({length:30},(_,i)=>track(String(i).padStart(11,'0'),'🎵'.repeat(100)))));
 assert.equal(choices.length,25);assert.ok(choices.every(c=>c.name.length<=100&&c.value.length<=100&&c.name.endsWith('03:11')&&!/[\uD800-\uDBFF]…/u.test(c.name)));
});
test('live, unknown author and duplicate title prefix',()=>{
 const t=track('abcdefghijk','Bad Bunny - CYBERTRUCK');t.info.isStream=true;
 assert.equal(buildChoices(searchResult(t))[0].name,'🎵 Bad Bunny - CYBERTRUCK – LIVE');
 assert.equal(buildChoices(searchResult(track('abcdefghijk','Song','musicp312f3ct')))[0].name,'🎵 Song – 03:11');
});
test('cache and in-flight deduplication',async()=>{
 let calls=0;const handle=createAutocomplete({search:async()=>{calls++;return searchResult(track());}});
 const a=interaction('cyber'),b=interaction('CYBER'),c=interaction('cyber');await Promise.all([handle(a),handle(b)]);await handle(c);
 assert.equal(calls,1);assert.deepEqual(a.choices,c.choices);assert.equal(a.responses,1);assert.equal(b.responses,1);
});
test('skip short queries, URLs and unrelated interactions; no search when not ready',async()=>{
 let calls=0;const handle=createAutocomplete({search:async()=>{calls++;return searchResult(track());}});
 for(const i of [interaction('ab'),interaction('https://youtu.be/abcdefghijk'),interaction('youtube.com/watch?v=abcdefghijk'),interaction('cyber',{commandName:'other'})]){await handle(i);assert.deepEqual(i.choices,[]);}
 await createAutocomplete({ready:()=>false,search:async()=>{calls++;}})(interaction('cyber'));assert.equal(calls,0);
});
test('timeout aborts search and returns an empty response once; error does not cache',async()=>{
 let aborted=false,calls=0;const handle=createAutocomplete({timeoutMs:20,search:async(q,signal)=>{calls++;if(calls>1)return searchResult(track());return new Promise((_,reject)=>signal.addEventListener('abort',()=>{aborted=true;reject(Error('aborted'));}));}});
 const a=interaction('cyber');await handle(a);assert.equal(a.responses,1);assert.deepEqual(a.choices,[]);assert.equal(aborted,true);
 const b=interaction('cyber');await handle(b);assert.equal(b.choices.length,1);
});
