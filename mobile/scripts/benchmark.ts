import {performance} from 'node:perf_hooks';
import {city,transition,visualFixture} from '../src/game/engine';
import {boardCapacity} from '../src/game/grid';
const now=1700000000000;let state=visualFixture(now);const samples:number[]=[];
const last=boardCapacity(state.cityID)-1;
const tile=city(state).board[0]!;
for(let i=0;i<11000;i++){
  const from=i%2?last:0, to=i%2?0:last;
  const start=performance.now();
  state=transition(state,{type:'move',from,to},now,()=>false).state;
  const time=performance.now()-start;
  if(city(state).board[to]?.id!==tile.id)throw new Error("Benchmark move failed");
  if(i>=1000)samples.push(time);
}
samples.sort((a,b)=>a-b);console.log(JSON.stringify({environment:'desktop Node; pure domain transitions only',samples:samples.length,p50_ms:samples[Math.floor(samples.length*.5)],p95_ms:samples[Math.floor(samples.length*.95)],max_ms:samples.at(-1),device_fps_measured:false},null,2));
