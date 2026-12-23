import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("the Store preset overrides local QA flags and keeps the shipped save and purchase routes", () => {
  execFileSync("sh", ["-ec", '. ./scripts/store-release-env.sh; exec "$1" --import tsx -e "$2"', "store", process.execPath, `
    const assert = require("node:assert/strict");
    const mode = require("./src/game/testMode.ts");
    const apple = require("./src/game/appleRelease.ts");
    const { resolveSaveNamespace } = require("./src/state/saveNamespace.ts");
    assert.equal(mode.productionRelease, true);
    for (const key of ["testModeEnabled", "cityTourTestEnabled", "energyBoostTestEnabled",
      "storeKitTestEnabled", "rankingPreviewEnabled", "localRankingBackend", "testFlightBeta"]) {
      assert.equal(mode[key], false, key);
    }
    assert.equal(apple.needsAppleReleaseRouting(), true);
    const env = process.env;
    assert.equal(env.EXPO_PUBLIC_BACKEND_ENABLED, "true");
    assert.equal(env.EXPO_PUBLIC_BACKEND_ENV, "production");
    assert.equal(env.EXPO_PUBLIC_API_URL, "https://api.erdapi.com");
    assert.equal(env.EXPO_PUBLIC_VERIFIED_REWARDS_ENABLED, "true");
    const saveKey = () => resolveSaveNamespace({
      channel: env.EXPO_PUBLIC_DISTRIBUTION_CHANNEL, controlled: env.EXPO_PUBLIC_CONTROLLED_ACCEPTANCE,
      testMode: env.EXPO_PUBLIC_TEST_MODE, appleSandboxRelease: apple.isAppleSandboxRelease(),
    }).key;
    apple.selectAppleReleaseEnvironment({ environment: "Production" });
    assert.equal(saveKey(), "@masterland/save/v3");
    apple.selectAppleReleaseEnvironment({ environment: "Sandbox" });
    assert.equal(saveKey(), "@masterland/save/controlled-testflight/v2");
  `], { env: {
    ...process.env, EXPO_PUBLIC_TEST_MODE: "true", EXPO_PUBLIC_CITY_TOUR_QA: "true",
    EXPO_PUBLIC_LOCAL_RANKING_BACKEND: "true", EXPO_PUBLIC_ENERGY_BOOST_QA: "true",
    EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED: "false",
  } });
});

test("production release rejects test currency and StoreKit credits", () => {
  execFileSync(
    process.execPath,
    ["--import", "tsx", "--input-type=commonjs", "-e", `
      const assert = require('node:assert/strict');
      const { fresh,transition } = require('./src/game/engine.ts');
      const { productionRelease,testModeEnabled,storeKitTestEnabled } = require('./src/game/testMode.ts');
      assert.equal(productionRelease,true);
      assert.equal(testModeEnabled,false);
      assert.equal(storeKitTestEnabled,false);
      const s=fresh(1700000000000, "city1");
      for (const action of [
        {type:'test-energy-fill'}, {type:'test-gold-add'},
        {type:'test-gems-add'}, {type:'test-level-up'},
        {type:'storekit-credit',sku:'com.erditaskin.masterland.gems30',transaction:'forged-production'}
      ]) {
        const result=transition(s,action,1700000000000);
        assert.equal(result.kind,'blocked');
        assert.deepEqual(result.state,s);
      }
    `],
    {
      env: {
        ...process.env,
        EXPO_PUBLIC_TEST_MODE: "false",
        EXPO_PUBLIC_DISTRIBUTION_CHANNEL: "production",
      },
      stdio: "pipe",
    },
  );
});
test("test build refills without reducing overflow and credits each StoreKit transaction once", () => {
  const script = `
 const assert = require('node:assert/strict');
 const { fresh,transition,level,levelRange } = require('./src/game/engine.ts');
 const now=1700000000000;let s=fresh(now, "city1");s.stamina=4;
 const act=(a)=>{const r=transition(s,a,now,()=>false);s=r.state;return r;};
 assert.equal(act({type:'test-energy-fill'}).kind,'tap');assert.equal(s.stamina,120);
 s.stamina=130;act({type:'test-energy-fill'});assert.equal(s.stamina,130);
 const a={type:'storekit-credit',sku:'com.erditaskin.masterland.gems30',transaction:'local-verified-1'};
 assert.equal(act(a).kind,'reward');assert.equal(s.gems,55);
 assert.equal(act(a).kind,'blocked');assert.equal(s.gems,55);
 assert.equal(s.rewardQueue.length,1);
 const xp=s.xp, notices=s.rewardQueue.length;
 act({type:'test-gold-add'});act({type:'test-gold-add'});assert.equal(s.gold,20000);
 act({type:'test-gems-add'});act({type:'test-gems-add'});assert.equal(s.gems,255);
 assert.equal(s.xp,xp);assert.equal(s.rewardQueue.length,notices);for (let i=0;i<15;i++) {
   const before=level(s), next=levelRange(s)[1];
   act({type:'test-level-up'});assert.equal(level(s),before+1);assert.equal(s.xp,next);
 }
 assert.equal(s.gold,20000);assert.equal(s.gems,255);
 console.log('verified');`;
  const output = execFileSync(
    process.execPath,
    ["--import", "tsx", "--input-type=commonjs", "-e", script],
    {
      env: {
        ...process.env,
        EXPO_PUBLIC_TEST_MODE: "true",
        EXPO_PUBLIC_DISTRIBUTION_CHANNEL: "local",
      },
      encoding: "utf8",
    },
  );
  assert.match(output, /verified/);
});

test("TestFlight retains energy refill but rejects every StoreKit credit", () => {
  const script = `
    const assert = require('node:assert/strict');
    const { fresh,transition } = require('./src/game/engine.ts');
    const { storeKitTestEnabled,testFlightBeta } = require('./src/game/testMode.ts');
    assert.equal(testFlightBeta,true);assert.equal(storeKitTestEnabled,false);
    const now=1700000000000;const s=fresh(now, "city1");s.stamina=7;
    const refill=transition(s,{type:'test-energy-fill'},now);assert.equal(refill.state.stamina,120);
    const credit=transition(refill.state,{type:'storekit-credit',sku:'com.erditaskin.masterland.gems30',transaction:'testflight-forged'},now);
    assert.equal(credit.kind,'blocked');assert.equal(credit.state.gems,25);assert.equal(credit.state.gold,0);assert.equal(credit.state.transactions.length,0);
    const gold=transition(refill.state,{type:'test-gold-add'},now).state;
    const gems=transition(gold,{type:'test-gems-add'},now).state;
    assert.equal(gems.gold,10000);assert.equal(gems.gems,125);
    const leveled=transition(gems,{type:'test-level-up'},now).state;assert.equal(leveled.xp,20);
    console.log('beta-verified');`;
  const output = execFileSync(
    process.execPath,
    ["--import", "tsx", "--input-type=commonjs", "-e", script],
    {
      env: {
        ...process.env,
        EXPO_PUBLIC_TEST_MODE: "true",
        EXPO_PUBLIC_DISTRIBUTION_CHANNEL: "testflight",
      },
      encoding: "utf8",
    },
  );
  assert.match(output, /beta-verified/);
});
