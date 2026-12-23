import { boardCapacity } from "./grid";
import { city, cityProducers, count, producerAccessLevel, producerRequiredLevel, producerUnlockCost, needsEmergencyBoardSpace, productionPlan, product, type Order, type Save } from "./engine";
import { orderProgress } from "./orderProgress";
import { contentText, type Language } from "../i18n/locale";

const messages = {
  "guide.tutorial.unlockBakery": ["Sıradaki ürün fırında. Zencefilli Fırın’ı kazandığın altınla aç.", "The next order needs the bakery. Unlock it with your gold."],
  "guide.tutorial.makeSpice": ["Fırına dokun ve baharat karışımı üret.", "Tap the bakery to make a spice mix."],
  "guide.tutorial.snowballs": ["İki kar topu üret. Bu sipariş ikisini ayrı ayrı istiyor.", "Make two snowballs. This order needs them separately."],
  "guide.tutorial.firstSnowball": ["Karbasan’a hoş geldin! Bir kar topuyla başlayalım.", "Welcome to Frostpine! Let’s start with one snowball."],
  "guide.tutorial.produce": ["İlk ürünü çıkaralım. {producer} kutusuna dokun.", "Let’s make your first item. Tap {producer}."],
  "guide.tutorial.match": ["Bir tane daha çıkar. Birlikte daha iyi olacaklar.", "Make one more. They’re better together."],
  "guide.tutorial.merge": ["Eşini buldun! Bir ürünü diğerinin üzerine sürükle.", "You found a match! Drag one item onto the other."],
  "guide.tutorial.deliver": ["İlk sipariş hazır. Yeşil karta dokun!", "First order’s ready. Tap the green card!"],
  "guide.tutorial.prepare": ["İlk sipariş için eksik ürünleri hazırla.", "Make the missing items for your first order."],
  "guide.tutorial.energy": ["Her üretim enerji harcar. Kalan enerjini üstten takip et.", "Producing uses energy. Check what’s left at the top."],
  "guide.order.selectedReady": ["Bu ürün siparişte hazır. Yeşil karta dokun.", "This item is ready to go. Tap its green order card."],
  "guide.order.selectedShared": ["Bu ürün {orders} siparişte işe yarıyor. Yeşil kartı verebilirsin.", "{orders} orders use this item. The green card is ready."],
  "guide.order.selectedCovered": ["Bu parça tamam. {qty} × {missing} kaldı.", "This part is covered. Still needed: {qty} × {missing}."],
  "guide.order.selectedNeedMore": ["Sipariş için {qty} × {item} daha gerekiyor.", "The order needs {qty} more × {item}."],
  "guide.merge.finishesOrder": ["Eşi tahtada. Birleştirince sipariş hazır olacak!", "Its match is on the board. Merge them to finish the order!"],
  "guide.merge.helpsOrder": ["Eşi tahtada. Birleştirip {next} eksiğini azalt.", "Its match is on the board. Merge them to make {next}."],
  "guide.merge.storageMatch": ["Eşi depoda. Tahtaya alıp ikisini birleştir.", "Its match is in storage. Bring it to the board and merge."],
  "guide.merge.makeMatch": ["{producer} ile bir eş daha çıkar, sonra ikisini birleştir.", "Make a match with {producer}, then merge the pair."],
  "guide.merge.buildMatch": ["{producer} zincirinden bir eş hazırla, sonra ikisini birleştir.", "Build a match from the {producer} chain, then merge the pair."],
  "guide.merge.producerCooling": ["{producer} dinleniyor. Hazır olunca bir eş çıkar.", "{producer} is taking a breather. Make a match when it’s ready."],
  "guide.merge.keepForReady": ["Bu ürünü birleştirirsen hazır sipariş bozulur. Önce teslim et.", "Merging this item would unfill a ready order. Deliver it first."],
  "guide.item.maxTier": ["Zincirin son ürünü. Bir siparişte kullanabilirsin.", "Final item in the chain. You can use it in an order."],
  "guide.item.chainTip": ["Eşiyle birleştir, {next} yap.", "Merge a match to make {next}."],
  "guide.board.warmUp": ["Isınma siparişi var. Ürüne dokun, tarifine bak.", "Try a Warm-up order. Tap the item to see how it’s made."],
  "guide.board.readyOrder": ["Teslimat vakti! Yeşil sipariş kartına dokun.", "Delivery time! Tap the green order card."],
  "guide.board.prepareGate": ["{producer} açık. İlk sipariş için {item} üret.", "{producer} is open. Make {item} for its first order."],
  "guide.board.unlockProducer": ["{producer} açılmaya hazır. Kutusuna dokun.", "{producer} is ready to unlock. Tap its tile."],
  "guide.board.unlockNeedsGold": ["{producer} için {gold} altın daha gerekiyor.", "Save {gold} more gold to open {producer}."],
  "guide.board.emergencySpace": ["Yer açmak için bir ürüne basılı tut.", "Hold an item to make room."],
  "guide.board.full": ["Tahta dolu. Bir çifti birleştir veya hazır siparişi ver.", "The board is full. Merge a pair or deliver a ready order."],
  "guide.board.energy": ["Enerji azalınca kısa bir mola iyi gelir. Üstten enerji seçeneklerine bak.", "Low on energy? Tap the energy counter to see your options."],
  "guide.board.welcome": ["{town} seni bekliyor. Üret, birleştir, ilk siparişi teslim et.", "{town} is waiting. Produce, merge, and fill your first order."],
  "guide.action.merged": ["Güzel birleşim! {item} hazır.", "Nice merge! {item} is ready."],
  "guide.frostpine.snowmanBody.merged": ["İşte bu, atkı yerini buldu!", "Look at that, the scarf fits!"],
  "guide.city1.producer1": ["Hasat güzel görünüyor. Bir eş daha bulalım.", "That’s a fine harvest. Let’s find a match."],
  "guide.city1.producer2": ["Değirmen işi sabır ister. Eşini bul, gerisi un ufak.", "A mill takes patience. Find a match and keep it turning."],
  "guide.city1.producer3": ["Kabuğu çıtır. Eşini komşular duymadan bul.", "That crust crackles. Find its match before the neighbors hear."],
  "guide.city1.producer4": ["Çiftlikten taze geldi. Bir eşle lezzetini artır.", "Fresh from the dairy. A match makes it even better."],
  "guide.city1.producer5": ["Bahçeden yeni topladık. Şimdi bir eş bulalım.", "Fresh from the orchard. Let’s find a match."],
  "guide.city2.producer1": ["Kurabiyeye dokunmak serbest. Yemek için henüz erken.", "You may touch the cookie. Eating it can wait."],
  "guide.city2.producer2": ["Tart güzel kabarmış. Bir eş daha bulalım.", "That tart rose nicely. Let’s find a match."],
  "guide.city2.producer3": ["Pastacı bir kat daha çıkmak için eşini bekliyor.", "The baker needs a match before adding another layer."],
  "guide.city2.producer4": ["Çikolata erimeden eşini bulsak iyi olur.", "Let’s find its match before the chocolate melts."],
  "guide.city2.producer5": ["Şekerci bu rengi sevdi. Bir tane daha yapabilir misin?", "The candy maker loves that color. Can you make another?"],
  "guide.city3.producer1": ["İyi av! Eşini bulursan iskelede işler hızlanır.", "Nice catch! A match will keep the docks busy."],
  "guide.city3.producer2": ["Kesimi düzgün. Bir eş daha bulup işe koyulalım.", "A clean cut. Find a match and let’s get to work."],
  "guide.city3.producer3": ["Balıkçı iplerini hazırladı. Eşini bulunca devam ederiz.", "The fisher has the lines ready. Find a match to keep going."],
  "guide.city3.producer4": ["Atölyeden geldi. Bir eş daha ve tekneye bir adım yakınsın.", "Straight from the workshop. One match closer to a boat."],
  "guide.city3.producer5": ["Rüzgâr iyi esiyor. Yelken için eşini arayalım.", "The wind’s fair. Let’s find a match for the sail."],
  "guide.city4.producer1": ["Cevher iyi çıktı. Bir eşi olursa ocak sevinir.", "Good ore. The forge could use a matching piece."],
  "guide.city4.producer2": ["Hâlâ sıcak. Eşini bulana kadar maşayı bırakma.", "Still hot. Keep the tongs handy while you find a match."],
  "guide.city4.producer3": ["Çırak çekici hazırladı. Şimdi bir eş lazım.", "The apprentice has the hammer ready. Now we need a match."],
  "guide.city4.producer4": ["Zırh ağır, iyi ki birleştirmek için kaldırman gerekmiyor.", "Armor’s heavy. Good thing a merge won’t make you lift it."],
  "guide.city4.producer5": ["Usta bunu beğendi. Eşini bulursan daha iyisini yaparsın.", "The smith likes this one. A match will make it even better."],
  "guide.city5.producer1": ["Desen işe yarayacak. Bir eşle tezgâhı ilerlet.", "That pattern will come in handy. Find a match for the loom."],
  "guide.city5.producer2": ["Boya tuttu. Aynı renkten bir eş arayalım.", "The dye took well. Let’s find one to match."],
  "guide.city5.producer3": ["Dikişler düzgün. Terzi bir eş daha istiyor.", "Neat stitches. The tailor would like a match."],
  "guide.city5.producer4": ["Çarşıda parlıyor. Eşini bulup seti geliştirelim.", "It sparkles in the bazaar. Find a match to upgrade it."],
  "guide.city5.producer5": ["Tüccar malı ayırdı. Eşi de gelirse tezgâh hazır.", "The merchant set it aside. Find its match for the stall."],
  "guide.city6.producer1": ["Kar yeni yağmış. Bir eşle devam edelim.", "Fresh snow! Let’s find a match and keep going."],
  "guide.city6.producer2": ["Tarçın kokusu geldi. Bir eş daha fırından çıkabilir.", "Smell the cinnamon? There might be a match in the oven."],
  "guide.city6.producer3": ["Noel Baba’nın listesi uzun. Eşini bulup birleştir!", "Santa’s list is long. Find a match and merge!"],
  "guide.city6.producer4": ["Ağacın bir dalı boş. Eşini bulup yeni bir süs yapalım.", "There’s room on the tree. Find a match and make a new ornament."],
  "guide.city6.producer5": ["Atölye açık. Bu oyuncağa bir eş bulalım.", "The toy shop is open. Let’s find a match for this toy."],
  "guide.action.feedback": ["{message}", "{message}"],
  "guide.city6.a": ["Karbasan’da kar bol. Hadi siparişe!", "Plenty of snow in Frostpine. Let’s fill an order!"],
  "guide.city6.b": ["Kardan adam nöbette. Siparişler sende!", "The snowman’s on duty. Orders are yours!"],
  "guide.city1.a": ["Tarlada iş var. Hasadı birleştirip siparişe yetiştirelim.", "The fields are busy. Merge the harvest and fill an order."],
  "guide.city1.b": ["Değirmenin çarkı dönüyor. Sırada hangi sipariş var?", "The mill is turning. Which order is next?"],
  "guide.city2.a": ["Fırın sıcak. Kurabiyeleri birleştirip vitrini dolduralım.", "The oven’s warm. Merge cookies to fill the display."],
  "guide.city2.b": ["Pastacılar tezgâhta. Bir siparişi fırına verelim mi?", "The bakers are at their counters. Shall we start an order?"],
  "guide.city3.a": ["İskele hareketli. Denizden gelenleri birleştirip siparişleri hazırla.", "The docks are busy. Merge your catch to fill orders."],
  "guide.city3.b": ["Gelgit beklemez. İskeledeki siparişlerden birini seç.", "The tide won’t wait. Pick an order from the docks."],
  "guide.city4.a": ["Ocak kızgın. Cevherleri birleştirip tezgâha iş çıkar.", "The forge is hot. Merge ore and give the smiths something to work on."],
  "guide.city4.b": ["Çekiç sesi geldi. Ustalar yeni bir sipariş bekliyor.", "Hear the hammer? The smiths are waiting for the next order."],
  "guide.city5.a": ["Tezgâhlar hazır. Kumaşları birleştirip çarşıya yetiştir.", "The looms are ready. Merge fabrics for the market."],
  "guide.city5.b": ["Çarşı kalabalık. Bir siparişi tamamlayıp tezgâhı şenlendirelim.", "The bazaar is bustling. Let’s fill an order for the stall."],
  "guide.frostpine.snowmanBody.quip": ["Atkımı ona verdim. Ben ellerimi ısıtırken sen eşini bul.", "I lent him my scarf. Find a match while I warm my hands."],
  "guide.frostpine.gingerbread.quip": ["Fırından yeni çıktı. Eşini bulana kadar tadına bakmak serbest mi?", "Fresh out of the oven. Can I taste it while you find a match?"],
} as const;
type GuideKey = keyof typeof messages;
const townKeys: Partial<Record<string, readonly [GuideKey, GuideKey]>> = {
  city1: ["guide.city1.a", "guide.city1.b"], city2: ["guide.city2.a", "guide.city2.b"],
  city3: ["guide.city3.a", "guide.city3.b"], city4: ["guide.city4.a", "guide.city4.b"],
  city5: ["guide.city5.a", "guide.city5.b"], city6: ["guide.city6.a", "guide.city6.b"],
};
export type BoardGuide = {
  key: GuideKey;
  params?: Record<string, string | number>;
  itemID?: string;
  orderID?: string;
};
export function renderBoardGuide(guide: BoardGuide, language: Language) {
  return messages[guide.key][language === "tr" ? 0 : 1]
    .replace(/\{(\w+)\}/g, (_, token: string) => String(guide.params?.[token] ?? ""));
}

export function resolveBoardGuide(
  save: Save, orders: readonly Order[], selected: number | null, now: number,
): BoardGuide {
  return guideForProgress(save, orderProgress(orders, save), selected, undefined, now);
}

// The live store clears expired producer timers when it advances the board.
export function guideForProgress(
  save: Save,
  progress: ReturnType<typeof orderProgress>,
  selected: number | null,
  language: Language | undefined,
  now = 0,
): BoardGuide {
  const name = (id: string) => contentText(id + "_name", language);
  const current = city(save);
  const board = current.board.slice(0, boardCapacity(save.cityID));
  const itemID = selected === null ? undefined : board[selected]?.item;
  const item = itemID ? product(itemID) : undefined;
  const producers = cityProducers(save);
  const ready = progress.find((entry) => entry.ready);
  const full = !board.includes(null);
  const initial = producers[0]!;
  const townMessages = townKeys[save.cityID];
  const hint = (key: GuideKey, params?: BoardGuide["params"], orderID?: string): BoardGuide =>
    ({ key, params, itemID, orderID });
  switch (save.onboarding) {
    case "welcome":
      return save.cityID === "city6" ? hint(current.arc ? "guide.tutorial.firstSnowball" : "guide.city6.a") : hint("guide.board.welcome", { town: name(save.cityID) });
    case "produce":
      return hint("guide.tutorial.produce", { producer: name(initial.id) });
    case "merge":
      return hint(board.filter((t) => t?.item === initial.products[0]?.id).length >= 2 ? "guide.tutorial.merge" : "guide.tutorial.match");
    case "deliver": {
      if (current.arc && save.cityID === "city6") {
        const gate = current.arc.cards.find((card) => card.purpose === "gate");
        if (gate && !current.owned.includes(gate.producerID!)) return hint("guide.tutorial.unlockBakery", undefined, gate.id);
        if (gate && !ready) return hint("guide.tutorial.makeSpice");
        if (current.arc.opening === 1 && !ready) return hint("guide.tutorial.snowballs");
      }
      return ready ? hint("guide.tutorial.deliver", undefined, ready.order.id) : hint("guide.tutorial.prepare");
    }
    case "energy":
      return hint("guide.tutorial.energy");
  }
  if (item) {
    const selectedOrders = progress.filter((entry) => entry.requirements.some((line) => line.item_id === item.id));
    const selectedReady = selectedOrders.find((entry) => entry.ready);
    if (selectedReady)
      return hint(selectedOrders.length > 1 ? "guide.order.selectedShared" : "guide.order.selectedReady", { orders: selectedOrders.length }, selectedReady.order.id);
    const producer = producers.find((p) => p.products.some((product) => product.id === item.id));
    const next = producer?.products[item.tier];
    const order = selectedOrders.find((entry) => !entry.lockedProducer);
    const line = order?.requirements.find((line) => line.item_id === item.id);
    const need = line ? line.quantity - line.available : 0;
    const missing = order?.requirements.find((line) => line.available < line.quantity);
    const target = next && progress.find((entry) => !entry.lockedProducer &&
      entry.requirements.some((line) => line.item_id === next.id && line.available < line.quantity));
    if (next && target && producer) {
      const match = board.some((t, i) => i !== selected && t?.item === item.id);
      const afterMergeReady = target.requirements.every((line) => {
        const delta = line.item_id === item.id ? -2 : line.item_id === next.id ? 1 : 0;
        return count(save, line.item_id) + delta >= line.quantity;
      });
      if (match) {
        const threatened = progress.find((entry) => entry.ready && entry.requirements.some((line) =>
          line.item_id === item.id && count(save, item.id) - 2 < line.quantity));
        if (threatened) return hint("guide.merge.keepForReady", undefined, threatened.order.id);
      }
      if (match) return hint(afterMergeReady ? "guide.merge.finishesOrder" : "guide.merge.helpsOrder", { next: name(next.id) }, target.order.id);
      if (full) return hint(needsEmergencyBoardSpace(save) ? "guide.board.emergencySpace" : "guide.board.full");
      if (current.storage.some((tile) => tile.item === item.id)) return hint("guide.merge.storageMatch");
      if ((current.batches[producer.id]?.readyAt ?? 0) > now) return hint("guide.merge.producerCooling", { producer: name(producer.id) });
      const plan = productionPlan(save, producer);
      if (save.stamina < plan.cost) return hint("guide.board.energy");
      const direct = plan.product?.id === item.id &&
        (item.tier === 1 || save.discoveries.includes(item.id));
      return hint(direct ? "guide.merge.makeMatch" : "guide.merge.buildMatch", { producer: name(producer.id) });
    }
    if (need > 0) return hint("guide.order.selectedNeedMore", { qty: need, item: name(item.id) }, order!.order.id);
    if (missing) return hint("guide.order.selectedCovered", { qty: missing.quantity - missing.available, missing: name(missing.item_id) }, order!.order.id);
    if (!next) return hint("guide.item.maxTier");
    if (item.id === "frostpine-item-1-2") return hint("guide.frostpine.snowmanBody.quip");
    if (item.id === "frostpine-item-2-3") return hint("guide.frostpine.gingerbread.quip");
    const producerSlot = producers.indexOf(producer!);
    const flavor = `guide.${save.cityID}.producer${producerSlot + 1}`;
    if ((current.arc?.sequence ?? current.repeatIndex) % 2 === 1 && flavor in messages) return hint(flavor as GuideKey);
    return hint("guide.item.chainTip", { tier: item.tier, next: name(next.id) });
  }
  if (ready) return hint("guide.board.readyOrder", undefined, ready.order.id);
  const warmUp = progress.find(({ order }) => order.warmUp);
  if (warmUp) return hint("guide.board.warmUp", undefined, warmUp.order.id);
  if (full) return hint(needsEmergencyBoardSpace(save) ? "guide.board.emergencySpace" : "guide.board.full");
  const gate = current.arc?.cards.find((card) => card.purpose === "gate");
  const gateProducer = gate && producers.find((producer) => producer.id === gate.producerID);
  if (gate && gateProducer && current.owned.includes(gateProducer.id))
    return hint("guide.board.prepareGate", { producer: name(gateProducer.id), item: name(gate.requirements[0]!.item_id) }, gate.id);
  const locked = producers.find((p) => !current.owned.includes(p.id) && producerAccessLevel(save) >= producerRequiredLevel(save, p));
  if (locked) {
    const cost = producerUnlockCost(save, locked);
    return hint(save.gold >= cost ? "guide.board.unlockProducer" : "guide.board.unlockNeedsGold",
      { producer: name(locked.id), gold: Math.max(0, cost - save.gold) });
  }
  if (save.stamina <= 0) return hint("guide.board.energy");
  return townMessages ? hint(townMessages[(current.arc?.sequence ?? current.repeatIndex) % townMessages.length]!) : hint("guide.board.welcome", { town: name(save.cityID) });
}
