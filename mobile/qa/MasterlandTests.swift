import XCTest
import StoreKitTest
import UIKit
final class MasterlandTests:XCTestCase {
    let app=XCUIApplication(bundleIdentifier:"com.erditaskin.masterland")
    override func setUpWithError() throws {
        continueAfterFailure=false
        app.open(URL(string:"masterland://qa-reset")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:30))
        let settled=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["producer1"].frame.height>=44 },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[settled],timeout:10),.completed)
    }
    func cell(_ i:Int)->XCUIElement {app.descendants(matching:.any).matching(identifier:"cell-\(i)").firstMatch}
    func cells(named name:String)->[Int] {(0..<63).filter {cell($0).exists && cell($0).label == name}}
    func mergePair(_ name:String) {
        let pair=cells(named:name);XCTAssertGreaterThanOrEqual(pair.count,2)
        guard pair.count>=2 else {return};drag(pair[0],pair[1])
    }
    func drag(_ a:Int,_ b:Int){cell(a).press(forDuration:0.1,thenDragTo:cell(b))}
    func energy(_ expected:String){XCTAssertTrue(app.buttons["stamina"].label.contains(expected),app.buttons["stamina"].label)}
    func shot(_ name:String){let a=XCTAttachment(screenshot:app.screenshot());a.name=name;a.lifetime = .keepAlways;add(a)}
    func testProgressHelpAndPowerLocks() {
        app.buttons["profile-menu"].tap()
        let progress = app.descendants(matching: .any)["accountLevelProgress"].firstMatch
        XCTAssertTrue(progress.waitForExistence(timeout: 5))
        shot("account-level-progress")
        app.buttons["closePage"].tap()
        let info = app.buttons["openHowToPlay"]
        XCTAssertLessThan(info.frame.midY, app.buttons["allOrders"].frame.midY)
        XCTAssertEqual(app.buttons["cityAchievementsHUD"].frame.midY, app.buttons["allOrders"].frame.midY, accuracy: 3)
        info.tap()
        XCTAssertTrue(app.otherElements["howToPlay"].waitForExistence(timeout: 5))
        shot("city-mastery-help")
        app.buttons["closePage"].tap()
        app.buttons["producer1"].press(forDuration: 0.7)
        XCTAssertTrue(app.otherElements["producerPowerMenu"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["power-2"].isEnabled)
        shot("power-lock-reason")
    }
    func testClaimAchievementDirectlyFromList() {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["cityAchievementsHUD"].waitForExistence(timeout:10))
        app.buttons["cityAchievementsHUD"].tap()
        let claim = app.buttons["claim-list-achievement1"]
        XCTAssertTrue(claim.waitForExistence(timeout:5))
        shot("achievement-list-claim")
        claim.tap()
        XCTAssertTrue(app.buttons["dismissReward"].waitForExistence(timeout:5))
        app.buttons["dismissReward"].tap()
        XCTAssertTrue(app.descendants(matching: .any)["cityAchievementList"].firstMatch.exists)
        XCTAssertFalse(claim.exists)
    }
    func testCityCardShowsLevelAndGoldRequirements() {
        app.buttons["tab-cities"].tap()
        let badinca = app.buttons["travel-city2"]
        XCTAssertTrue(badinca.waitForExistence(timeout: 5))
        XCTAssertFalse(badinca.isEnabled)
        let cost = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "4.000 altın")).firstMatch
        XCTAssertTrue(cost.exists)
        shot("city-unlock-requirements")
    }
    func testThemedDetailScreensRemainNavigable() {
        app.open(URL(string:"masterland://review")!)
        app.buttons["tab-collection"].tap()
        app.buttons["collection-producer-producer1"].tap()
        XCTAssertTrue(app.buttons["viewProducerFromCollection"].waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["tab-collection"].isSelected)
        shot("theme-belenyaka-collection-chain")
        app.buttons["viewProducerFromCollection"].tap()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["tab-board"].isSelected)
        app.buttons["closePage"].tap()
        app.buttons["producer5"].tap()
        XCTAssertTrue(app.buttons["refillProducerGems"].waitForExistence(timeout:5))
        shot("theme-belenyaka-producer-cooldown")
        app.buttons["closePage"].tap()
        app.buttons["allOrders"].tap()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
        shot("theme-belenyaka-orders")
        let guide=app.buttons["order-detail-city1-repeat-1-4"]
        for _ in 0..<4 {if guide.isHittable {break};app.swipeUp()}
        XCTAssertTrue(guide.isHittable)
        guide.tap()
        XCTAssertTrue(app.otherElements["orderGuide"].waitForExistence(timeout:5))
        shot("theme-belenyaka-order-guide")
        app.buttons["closePage"].tap()
        app.buttons["tab-cities"].tap()
        let list=app.buttons["openCityAchievements"]
        for _ in 0..<4 {if list.isHittable {break};app.swipeUp()}
        XCTAssertTrue(list.isHittable)
        list.tap()
        let achievement=app.buttons["achievement-achievement3"]
        for _ in 0..<3 {if achievement.isHittable {break};app.swipeUp()}
        XCTAssertTrue(achievement.isHittable)
        shot("theme-belenyaka-achievement-list")
        achievement.tap()
        XCTAssertTrue(app.buttons["returnToRoute"].waitForExistence(timeout:5))
        shot("theme-belenyaka-achievement-detail")
        let back=app.buttons["returnToRoute"]
        if !back.isHittable {app.swipeUp()}
        back.tap()
        XCTAssertTrue(app.buttons["achievement-achievement3"].waitForExistence(timeout:5))
    }
    func testFiveCityMaterialPreviewsKeepGameplayAndSquareGeometry() {
        for (id,name) in [("city1","Belenyaka"),("city2","Badınca"),("city3","Yalıkoru"),("city4","Demirdere"),("city5","İpekyolu")] {
            app.open(URL(string:"masterland://city-theme-review/"+id)!)
            let marker=app.staticTexts["visualReviewMarker"]
            XCTAssertTrue(marker.waitForExistence(timeout:10))
            let ready=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in
                id == "city1" ? marker.label == "Görsel inceleme" : marker.label.contains(name)
            },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:10),.completed)
            XCTAssertEqual(cell(0).frame.height,cell(53).frame.height,accuracy:0.01)
            XCTAssertEqual(cell(0).frame.width,cell(53).frame.width,accuracy:0.01)
            XCTAssertTrue(app.buttons["gold"].label.contains("750"))
            shot("theme-"+id+"-board")
            for tab in ["collection","storage","market","cities"] {
                app.buttons["tab-"+tab].tap()
                XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
                XCTAssertTrue(app.buttons["tab-"+tab].isSelected)
                shot("theme-"+id+"-"+tab)
                app.buttons["closePage"].tap()
            }
            XCTAssertTrue(app.buttons["gold"].label.contains("750"))
        }
    }
    func testCityThemeCompositePagesAndStorage() {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        shot("theme-belenyaka-board")
        for tab in ["collection","storage","market","cities"] {
            app.buttons["tab-"+tab].tap()
            let close=app.buttons["closePage"]
            XCTAssertTrue(close.waitForExistence(timeout:5))
            XCTAssertTrue(close.isHittable)
            XCTAssertTrue(app.frame.contains(close.frame))
            XCTAssertTrue(app.buttons["tab-"+tab].isHittable)
            XCTAssertTrue(app.buttons["tab-"+tab].isSelected)
            shot("theme-belenyaka-"+tab)
            if tab == "cities" {
                for id in ["city1","city2","city3"] { XCTAssertTrue(app.buttons["jump-"+id].exists) }
                app.swipeUp()
                XCTAssertTrue(app.buttons["jump-city5"].waitForExistence(timeout:5))
                shot("theme-first-five-city-list")
            }
            close.tap()
        }
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.otherElements["accountPanel"].waitForExistence(timeout:5))
        shot("theme-belenyaka-account-guest")
        app.buttons["closePage"].tap()
        app.open(URL(string:"masterland://qa-reset")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:5))
        app.buttons["producer1"].tap()
        let index=cells(named:"Buğday başağı")[0]
        cell(index).press(forDuration:0.6)
        XCTAssertTrue(app.buttons["storeSelected"].waitForExistence(timeout:5))
        shot("theme-belenyaka-item")
        app.buttons["storeSelected"].tap()
        app.buttons["tab-storage"].tap()
        app.buttons["storage-0"].tap()
        let restore=app.buttons["restoreSelected"]
        if !restore.isHittable {app.swipeUp()}
        XCTAssertTrue(restore.waitForExistence(timeout:5))
        shot("theme-belenyaka-storage-selected")
        restore.tap()
        app.buttons["closePage"].tap()
        XCTAssertEqual(cells(named:"Buğday başağı").count,1)
        XCTAssertEqual(cell(0).frame.width,cell(0).frame.height,accuracy:0.01)
    }
    func testGameplayRefreshIdleCooldownAndFreeMerge() {
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"idleHint").firstMatch.waitForExistence(timeout:8))
        app.buttons["producer1"].tap()
        app.buttons["producer1"].tap()
        mergePair("Buğday başağı")
        app.buttons["producer1"].tap();app.buttons["producer1"].tap()
        mergePair("Buğday başağı")
        mergePair("Buğday demeti")
        XCTAssertEqual(cells(named:"Tahıl çuvalı").count,1)
        shot("free-merge-discovery")
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer5"].waitForExistence(timeout:5))
        app.buttons["producer5"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch.waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["refillProducerGems"].exists)
        XCTAssertTrue(app.buttons["watchProducerAd"].exists)
        shot("producer-cooldown-options")
        app.buttons["refillProducerGems"].tap()
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch.exists)
        app.buttons["closePage"].tap()
        app.buttons["producer5"].tap()
        shot("producer-refreshed")
    }
    func testCityCatalogAndAuthRefreshPreserveBoard() {
        let board=cell(0).frame, gold=app.buttons["gold"].label
        app.buttons["tab-cities"].tap()
        XCTAssertTrue(app.buttons["jump-city1"].waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["jump-city1"].isSelected)
        XCTAssertTrue(app.buttons["jump-city1"].label.contains("Belenyaka"))
        app.buttons["jump-city2"].tap()
        XCTAssertTrue(app.buttons["jump-city2"].isSelected)
        XCTAssertFalse(app.buttons["jump-city1"].isSelected)
        shot("city-catalog-badinca")
        app.buttons["jump-city3"].tap()
        XCTAssertTrue(app.buttons["jump-city3"].isSelected)
        XCTAssertFalse(app.buttons["travelCity"].isEnabled)
        shot("city-catalog-yalikoru")
        app.buttons["jump-city1"].tap()
        shot("city-catalog-belenyaka")
        app.buttons["travelCity"].tap()
        XCTAssertEqual(cell(0).frame,board)
        XCTAssertEqual(app.buttons["gold"].label,gold)
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"accountPanel").firstMatch.waitForExistence(timeout:5))
        XCTAssertEqual(app.buttons["signInGoogle"].frame.width,app.buttons["signInFacebook"].frame.width,accuracy:1)
        XCTAssertGreaterThan(app.buttons["signInGoogle"].frame.width,250)
        shot("auth-page-refreshed")
        app.buttons["closeAccount"].tap()
        XCTAssertEqual(cell(0).frame,board)
        shot("belenyaka-board-refresh")
    }
    func testControlledAcceptanceHasNoCheatsAndOnlyPreviewAds() {
        for id in ["testEnergyFill","testGoldAdd","testGemsAdd","testLevelUp"] { XCTAssertFalse(app.buttons[id].exists) }
        app.buttons["stamina"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"energyAdPanel").firstMatch.waitForExistence(timeout:5))
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format:"label CONTAINS %@","Bakiye ve günlük hak değişmez")).firstMatch.exists)
        let watch=app.buttons["watchEnergyAd"]
        XCTAssertTrue(watch.label.contains("ödülsüz"))
        let beforeEnergy=app.buttons["stamina"].label
        shot("controlled-testflight-test-ad-preview")
        watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:45),.completed)
        sleep(35)
        let endClose=app.buttons["Close"].firstMatch, videoClose=app.buttons["Close Advertisement"].firstMatch
        if endClose.waitForExistence(timeout:5) && endClose.isHittable {endClose.tap()}
        else if videoClose.isEnabled {videoClose.tap();if endClose.waitForExistence(timeout:5) && endClose.isHittable {endClose.tap()}}
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format:"label CONTAINS %@","Bu önizleme ödül vermez")).firstMatch.waitForExistence(timeout:10))
        shot("controlled-preview-completed-without-reward")
        app.buttons["closePage"].tap()
        XCTAssertEqual(app.buttons["stamina"].label,beforeEnergy)
        XCTAssertTrue(app.buttons["stamina"].exists)
        shot("controlled-testflight-no-cheats")
    }
    func testRewardedTestInventoryLoadsOnlyOnExplicitEnergyAction() {
        // Use the simulator's persistent test-mode save, not the ephemeral qa-reset fixture.
        app.terminate()
        app.launch()
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:20))
        app.buttons["testEnergyFill"].tap()
        let expectedEnergy=String((Int(app.buttons["stamina"].label) ?? 100)+25)
        app.buttons["stamina"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"energyAdPanel").firstMatch.waitForExistence(timeout:5))
        let watch=app.buttons["watchEnergyAd"]
        XCTAssertTrue(watch.isHittable)
        watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:45),.completed)
        sleep(3)
        shot("rewarded-test-inventory-presented")
        sleep(32)
        let endCardClose=app.buttons["Close"].firstMatch
        let videoClose=app.buttons["Close Advertisement"].firstMatch
        if endCardClose.waitForExistence(timeout:5) && endCardClose.isHittable { endCardClose.tap() }
        else if videoClose.isEnabled { videoClose.tap(); if endCardClose.waitForExistence(timeout:5) && endCardClose.isHittable { endCardClose.tap() } }
        shot("rewarded-after-dismiss")
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:10))
        app.buttons["closePage"].tap()
        let reward=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["stamina"].exists && self.app.buttons["stamina"].label == expectedEnergy },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[reward],timeout:10),.completed)
        shot("rewarded-earned-twenty-five-energy")
        app.terminate()
        app.launch()
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:15))
        XCTAssertEqual(app.buttons["stamina"].label,expectedEnergy)
        app.buttons["stamina"].tap()
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format:"label CONTAINS %@","1/4")).firstMatch.exists)
        shot("rewarded-energy-and-quota-persisted")
    }
    func dismissVerifiedTestAd() {
        let endClose=app.buttons["Close"].firstMatch, videoClose=app.buttons["Close Advertisement"].firstMatch
        let earned=app.staticTexts["Reward granted"].firstMatch
        let dismissable=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in
            (endClose.exists && endClose.isEnabled && endClose.isHittable) ||
            (videoClose.exists && videoClose.isEnabled && videoClose.isHittable) || earned.exists
        },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[dismissable],timeout:180),.completed)
        if endClose.exists && endClose.isEnabled && endClose.isHittable {endClose.tap()}
        else if videoClose.isEnabled {videoClose.tap();if endClose.waitForExistence(timeout:5) && endClose.isHittable {endClose.tap()}}
        else {
            // The observed Google two-ad test creative draws X immediately right of this label,
            // while exposing only a disabled placeholder close button to XCTest accessibility.
            XCTAssertTrue(earned.exists)
            earned.coordinate(withNormalizedOffset:CGVector(dx:1,dy:0.5)).withOffset(CGVector(dx:18,dy:0)).tap()
        }
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:20))
    }
    func testVerifiedEnergySSVEndToEnd() {
        let before=Int(app.buttons["stamina"].label) ?? 100
        let expected=String(before+25)
        app.buttons["stamina"].tap()
        let watch=app.buttons["watchEnergyAd"]
        XCTAssertTrue(watch.waitForExistence(timeout:10))
        XCTAssertFalse(watch.label.contains("ödülsüz"))
        let ready=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in watch.exists && watch.isEnabled && watch.isHittable },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:45),.completed)
        watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:60),.completed)
        shot("verified-own-unit-test-ad-presented")
        dismissVerifiedTestAd()
        app.buttons["closePage"].tap()
        let credited=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["stamina"].label == expected },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[credited],timeout:90),.completed)
        shot("verified-server-energy-credited")
        app.terminate();app.launch()
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:20))
        XCTAssertEqual(app.buttons["stamina"].label,expected)
        shot("verified-server-energy-persisted")
    }
    func openGuestDeletionConfirmation() {
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"accountPanel").firstMatch.waitForExistence(timeout:10))
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"signedInAccount").firstMatch.exists)
        let open=app.buttons["openAccountDeletion"]
        for _ in 0..<4 where !open.isHittable {app.scrollViews.firstMatch.swipeUp()}
        XCTAssertTrue(open.isHittable);open.tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"accountDeletionConfirmation").firstMatch.waitForExistence(timeout:5))
    }
    func testPrepareGuestDeletionConfirmation() {
        openGuestDeletionConfirmation()
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"confirmAccountDeletionConsent").firstMatch.exists)
        XCTAssertFalse(app.buttons["checkDeletionStatus"].exists)
        let erase=app.buttons["confirmAccountDeletion"]
        for _ in 0..<3 where !erase.isHittable {app.scrollViews.firstMatch.swipeUp()}
        XCTAssertTrue(erase.exists)
        XCTAssertTrue(erase.isEnabled)
        shot("guest-deletion-ready")
    }
    func testApprovedGuestDeletionEndToEnd() throws {
        guard ProcessInfo.processInfo.environment["MASTERLAND_APPROVED_GUEST_DELETION"] == "true" else {
            throw XCTSkip("Explicit approval for the isolated Reward-Cancel-QA guest is required.")
        }
        // Run only after explicit approval for the isolated empty guest in Reward-Cancel-QA.
        app.buttons["producer1"].tap()
        XCTAssertEqual(app.buttons["stamina"].label,"99")
        if app.buttons["dismissReward"].exists {app.buttons["dismissReward"].tap()}
        openGuestDeletionConfirmation()
        let erase=app.buttons["confirmAccountDeletion"]
        for _ in 0..<3 where !erase.isHittable {app.scrollViews.firstMatch.swipeUp()}
        XCTAssertTrue(erase.isEnabled);erase.tap()
        let status=app.staticTexts["accountConnectionStatus"]
        XCTAssertTrue(status.waitForExistence(timeout:40))
        XCTAssertTrue(status.label.contains("başarıyla silindi"))
        for provider in ["signInApple","signInGoogle","signInFacebook"] {
            XCTAssertTrue(app.buttons[provider].exists)
        }
        shot("approved-guest-deletion-completed")
        if app.buttons["closeAccount"].exists {app.buttons["closeAccount"].tap()}
        XCTAssertEqual(app.buttons["stamina"].label,"100")
        app.terminate();app.launch()
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:20))
        XCTAssertEqual(app.buttons["stamina"].label,"100")
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"deletionRecovery").firstMatch.exists)
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"accountPanel").firstMatch.waitForExistence(timeout:10))
        XCTAssertTrue(app.buttons["signInGoogle"].exists)
        XCTAssertFalse(app.buttons["accountSignOut"].exists)
        shot("approved-guest-deletion-persists-after-relaunch")
    }
    func testVerifiedAbandonedAdNeverCredits() {
        XCTAssertEqual(app.buttons["stamina"].label,"100")
        app.buttons["stamina"].tap()
        let watch=app.buttons["watchEnergyAd"]
        XCTAssertTrue(watch.waitForExistence(timeout:10));watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:60),.completed)
        shot("verified-ad-abandoned-before-completion")
        XCUIDevice.shared.press(.home)
        sleep(5)
        app.terminate();app.launch()
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:20))
        XCTAssertEqual(app.buttons["stamina"].label,"100")
        app.buttons["stamina"].tap()
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format:"label CONTAINS %@","0/4")).firstMatch.waitForExistence(timeout:10))
        shot("verified-abandoned-no-credit-no-daily-use")
    }
    func testVerifiedSharedDailyLimitPreventsFifthAd() {
        let before=Int(app.buttons["stamina"].label) ?? 0
        app.buttons["stamina"].tap()
        let watch=app.buttons["watchEnergyAd"]
        XCTAssertTrue(watch.waitForExistence(timeout:10))
        watch.tap()
        let limited=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in watch.exists && !watch.isEnabled && watch.label.contains("Bugünkü hediyeler tamamlandı") },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[limited],timeout:30),.completed)
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format:"label CONTAINS %@","4/4")).firstMatch.exists)
        XCTAssertFalse(app.buttons["Close Advertisement"].exists)
        shot("verified-shared-four-per-day-no-fifth-ad")
        app.buttons["closePage"].tap()
        let after=Int(app.buttons["stamina"].label) ?? 0
        XCTAssertGreaterThanOrEqual(after,before)
        XCTAssertLessThanOrEqual(after,before+1)
    }
    func testVerifiedProducerSSVEndToEnd() {
        let producer=app.buttons["producer1"]
        producer.press(forDuration:0.8)
        XCTAssertTrue(app.buttons["power-1"].waitForExistence(timeout:10))
        app.buttons["power-1"].tap()
        for _ in 0..<81 {
            if app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch.exists {break}
            if app.buttons["dismissReward"].exists {app.buttons["dismissReward"].tap()}
            producer.tap()
            let pair=app.descendants(matching:.any).matching(NSPredicate(format:"identifier BEGINSWITH %@ AND label == %@","cell-","Buğday başağı")).allElementsBoundByIndex
            if pair.count>=2 {pair[0].press(forDuration:0.1,thenDragTo:pair[1])}
        }
        let cooldown=app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch
        XCTAssertTrue(cooldown.waitForExistence(timeout:10))
        let before=Int(app.buttons["stamina"].label) ?? 0, started=Date()
        let watch=app.buttons["watchProducerAd"]
        XCTAssertTrue(watch.waitForExistence(timeout:10));watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:60),.completed)
        dismissVerifiedTestAd()
        let refreshed=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in !cooldown.exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[refreshed],timeout:90),.completed)
        let after=Int(app.buttons["stamina"].label) ?? 0
        let passiveMaximum=before>=100 ? before : min(100,before+Int(ceil(Date().timeIntervalSince(started)/120))+1)
        XCTAssertGreaterThanOrEqual(after,before)
        XCTAssertLessThanOrEqual(after,passiveMaximum)
        shot("verified-producer-ready-without-energy-reward")
        app.terminate();app.launch()
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:20))
        producer.tap()
        XCTAssertFalse(cooldown.exists)
        shot("verified-producer-refresh-persisted")
    }
    func testRewardedProducerRefreshDoesNotGrantEnergy() {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer5"].waitForExistence(timeout:10))
        let beforeEnergy=app.buttons["stamina"].label
        app.buttons["producer5"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch.waitForExistence(timeout:5))
        let watch=app.buttons["watchProducerAd"]
        let prepared=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in watch.exists && watch.isEnabled && watch.isHittable },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[prepared],timeout:35),.completed)
        watch.tap()
        let presented=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["Close Advertisement"].exists || self.app.buttons["Close"].exists },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:45),.completed)
        sleep(35)
        let endClose=app.buttons["Close"].firstMatch, videoClose=app.buttons["Close Advertisement"].firstMatch
        if endClose.waitForExistence(timeout:5) && endClose.isHittable {endClose.tap()}
        else if videoClose.isEnabled {videoClose.tap();if endClose.waitForExistence(timeout:5) && endClose.isHittable {endClose.tap()}}
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:10))
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"producerCooldown").firstMatch.exists)
        app.buttons["closePage"].tap()
        XCTAssertEqual(app.buttons["stamina"].label,beforeEnergy)
        shot("rewarded-producer-refreshed-without-energy")
        app.terminate()
    }
    func testOfflineAccountPanelAndContentLanguage() {
        let gold=app.buttons["gold"].label, xp=app.buttons["profile-menu"].label, frame=cell(0).frame
        app.buttons["profile-menu"].tap()
        let panel=app.descendants(matching:.any).matching(identifier:"accountPanel").firstMatch
        XCTAssertTrue(panel.waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["signInGoogle"].exists);XCTAssertFalse(app.buttons["signInGoogle"].isEnabled)
        XCTAssertTrue(app.buttons["signInFacebook"].exists);XCTAssertFalse(app.buttons["signInFacebook"].isEnabled)
        XCTAssertTrue(app.staticTexts["Cihazda kayıtlı"].exists)
        let english=app.buttons["language-en"]
        if !english.isHittable {app.scrollViews.firstMatch.swipeUp()}
        english.tap()
        XCTAssertTrue(app.staticTexts["Sign in"].waitForExistence(timeout:5))
        shot("account-offline-english-preview")
        app.buttons["closeAccount"].tap()
        XCTAssertFalse(panel.exists)
        XCTAssertTrue(app.buttons["producer1"].label.contains("Wheat Field"))
        XCTAssertEqual(app.buttons["gold"].label,gold);XCTAssertEqual(app.buttons["profile-menu"].label.components(separatedBy:CharacterSet.decimalDigits.inverted).filter {!$0.isEmpty},xp.components(separatedBy:CharacterSet.decimalDigits.inverted).filter {!$0.isEmpty})
        XCTAssertEqual(cell(0).frame,frame)
        shot("english-board")
        for tab in ["collection","cities","market"] {
            app.buttons["tab-"+tab].tap()
            XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
            shot("english-"+tab)
            app.buttons["closePage"].tap()
        }
        app.buttons["profile-menu"].tap()
        if !app.buttons["language-tr"].isHittable {app.scrollViews.firstMatch.swipeUp()}
        app.buttons["language-tr"].tap();app.buttons["closePage"].tap()
        XCTAssertTrue(app.buttons["producer1"].label.contains("Buğday Tarlası"))
        shot("account-language-restored")
    }
    func testDebugLevelButtonAddsOneLevelPerPress() {
        XCTAssertTrue(app.buttons["profile-menu"].label.contains("Seviye 1"))
        app.buttons["testLevelUp"].tap()
        XCTAssertTrue(app.buttons["profile-menu"].label.contains("Seviye 2"))
        XCTAssertTrue(app.buttons["dismissReward"].waitForExistence(timeout:5))
        app.buttons["dismissReward"].tap()
        app.buttons["testLevelUp"].tap()
        XCTAssertTrue(app.buttons["profile-menu"].label.contains("Seviye 3"))
        app.buttons["dismissReward"].tap()
        let buttons=["testEnergyFill","testGoldAdd","testGemsAdd","testLevelUp"].map {app.buttons[$0]}
        for button in buttons {XCTAssertTrue(button.isHittable)}
        for i in 0..<3 {XCTAssertLessThanOrEqual(buttons[i].frame.maxX,buttons[i+1].frame.minX)}
        shot("four-debug-buttons-level-three")
    }
    func testReadyIconPulseAndMapAlignment() {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        let icon=app.descendants(matching:.any).matching(identifier:"ready-icon-cell-3").firstMatch
        XCTAssertTrue(icon.waitForExistence(timeout:5))
        let cellFrame=cell(3).frame
        var widths:[CGFloat]=[]
        for _ in 0..<12 {widths.append(icon.frame.width)}
        XCTAssertGreaterThan(widths.max()!-widths.min()!,0.2)
        XCTAssertLessThanOrEqual(widths.max()!/widths.min()!,1.055)
        XCTAssertEqual(cellFrame,cell(3).frame)
        shot("ready-icon-pulse")
        app.buttons["profile-menu"].tap()
        app.descendants(matching:.any).matching(identifier:"setting-motion").firstMatch.tap()
        app.buttons["closePage"].tap()
        var still:[CGFloat]=[]
        for _ in 0..<5 {still.append(icon.frame.width)}
        XCTAssertLessThan(still.max()!-still.min()!,0.2)
        app.buttons["tab-cities"].tap()
        let firstCity=app.buttons["jump-city1"]
        XCTAssertTrue(firstCity.waitForExistence(timeout:5))
        XCTAssertTrue(firstCity.isHittable)
        XCTAssertGreaterThanOrEqual(firstCity.frame.minX,app.frame.minX)
        XCTAssertLessThanOrEqual(firstCity.frame.maxX,app.frame.maxX)
        XCTAssertGreaterThanOrEqual(app.buttons["closePage"].frame.width,44)
        shot("map-aligned-return-and-close")
        app.buttons["closePage"].tap();app.buttons["tab-collection"].tap()
        shot("smaller-collection-icons")
    }
    func testDebugWalletAndParchmentControls() {
        let first=cell(0).frame
        XCTAssertTrue(app.buttons["testGoldAdd"].exists);XCTAssertTrue(app.buttons["testGemsAdd"].exists)
        app.buttons["testGoldAdd"].tap();app.buttons["testGoldAdd"].tap()
        XCTAssertEqual(app.buttons["gold"].label,"20.000")
        app.buttons["testGemsAdd"].tap();app.buttons["testGemsAdd"].tap()
        XCTAssertEqual(app.buttons["gems"].label,"200")
        let counters=["stamina","gold","gems"].map {app.buttons[$0].frame}
        for counter in counters {
            XCTAssertEqual(counter.height,counters[0].height,accuracy:0.5)
            XCTAssertEqual(counter.width,counters[0].width,accuracy:0.5)
            XCTAssertEqual(counter.midY,counters[0].midY,accuracy:0.5)
        }
        XCTAssertGreaterThanOrEqual(app.buttons["producer1"].frame.width,52)
        XCTAssertEqual(first,cell(0).frame)
        shot("debug-wallet-aligned-hud")
        app.buttons["profile-menu"].tap()
        let check=app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch
        XCTAssertTrue(check.waitForExistence(timeout:5));let previous=check.value as? String
        check.tap();XCTAssertNotEqual(check.value as? String,previous)
        app.descendants(matching:.any).matching(identifier:"setting-motion").firstMatch.tap()
        shot("parchment-profile-checkboxes")
        app.buttons["closePage"].tap()
        app.buttons["tab-cities"].tap();app.buttons["jump-city2"].tap()
        XCTAssertGreaterThanOrEqual(app.buttons["travelCity"].frame.height,44)
        shot("parchment-haven-travel")
    }
    func testScatteredProductionAndCompactControls() {
        let initial = cell(0).frame
        for _ in 0..<8 {app.buttons["producer1"].tap()}
        energy("92")
        let positions=cells(named:"Buğday başağı")
        XCTAssertEqual(positions.count,8)
        for i in positions {
            if i % 6 < 5 {XCTAssertFalse(positions.contains(i+1))}
            XCTAssertFalse(positions.contains(i+6))
        }
        cell(positions[0]).tap();cell(positions[1]).tap()
        XCTAssertEqual(cell(positions[1]).label,"Buğday demeti")
        XCTAssertFalse(app.buttons["info"].exists)
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
        app.buttons["closePage"].tap()
        XCTAssertEqual(initial.width,cell(0).frame.width,accuracy:0.5)
        XCTAssertGreaterThanOrEqual(app.buttons["producer1"].frame.width,48)
        shot("scattered-production-controls")
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        app.buttons["order-quest26"].tap()
        XCTAssertTrue(app.buttons["order-quest27"].waitForExistence(timeout:5))
        app.buttons["order-quest27"].tap()
        XCTAssertTrue(app.buttons["order-quest28"].waitForExistence(timeout:5))
        for _ in 0..<8 { if app.buttons["dismissReward"].exists {app.buttons["dismissReward"].tap()} }
        let orderY=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'order-'" )).allElementsBoundByIndex.first(where: {$0.isHittable})!.frame.midY / app.frame.height
        for _ in 0..<2 {
            app.coordinate(withNormalizedOffset:CGVector(dx:0.85,dy:orderY)).press(forDuration:0.1,thenDragTo:app.coordinate(withNormalizedOffset:CGVector(dx:0.15,dy:orderY)))
        }
        let multi=app.buttons["order-quest28"]
        for _ in 0..<3 {
            let delta=multi.frame.minX - 10
            if abs(delta) < 5 {break}
            let movement=min(0.65,abs(delta)/app.frame.width)
            let start=delta > 0 ? 0.85 : 0.15
            let end=delta > 0 ? start-movement : start+movement
            app.coordinate(withNormalizedOffset:CGVector(dx:start,dy:orderY)).press(forDuration:0.1,thenDragTo:app.coordinate(withNormalizedOffset:CGVector(dx:end,dy:orderY)))
        }
        XCTAssertTrue(multi.isHittable)
        XCTAssertGreaterThanOrEqual(multi.frame.minX,0)
        XCTAssertLessThanOrEqual(multi.frame.maxX,app.frame.width)
        let single=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'order-city1-repeat'" )).allElementsBoundByIndex.first(where: {$0.isHittable})!
        XCTAssertGreaterThan(app.buttons["order-quest28"].frame.width,single.frame.width*1.2)
        shot("multi-product-order-controls")
        for i in 0..<54 {XCTAssertEqual(cell(i).frame.width,cell(0).frame.width,accuracy:0.5);XCTAssertEqual(cell(i).frame.height,cell(0).frame.height,accuracy:0.5)}
        XCTAssertLessThan(app.buttons["profile-menu"].frame.maxY,app.buttons["order-quest28"].frame.minY)
    }
    func testMergeJourneyAndProducerPurchase(){
        energy("100");app.buttons["producer1"].tap();app.buttons["producer1"].tap();energy("98")
        let pieces=cells(named:"Buğday başağı"), size=cell(pieces[0]).frame.size
        cell(pieces[0]).tap();XCTAssertEqual(cell(pieces[0]).frame.width,size.width,accuracy:0.5)
        drag(pieces[0],pieces[1]);XCTAssertEqual(cell(pieces[1]).label,"Buğday demeti")
        app.buttons["order-quest25"].tap();XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:5))
        for _ in 0..<4 {app.buttons["producer1"].tap()};mergePair("Buğday başağı");mergePair("Buğday başağı")
        app.buttons["order-quest26"].tap();XCTAssertTrue(app.buttons["order-quest27"].waitForExistence(timeout:5))
        app.buttons["producer5"].tap();XCTAssertTrue(app.buttons["buyProducer"].waitForExistence(timeout:5));app.buttons["buyProducer"].tap();app.buttons["closePage"].tap()
        app.buttons["producer5"].tap();app.buttons["producer5"].tap();mergePair("Küçük un torbası")
        app.buttons["order-quest27"].tap();XCTAssertTrue(app.buttons["order-quest28"].waitForExistence(timeout:5));shot("rn-first-journey")
    }
    func testHeldSelectedItemCanStillMerge(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        cell(0).tap()
        cell(0).press(forDuration:0.7,thenDragTo:cell(1))
        XCTAssertEqual(cell(0).label,"Boş hücre")
        XCTAssertEqual(cell(1).label,"Buğday demeti")
        XCTAssertFalse(app.buttons["closePage"].exists)
        cell(2).press(forDuration:1.0,thenDragTo:cell(17))
        XCTAssertEqual(cell(2).label,"Boş hücre")
        XCTAssertEqual(cell(17).label,"Buğday demeti")
        shot("held-selection-merge")
    }
    func testTapMergesNeighboringWheat() {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        cell(0).tap()
        cell(1).tap()
        XCTAssertEqual(cell(0).label,"Boş hücre")
        XCTAssertEqual(cell(1).label,"Buğday demeti")
    }
    func testTapMergeAndLockedTierExplanation(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        cell(0).tap();cell(1).tap()
        XCTAssertEqual(cell(0).label,"Boş hücre")
        XCTAssertEqual(cell(1).label,"Buğday demeti")
        cell(1).tap();cell(3).tap()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
        app.buttons["closePage"].tap()
        XCTAssertEqual(cell(1).label,"Buğday demeti")
        XCTAssertEqual(cell(3).label,"Buğday demeti")
        cell(2).tap();cell(8).tap()
        XCTAssertEqual(cell(2).label,"Buğday başağı")
        XCTAssertEqual(cell(8).label,"Küçük un torbası")
        cell(2).press(forDuration:0.1,thenDragTo:cell(17))
        XCTAssertEqual(cell(17).label,"Buğday demeti")
        shot("tap-merge-and-locked-tier")
    }
    func testOffCentreGrabUsesReleaseCell(){
        app.buttons["producer1"].tap();app.buttons["producer1"].tap()
        let from=cell(0).coordinate(withNormalizedOffset:CGVector(dx:0.15,dy:0.5))
        let to=cell(1).coordinate(withNormalizedOffset:CGVector(dx:0.85,dy:0.5))
        from.press(forDuration:0.1,thenDragTo:to)
        XCTAssertEqual(cell(0).label,"Boş hücre")
        XCTAssertEqual(cell(1).label,"Buğday demeti")
        XCTAssertEqual(cell(2).label,"Boş hücre")
        shot("off-centre-grab-merge")
    }
    func testBlockedPurchaseFeedbackIsVisibleAbovePage(){
        app.buttons["producer5"].tap()
        XCTAssertTrue(app.buttons["buyProducer"].waitForExistence(timeout:5))
        app.buttons["buyProducer"].tap()
        let feedback=app.descendants(matching:.any).matching(identifier:"actionFeedback").firstMatch
        XCTAssertTrue(feedback.waitForExistence(timeout:3))
        XCTAssertTrue(feedback.isHittable)
        XCTAssertTrue(feedback.label.contains("seviye") || feedback.label.contains("altın"))
        XCTAssertTrue(app.buttons["closePage"].exists)
        XCTAssertTrue(app.buttons["buyProducer"].exists)
        app.buttons["closePage"].tap()
        XCTAssertTrue(app.buttons["gold"].label.contains("0"))
        shot("visible-blocked-purchase-feedback")
    }
    func testThemedCityMapKeepsFutureCitiesLocked(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        let beforeGold=app.buttons["gold"].label
        app.buttons["tab-cities"].tap()
        XCTAssertTrue(app.buttons["map-city1"].waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["achievement-achievement6"].label.contains("1/6"))
        app.buttons["jump-city2"].tap()
        XCTAssertTrue(app.buttons["jump-city2"].isSelected)
        XCTAssertFalse(app.buttons["jump-city1"].isSelected)
        shot("active-city-new-haven")
        app.buttons["map-city2"].tap()
        let second=app.descendants(matching:.any).matching(identifier:"map-lock-city2").firstMatch
        XCTAssertTrue(second.waitForExistence(timeout:3))
        XCTAssertTrue(second.label.contains("2. seviyede açılacak"))
        app.buttons["jump-city3"].tap()
        XCTAssertTrue(app.buttons["jump-city3"].isSelected)
        XCTAssertFalse(app.buttons["jump-city2"].isSelected)
        app.buttons["map-city3"].tap()
        let third=app.descendants(matching:.any).matching(identifier:"map-lock-city3").firstMatch
        XCTAssertTrue(third.waitForExistence(timeout:3))
        XCTAssertTrue(third.label.contains("5. seviyede açılacak"))
        shot("themed-city-map-locked-cove")
        app.buttons["jump-city1"].tap()
        app.buttons["map-city1"].tap()
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:5))
        XCTAssertEqual(app.buttons["gold"].label,beforeGold)
        XCTAssertEqual(cell(0).label,"Buğday başağı")
    }
    func testTutorialReplayShowsProduceDragAndDeliverWithoutChangingSave() {
        let gold = app.buttons["gold"].label
        let startingEnergy = app.buttons["stamina"].label
        app.buttons["profile-menu"].tap()
        let replay = app.buttons["replayTutorial"]
        let account = app.scrollViews.firstMatch
        for _ in 0..<3 where !replay.isHittable { account.swipeUp() }
        XCTAssertTrue(replay.isHittable)
        replay.tap()
        let start = app.buttons["tutorialStart"]
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        shot("tutorial-welcome")
        start.tap()
        let field = app.buttons["producer1"]
        XCTAssertTrue(field.isHittable)
        shot("tutorial-produce")
        field.tap()
        field.tap()

        let wheat = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-' AND label == %@", "Buğday başağı"))
        XCTAssertEqual(wheat.count, 2)
        shot("tutorial-merge")
        wheat.element(boundBy: 0).press(forDuration: 0.1, thenDragTo: wheat.element(boundBy: 1))
        let order = app.buttons["order-quest25"]
        XCTAssertTrue(order.waitForExistence(timeout: 5))
        XCTAssertTrue(order.label.contains("Hazır"))
        shot("tutorial-deliver")
        order.tap()
        let celebration = app.buttons["dismissReward"]
        XCTAssertTrue(celebration.waitForExistence(timeout: 10))
        celebration.tap()
        let finish = app.buttons["tutorialFinish"]
        XCTAssertTrue(finish.waitForExistence(timeout: 5))
        finish.tap()
        XCTAssertEqual(app.buttons["gold"].label, gold)
        XCTAssertEqual(app.buttons["stamina"].label, startingEnergy)
    }

    func testReadyOrderProductDoubleTapDeliversOnce(){
        app.buttons["producer1"].tap()
        app.buttons["producer1"].tap()
        let wheat = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-' AND label == %@", "Buğday başağı"))
        XCTAssertEqual(wheat.count, 2)
        wheat.element(boundBy: 0).press(forDuration: 0.1, thenDragTo: wheat.element(boundBy: 1))
        let readyCell = app.descendants(matching: .any).matching(NSPredicate(format: "identifier BEGINSWITH 'ready-order-cell-'")).firstMatch
        XCTAssertTrue(readyCell.waitForExistence(timeout: 5))
        let readyCellID = readyCell.identifier
        let readyIndex = Int(readyCellID.split(separator: "-").last!)!
        let order = app.buttons["order-quest25"]
        XCTAssertTrue(order.label.contains("Hazır"))
        let gold = app.buttons["gold"]
        let startingGold = Int(gold.label)!
        order.coordinate(withNormalizedOffset: CGVector(dx: 0.26, dy: 0.42)).doubleTap()
        let rewarded = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in gold.label == String(startingGold + 60) }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [rewarded], timeout: 4), .completed, "Balance: \(gold.label)")
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"ready-order-cell-\(readyIndex)").firstMatch.exists)
        XCTAssertFalse(app.buttons["closePage"].exists)
        XCTAssertTrue(app.buttons["dismissReward"].waitForExistence(timeout: 8))
        shot("level-celebration-after-order")
        app.buttons["dismissReward"].tap()
    }
    func testUpperTierChainHasExplicitUnlockAndFinalFeedback(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        cell(1).tap();cell(3).tap()
        XCTAssertTrue(app.buttons["unlock-item27"].waitForExistence(timeout:5))
        app.buttons["unlock-item27"].tap();app.buttons["closePage"].tap();cell(3).tap()
        XCTAssertEqual(cell(3).label,"Tahıl çuvalı")
        cell(2).tap();cell(17).tap();cell(4).tap()
        XCTAssertEqual(cell(4).label,"Tahıl çuvalı")
        cell(3).tap()
        XCTAssertTrue(app.buttons["unlock-item49"].waitForExistence(timeout:5))
        app.buttons["unlock-item49"].tap();app.buttons["closePage"].tap();cell(3).tap()
        XCTAssertEqual(cell(3).label,"Buğday arabası")
        shot("upper-tier-chain-verified")
    }
    func testAchievementGiftAndPowerThreshold(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        app.buttons["tab-cities"].tap();app.buttons["achievement-achievement1"].tap()
        XCTAssertTrue(app.buttons["claimAchievement"].waitForExistence(timeout:5))
        app.buttons["claimAchievement"].tap(withNumberOfTaps:2,numberOfTouches:1)
        XCTAssertFalse(app.buttons["claimAchievement"].exists)
        shot("achievement-reward-claimed")
        app.buttons["returnToRoute"].tap();app.buttons["map-city1"].tap();energy("111")
        app.buttons["producer1"].press(forDuration:0.6)
        XCTAssertTrue(app.otherElements["producerPowerMenu"].waitForExistence(timeout:5))
        XCTAssertFalse(app.buttons["closePage"].exists)
        app.buttons["powerProductDetails"].tap()
        app.buttons["unlock-item27"].tap();app.buttons["unlock-item49"].tap();app.buttons["closePage"].tap()
        app.buttons["producer1"].press(forDuration:0.6);app.buttons["power-4"].tap()
        app.buttons["producer1"].tap();energy("103");XCTAssertEqual(cells(named:"Tahıl çuvalı").count,1)
        app.buttons["producer1"].tap();energy("95");XCTAssertEqual(cells(named:"Tahıl çuvalı").count,2)
        app.buttons["producer1"].tap();energy("94");XCTAssertEqual(cells(named:"Buğday başağı").count,5)
        XCTAssertTrue(app.buttons["producer1"].label.contains("4x seçili, 1x etkin"))
        shot("power-threshold-fallback")
    }
    func testGemCapacityPurchase(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:10))
        app.buttons["stamina"].tap();app.buttons["upgradeEnergyCapacity"].tap();app.buttons["closePage"].tap()
        energy("111");XCTAssertTrue(app.buttons["gems"].label.contains("2"))
        shot("gem-energy-capacity")
    }
    func testAchievementRouteRestoresScrollPosition(){
        app.buttons["tab-cities"].tap();app.buttons["jump-city3"].tap()
        let y=app.buttons["achievement-achievement10"].frame.minY
        app.buttons["achievement-achievement10"].tap()
        XCTAssertTrue(app.buttons["returnToRoute"].waitForExistence(timeout:5))
        app.buttons["returnToRoute"].tap()
        XCTAssertTrue(app.buttons["map-city3"].waitForExistence(timeout:5))
        let settled=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in abs(self.app.buttons["achievement-achievement10"].frame.minY-y)<1 },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[settled],timeout:5),.completed)
        shot("achievement-route-restored")
    }
    func testProducerPowerMenuIsLocalAndPerProducer(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:10))
        app.buttons["stamina"].tap();app.buttons["upgradeEnergyCapacity"].tap();app.buttons["closePage"].tap()
        app.buttons["producer6"].press(forDuration:0.6)
        let menu=app.otherElements["producerPowerMenu"]
        XCTAssertTrue(menu.waitForExistence(timeout:5));XCTAssertLessThan(menu.frame.width,app.frame.width*0.4)
        XCTAssertFalse(app.buttons["closePage"].exists)
        shot("anchored-producer-power-menu")
        app.buttons["power-2"].tap();XCTAssertFalse(menu.exists)
        XCTAssertTrue(app.buttons["producer1"].label.contains("1x seçili"))
        app.buttons["producer6"].tap();energy("109");XCTAssertEqual(cells(named:"Krema").count,3)
        app.buttons["producer6"].press(forDuration:0.6)
        app.coordinate(withNormalizedOffset:CGVector(dx:0.02,dy:0.85)).tap()
        XCTAssertFalse(menu.exists)
    }
    func testRapidProducerTapsAndCooldown(){
        for _ in 0..<2 {app.buttons["producer1"].tap(withNumberOfTaps:10,numberOfTouches:1)};energy("80")
        app.buttons["producer1"].tap(withNumberOfTaps:10,numberOfTouches:1);energy("70")
        app.buttons["producer1"].tap();energy("70");XCTAssertEqual(cells(named:"Buğday başağı").count,30);XCTAssertEqual(cells(named:"Boş hücre").count,24);shot("rn-rapid-input")
    }
    func testFullScreenPagesAndStorage(){
        app.buttons["producer1"].tap();let index=cells(named:"Buğday başağı")[0];cell(index).press(forDuration:0.6)
        XCTAssertTrue(app.buttons["storeSelected"].waitForExistence(timeout:5));app.buttons["storeSelected"].tap();XCTAssertEqual(cell(index).label,"Boş hücre")
        for tab in ["collection","cities","storage","market"] {
            app.buttons["tab-"+tab].tap();XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5));XCTAssertLessThan(app.buttons["closePage"].frame.midY,app.frame.height*0.2);XCTAssertGreaterThan(app.scrollViews.firstMatch.frame.height,app.frame.height*0.6);shot("rn-"+tab);app.buttons["closePage"].tap()
        }
        app.buttons["tab-storage"].tap();app.buttons["storage-0"].tap();app.buttons["closePage"].tap();XCTAssertEqual(cells(named:"Buğday başağı").count,1)
    }
    func testUnifiedParchmentPageGeometry(){
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        var header:CGRect? = nil
        for tab in ["collection","storage","market","cities"] {
            app.buttons["tab-"+tab].tap()
            let close=app.buttons["closePage"]
            XCTAssertTrue(close.waitForExistence(timeout:5))
            if let reference=header {
                XCTAssertEqual(close.frame.minX,reference.minX,accuracy:0.5)
                XCTAssertEqual(close.frame.minY,reference.minY,accuracy:0.5)
            } else {header=close.frame}
            let body=app.descendants(matching:.any).matching(identifier:"pageContent").firstMatch.frame
            XCTAssertGreaterThanOrEqual(body.minX,app.frame.minX+(tab == "cities" ? 8 : 25))
            XCTAssertLessThanOrEqual(body.maxX,app.frame.maxX-(tab == "cities" ? 8 : 25))
            XCTAssertLessThan(body.maxY,app.frame.maxY-35)
            shot("unified-"+tab)
            if tab == "cities" {
                let route=app.descendants(matching:.any).matching(identifier:"cityRouteScroll").firstMatch.frame
                XCTAssertGreaterThanOrEqual(route.minX,body.minX)
                XCTAssertLessThanOrEqual(route.maxX,body.maxX)
                XCTAssertLessThanOrEqual(route.maxY,body.maxY-1)
                app.buttons["achievement-achievement3"].tap()
                XCTAssertTrue(app.buttons["returnToRoute"].waitForExistence(timeout:5))
                XCTAssertEqual(app.buttons["closePage"].frame.minY,header!.minY,accuracy:0.5)
                shot("unified-achievement")
                app.buttons["returnToRoute"].tap()
            }
            app.buttons["closePage"].tap()
        }
    }
    func testColdLaunchReachesBoardWithoutSplashStall(){
        app.terminate();app.launch()
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        XCTAssertFalse(app.otherElements["launchScreen"].exists)
        XCTAssertTrue(app.buttons["producer1"].isHittable)
        shot("skara-cold-launch")
    }
    func testLoadingAndProducerConceptScreens(){
        app.open(URL(string:"masterland://loading-review")!)
        XCTAssertTrue(app.buttons["continueLoadingReview"].waitForExistence(timeout:10));shot("skara-loading-live")
        app.buttons["continueLoadingReview"].tap()
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
        app.buttons["producer1"].press(forDuration:0.6);app.buttons["powerProductDetails"].tap()
        XCTAssertTrue(app.buttons["unlock-item27"].waitForExistence(timeout:5));shot("skara-producer-live")
        app.buttons["unlock-item27"].tap();XCTAssertTrue(app.buttons["unlock-item49"].waitForExistence(timeout:5))
        app.buttons["closePage"].tap();app.buttons["tab-collection"].tap();shot("skara-collection-live")
    }
    func testGeometryAndScrollableOrders(){
        XCTAssertFalse(app.buttons["producerRailPrev"].exists)
        XCTAssertFalse(app.buttons["producerRailNext"].exists)
        app.buttons["allOrders"].tap();XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5));app.buttons["closePage"].tap()
        let first=cell(0).frame,last=cell(53).frame
        XCTAssertEqual(first.width,last.width,accuracy:0.5);XCTAssertEqual(first.height,last.height,accuracy:0.5);XCTAssertLessThan(last.maxY,app.buttons["tab-board"].frame.minY)
        let a=app.buttons["order-quest25"].frame,b=app.buttons["order-city1-repeat-0-0"].frame;XCTAssertEqual(a.width,b.width,accuracy:0.5)
        let end=app.buttons["order-city1-repeat-0-4"];for _ in 0..<3 where !end.isHittable {app.scrollViews.allElementsBoundByIndex.first(where:{$0.frame.minY<=a.midY && $0.frame.maxY>=a.midY})!.swipeLeft()};XCTAssertTrue(end.isHittable);shot("rn-geometry")
    }
    func testBackgroundAndNormalSaveReload(){
        app.launch();XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:20))
        let gold=app.buttons["gold"].label,gems=app.buttons["gems"].label,profile=app.buttons["profile-menu"].label
        XCUIDevice.shared.press(.home);app.activate();XCTAssertEqual(app.buttons["gold"].label,gold)
        app.terminate();app.launch();XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:20));XCTAssertEqual(app.buttons["gold"].label,gold);XCTAssertEqual(app.buttons["gems"].label,gems);XCTAssertEqual(app.buttons["profile-menu"].label,profile);shot("rn-normal-save")
    }
    func testVisualMeasurements() throws {
        app.open(URL(string:"masterland://review")!)
        XCTAssertTrue(app.buttons["order-quest26"].waitForExistence(timeout:10))
        func rect(_ e:XCUIElement)->[String:Double] {let r=e.frame;return ["x":r.minX,"y":r.minY,"width":r.width,"height":r.height]}
        var values:[String:Any] = ["screen":rect(app),"scale":UIScreen.main.scale]
        for id in ["profile","stamina","gold","gems","profile-menu","producer1","producer5","producer8","producer6","producer7","tab-board","tab-collection","tab-cities","tab-storage","tab-market","order-quest26"] {values[id]=rect(app.buttons[id])}
        let cellFrames=(0..<54).map {cell($0).frame}
        values["cells"]=cellFrames.map { ["x":$0.minX,"y":$0.minY,"width":$0.width,"height":$0.height] }
        let data=try JSONSerialization.data(withJSONObject:values,options:[.prettyPrinted,.sortedKeys])
        let attachment=XCTAttachment(data:data,uniformTypeIdentifier:"public.json");attachment.name="visual-measurements.json";attachment.lifetime = .keepAlways;add(attachment)
        shot("masterland-v11-measured")
        for frame in cellFrames { XCTAssertEqual(frame.height,cellFrames[0].height,accuracy:0.5); XCTAssertEqual(frame.width,cellFrames[0].width,accuracy:0.5) }
        XCTAssertEqual(cell(0).frame.width,cell(53).frame.width,accuracy:0.5)
        XCTAssertEqual(cell(0).frame.height,cell(53).frame.height,accuracy:0.5)
        XCTAssertGreaterThanOrEqual(cell(0).frame.width,44)
        XCTAssertGreaterThanOrEqual(cell(0).frame.height,44)
    }

    func testSoundSettingDoesNotResetBoard(){
        app.buttons["producer1"].tap();energy("99")
        app.buttons["profile-menu"].tap();XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch.waitForExistence(timeout:5));app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch.tap();app.buttons["closePage"].tap()
        XCTAssertEqual(cells(named:"Buğday başağı").count,1);energy("99")
        app.buttons["profile-menu"].tap();app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch.tap();app.buttons["closePage"].tap()
        app.buttons["producer1"].tap();energy("98");mergePair("Buğday başağı");XCTAssertEqual(cells(named:"Buğday demeti").count,1);shot("sound-settings-preserve-board")
    }

    func milestone() {
        app.open(URL(string:"masterland://milestone-review")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:10))
    }
    func testMilestoneEnergyAndGuide() {
        milestone(); energy("90")
        app.buttons["testEnergyFill"].tap(); energy("100")
        app.buttons["stamina"].tap()
        XCTAssertTrue(app.buttons["upgradeEnergyCapacity"].waitForExistence(timeout:5))
        app.buttons["upgradeEnergyCapacity"].tap(); app.buttons["closePage"].tap(); energy("125")
        XCTAssertTrue(app.buttons["gems"].label.contains("9"))
        // Ready cards sort first; reveal the incomplete orders at the end of the rail.
        app.scrollViews.allElementsBoundByIndex.first(where: { $0.frame.height < 100 && $0.frame.minY > 100 })!.swipeLeft()
        let missing=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'order-' AND NOT label CONTAINS 'Hazır'" )).firstMatch
        if missing.exists { missing.tap() }
        else { app.buttons["tab-orders"].tap() }
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"orderGuide").firstMatch.waitForExistence(timeout:5))
        shot("milestone-order-production-guide")
    }
    func testMilestoneCityRoundTrip() {
        milestone()
        app.buttons["tab-cities"].tap(); app.buttons["jump-city2"].tap()
        XCTAssertTrue(app.buttons["jump-city2"].isSelected)
        XCTAssertTrue(app.buttons["travelCity"].label.contains("6000"))
        app.buttons["travelCity"].tap()
        XCTAssertTrue(app.buttons["producer10"].waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["gold"].label.contains("2.000"))
        app.buttons["producer10"].tap(); XCTAssertEqual(cells(named:"Vanilyalı bisküvi").count,1)
        shot("milestone-haven-board")
        app.buttons["tab-collection"].tap();shot("milestone-haven-collection");app.buttons["closePage"].tap()
        app.buttons["tab-cities"].tap();app.buttons["jump-city1"].tap();app.buttons["travelCity"].tap()
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:5));XCTAssertEqual(cell(0).label,"Buğday başağı")
        app.buttons["tab-cities"].tap();app.buttons["jump-city2"].tap();app.buttons["travelCity"].tap()
        XCTAssertEqual(cells(named:"Vanilyalı bisküvi").count,1)
        XCTAssertTrue(app.buttons["gold"].label.contains("2.005"))
    }
    func testAchievementRewardCelebrationIsDismissible() {
        app.open(URL(string: "masterland://review")!)
        let hud = app.buttons["cityAchievementsHUD"]
        XCTAssertTrue(hud.waitForExistence(timeout: 10))
        hud.tap()
        let achievement = app.buttons["achievement-achievement1"]
        XCTAssertTrue(achievement.waitForExistence(timeout: 5))
        achievement.tap()
        let claim = app.buttons["claimAchievement"]
        XCTAssertTrue(claim.waitForExistence(timeout: 5))
        XCTAssertTrue(claim.isEnabled)
        claim.tap()
        let dismiss = app.buttons["dismissReward"]
        XCTAssertTrue(dismiss.waitForExistence(timeout: 5))
        XCTAssertTrue(dismiss.isHittable)
        shot("achievement-celebration-duo")
        dismiss.tap()
        XCTAssertFalse(dismiss.exists)
    }

    func testMilestoneCelebrationAndCollection() {
        app.buttons["producer1"].tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"rewardCelebration").firstMatch.waitForExistence(timeout:5))
        shot("milestone-discovery-notice")
        app.buttons["producer1"].tap()
        let wheat = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-' AND label == %@", "Buğday başağı"))
        XCTAssertEqual(wheat.count, 2)
        wheat.element(boundBy: 0).press(forDuration: 0.1, thenDragTo: wheat.element(boundBy: 1))
        app.buttons["order-quest25"].tap()
        XCTAssertTrue(app.buttons["dismissReward"].waitForExistence(timeout:8))
        shot("milestone-level-celebration");app.buttons["dismissReward"].tap()
        XCTAssertTrue(app.buttons["producer1"].isHittable)
        app.buttons["tab-collection"].tap();shot("milestone-expanded-collection")
    }
    func testMilestoneStoreKitPurchase() throws {
        app.terminate()
        let session=try SKTestSession(configurationFileNamed:"Masterland")
        session.disableDialogs=true;session.clearTransactions()
        milestone();app.buttons["tab-market"].tap()
        app.buttons["market-gems"].tap()
        let buy=app.buttons["com.erditaskin.masterland.gems100"]
        XCTAssertTrue(buy.waitForExistence(timeout:10))
        let loaded=XCTNSPredicateExpectation(predicate:NSPredicate {_,_ in buy.label.contains("Test satın al")},object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[loaded],timeout:15),.completed)
        buy.tap()
        let credited=app.buttons["dismissReward"].waitForExistence(timeout:30)
        shot("milestone-storekit-result")
        XCTAssertTrue(credited,app.debugDescription)
        shot("milestone-storekit-credited");app.buttons["dismissReward"].tap()
        XCTAssertTrue(app.buttons["gems"].label.contains("112"))
    }

    func testMilestoneMarketExchangesAndAchievement() {
        milestone();app.buttons["tab-market"].tap()
        app.buttons["market-energy"].tap()
        app.buttons["exchange-energy25"].tap();energy("115");XCTAssertTrue(app.buttons["gems"].label.contains("7"))
        app.buttons["exchange-gold500"].tap();XCTAssertTrue(app.buttons["gold"].label.contains("8.500"));XCTAssertTrue(app.buttons["gems"].label.contains("2"))
        XCTAssertFalse(app.buttons["exchange-energy100"].exists)
        shot("milestone-game-market")
        app.buttons["closePage"].tap();app.buttons["cityAchievementsHUD"].tap();app.buttons["achievement-achievement1"].tap()
        app.buttons["claimAchievement"].tap();XCTAssertTrue(app.buttons["dismissReward"].waitForExistence(timeout:5));shot("milestone-custom-achievement")
        app.buttons["dismissReward"].tap();XCTAssertFalse(app.buttons["claimAchievement"].isEnabled)
    }

    func testProductionReleasePolicy() {
        XCTAssertFalse(app.buttons["testEnergyFill"].exists)
        XCTAssertFalse(app.buttons["testGoldAdd"].exists)
        XCTAssertFalse(app.buttons["testGemsAdd"].exists)
        XCTAssertFalse(app.buttons["testLevelUp"].exists)
        app.buttons["producer1"].tap()
        let before=app.buttons["stamina"].label
        app.open(URL(string:"masterland://qa-reset")!)
        XCTAssertEqual(app.buttons["stamina"].label,before)
        app.open(URL(string:"masterland://milestone-review")!)
        XCTAssertEqual(app.buttons["stamina"].label,before)
        shot("production-board-no-test-controls")
        app.buttons["tab-market"].tap()
        app.buttons["market-gems"].tap()
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gems100"].exists)
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gold2500"].exists)
        XCTAssertTrue(app.staticTexts["Elmas paketleri yakında."].exists)
        shot("production-market-real-purchases-disabled")
        app.buttons["tab-board"].tap()
        app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.buttons["signInGoogle"].waitForExistence(timeout:10))
        XCTAssertFalse(app.buttons["signInFacebook"].exists)
        XCTAssertFalse(app.staticTexts["Facebook girişi yakında."].exists)
        shot("production-sign-in-without-facebook")
    }

    func testVerifiedTestFlightReleasePolicy() {
        for id in ["testEnergyFill","testGoldAdd","testGemsAdd","testLevelUp"] {XCTAssertFalse(app.buttons[id].exists)}
        let expected=String(Int(app.buttons["stamina"].label)!-1)
        app.buttons["producer1"].tap()
        let produced=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["stamina"].label == expected },object:nil)
        XCTAssertEqual(XCTWaiter.wait(for:[produced],timeout:10),.completed)
        let before=app.buttons["stamina"].label
        app.open(URL(string:"masterland://qa-reset")!)
        XCTAssertEqual(app.buttons["stamina"].label,before)
        app.open(URL(string:"masterland://milestone-review")!)
        XCTAssertEqual(app.buttons["stamina"].label,before)
        shot("testflight-vps-board-no-test-controls")
        app.buttons["tab-market"].tap()
        app.buttons["market-gems"].tap()
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gems100"].exists)
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gold2500"].exists)
        XCTAssertTrue(app.staticTexts["Elmas paketleri yakında."].exists)
        shot("testflight-vps-real-purchases-disabled")
        app.buttons["tab-board"].tap();app.buttons["profile-menu"].tap()
        XCTAssertTrue(app.buttons["signInGoogle"].waitForExistence(timeout:10))
        XCTAssertFalse(app.buttons["signInFacebook"].exists)
        shot("testflight-vps-apple-google-sign-in")
    }

    func testTestFlightBetaPurchasePolicy() {
        XCTAssertTrue(app.buttons["testEnergyFill"].exists)
        let before=app.buttons["profile-menu"].label
        app.open(URL(string:"masterland://milestone-review")!)
        XCTAssertEqual(app.buttons["profile-menu"].label,before)
        app.buttons["testEnergyFill"].tap();energy("100")
        app.buttons["tab-market"].tap()
        app.buttons["market-gems"].tap()
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gems100"].exists)
        XCTAssertFalse(app.buttons["com.erditaskin.masterland.gold2500"].exists)
        XCTAssertTrue(app.staticTexts["Elmas paketleri yakında."].exists)
        shot("testflight-beta-purchases-disabled")
    }

}


// Separate read-only reference entry; never runs game-store or account actions.
final class MasterlandReferenceTests:XCTestCase {
    let app=XCUIApplication(bundleIdentifier:"com.erditaskin.masterland")
    override func setUpWithError() throws {
        continueAfterFailure=false
        app.terminate()
        app.launchArguments=["-AppleLanguages","(tr)","-AppleLocale","tr_TR"]
        app.launch()
    }
    func testCaptureDeviceDesignReferences() {
        let ids=[
            "city1-account-deletion",
            "city1-account-guest",
            "city1-account-registered",
            "city1-achievement",
            "city1-achievements",
            "city1-board",
            "city1-cities",
            "city1-cloud-choice",
            "city1-collection",
            "city1-collection-chain",
            "city1-energy",
            "city1-item",
            "city1-market",
            "city1-order-guide",
            "city1-orders",
            "city1-producer-cooldown",
            "city1-storage",
            "city1-storage-board-full",
            "city2-board",
            "city2-cities",
            "city3-board",
            "city3-cities",
            "city4-board",
            "city4-cities",
            "city5-board",
            "city5-cities"]
        XCTAssertEqual(app.frame.width,402,accuracy:0.01)
        XCTAssertEqual(app.frame.height,874,accuracy:0.01)
        for id in ids {
            app.open(URL(string:"masterland://design-reference/"+id)!)
            let marker=app.descendants(matching:.any).matching(identifier:"referenceReady").firstMatch
            let ready=XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in marker.exists && marker.label == id },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:20),.completed,"Unsettled reference: "+id)
            let attachment=XCTAttachment(screenshot:app.screenshot())
            attachment.name="reference-"+id;attachment.lifetime = .keepAlways;add(attachment)
        }
    }
}

final class MasterlandPresentationTests:XCTestCase {
    let app = XCUIApplication(bundleIdentifier:"com.erditaskin.masterland")
    override func setUpWithError() throws {
        continueAfterFailure = false
        app.terminate()
        app.launchArguments = ["-AppleLanguages", "(tr)", "-AppleLocale", "tr_TR"]
        app.launch()
    }
    func capture(_ name:String) {
        let image = XCTAttachment(screenshot:app.screenshot())
        image.name = "presentation-" + name
        image.lifetime = .keepAlways
        add(image)
    }
    func testPhysicalReleaseNavigationSmoke() {
        let board = app.descendants(matching: .any).matching(identifier: "mergeBoard").firstMatch
        XCTAssertTrue(board.waitForExistence(timeout: 25))
        for route in ["tab-collection", "tab-cities", "tab-market", "allOrders", "profile-menu"] {
            let entry = app.buttons[route]
            XCTAssertTrue(entry.isHittable, route)
            entry.tap()
            let close = app.buttons["closePage"]
            XCTAssertTrue(close.waitForExistence(timeout: 8), route)
            close.tap()
            XCTAssertTrue(board.waitForExistence(timeout: 8), route)
        }
        let first = app.buttons["cell-0"], last = app.buttons["cell-53"]
        XCTAssertTrue(first.isHittable && last.isHittable)
    }
    func testMarketGemOffersShowTheirPrice() {
        app.open(URL(string: "masterland://presentation-review/market")!)
        let energy = app.buttons["exchange-energy25"]
        let gold = app.buttons["exchange-gold500"]
        let exchanges = app.buttons["market-energy"]
        XCTAssertTrue(exchanges.waitForExistence(timeout: 20))
        XCTAssertFalse(energy.exists)
        XCTAssertLessThan(app.buttons["market-gems"].frame.midX, exchanges.frame.midX)
        exchanges.tap()
        XCTAssertTrue(energy.waitForExistence(timeout: 20))
        XCTAssertTrue(gold.exists)
        let labels = ["5 elmasla satın al", "Buy for 5 gems"]
        XCTAssertTrue(labels.contains(energy.label), energy.label)
        XCTAssertTrue(labels.contains(gold.label), gold.label)
        let wallet = app.buttons["gems"]
        let before = wallet.label
        gold.tap()
        XCTAssertNotEqual(wallet.label, before)
    }

    func testConnectedActionsKeepTheirGameState() {
        app.open(URL(string:"masterland://presentation-review/storage")!)
        XCTAssertTrue(app.buttons["storage-1"].waitForExistence(timeout:30))
        app.buttons["storage-1"].tap()
        app.buttons["restoreSelected"].tap()
        XCTAssertFalse(app.buttons["restoreSelected"].exists)
        app.buttons["tab-board"].tap()
        let board = app.otherElements["mergeBoard"]
        XCTAssertTrue(board.waitForExistence(timeout:5))
        XCTAssertTrue(app.buttons["producer1"].exists)
        app.buttons["producer1"].tap()
        XCTAssertTrue(app.buttons["stamina"].label.contains("74"))
        capture("city1-all-producers-owned-after-produce")
        app.buttons["tab-market"].tap()
        app.buttons["market-energy"].tap()
        XCTAssertTrue(app.buttons["exchange-energy25"].waitForExistence(timeout:5))
        app.buttons["exchange-energy25"].tap()
        XCTAssertTrue(app.buttons["stamina"].label.contains("99"))
        XCTAssertTrue(app.buttons["gems"].label.contains("19"))
        app.buttons["closePage"].tap()
        app.buttons["profile-menu"].tap()
        let sound = app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch
        XCTAssertTrue(sound.waitForExistence(timeout:5))
        let before = sound.value as? String
        sound.tap()
        XCTAssertNotEqual(sound.value as? String,before)
    }
    func testLivePagesAtReferenceFixture() {
        captureViews(["collection", "storage", "storage-board-full", "market", "board", "cities", "account-guest", "account-registered", "collection-chain", "item", "producer-cooldown", "orders", "order-guide", "achievements", "achievement", "cloud-choice", "account-deletion", "energy"])
    }
    func testReadableAccountFailureAndDeletionAction() {
        app.open(URL(string:"masterland://presentation-review/account-error")!)
        let status = app.staticTexts["accountConnectionStatus"]
        XCTAssertTrue(status.waitForExistence(timeout:30))
        XCTAssertTrue(status.isHittable)
        app.open(URL(string:"masterland://presentation-review/account-deletion")!)
        let warning = app.staticTexts["deletionWarning"]
        XCTAssertTrue(warning.waitForExistence(timeout:10))
        XCTAssertTrue(warning.label.contains("geri alınamaz"))
        let deletion = app.buttons["confirmAccountDeletion"]
        XCTAssertFalse(deletion.isEnabled)
        XCTAssertFalse(app.descendants(matching:.any).matching(identifier:"confirmAccountDeletionConsent").firstMatch.exists)
    }
    func testApprovedSixColumnBoard() {
        app.open(URL(string:"masterland://presentation-review/board")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:30))
        func cellFrame(_ index:Int)->CGRect {
            app.descendants(matching:.any).matching(identifier:"cell-\(index)").firstMatch.frame
        }
        let first = cellFrame(0)
        for index in 0..<54 {
            let f = cellFrame(index)
            XCTAssertEqual(f.width,first.width,accuracy:0.34)
            XCTAssertEqual(f.height,first.height,accuracy:0.34)
        }
        XCTAssertEqual(cellFrame(5).minY,first.minY,accuracy:0.01)
        XCTAssertEqual(cellFrame(6).minX,first.minX,accuracy:0.01)
        XCTAssertEqual(cellFrame(6).minY,first.maxY,accuracy:0.01)
        XCTAssertFalse(app.buttons["cell-54"].exists)
        let board = app.otherElements["mergeBoard"].frame
        XCTAssertLessThan(board.minX,34)
        XCTAssertLessThan(app.frame.maxX-board.maxX,34)
        XCTAssertLessThan(board.maxY,app.buttons["tab-board"].frame.minY)
        XCTAssertLessThan(app.buttons["producer1"].frame.maxY,board.minY)
        let navigationClearance = app.frame.maxY - app.buttons["tab-board"].frame.maxY
        XCTAssertEqual(navigationClearance, 40.0 / 3, accuracy: 1)
        capture("city1-six-column-board")
    }
    func testBoardPixelCandidate() { captureViews(["board"]) }
    func testBoardHasNoTestControls() {
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:20))
        for identifier in ["testEnergyFill", "testGoldAdd", "testGemsAdd", "testLevelUp"] {
            XCTAssertFalse(app.buttons[identifier].exists)
        }
    }
    func testBelenyakaMultiProductOrdersAndPageBackdrop() {
        app.open(URL(string:"masterland://presentation-review/board-mixed")!)
        let one = app.buttons["order-presentation-rail-0"]
        let two = app.buttons["order-presentation-rail-1"]
        let three = app.buttons["order-presentation-rail-2"]
        XCTAssertTrue(three.waitForExistence(timeout:20))
        XCTAssertTrue(two.label.contains("Elma"))
        XCTAssertTrue(three.label.contains("Süt"))
        XCTAssertTrue(three.label.contains("Ekmek"))
        XCTAssertEqual(two.frame.width / one.frame.width,1.25,accuracy:0.02)
        XCTAssertEqual(three.frame.width / one.frame.width,1.5,accuracy:0.02)
        XCTAssertLessThanOrEqual(three.frame.maxX,app.frame.maxX)
        capture("city1-multi-product-order-rail")
        app.buttons["allOrders"].tap()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:10))
        XCTAssertTrue(app.staticTexts["İlan 2"].waitForExistence(timeout:5))
        XCTAssertFalse(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "city1-repeat-")).firstMatch.exists)
        capture("city1-all-orders-same-backdrop")
    }

    func testBelenyakaDragWithoutSelection() {
        app.open(URL(string:"masterland://presentation-review/board")!)
        XCTAssertTrue(app.buttons["producer1"].waitForExistence(timeout:20))
        let from = app.buttons["cell-0"]
        let to = app.buttons["cell-23"]
        XCTAssertEqual(from.label,"Buğday başağı")
        XCTAssertEqual(to.label,"Buğday başağı")
        from.press(forDuration:0.1,thenDragTo:to)
        XCTAssertEqual(from.label,"Boş hücre")
        XCTAssertEqual(to.label,"Buğday demeti")
    }

    private func checkBoardStandard(_ view:String, readyOrder:String, readyCells:[Int], partialCell:Int?,
                                    from:Int, to:Int, blocked:Int, mergedLabel:String) {
        app.open(URL(string:"masterland://presentation-review/\(view)")!)
        let matching = app.descendants(matching:.any)
        let hint = matching.matching(identifier:"idleMergeMotion").firstMatch
        let order = app.buttons["order-\(readyOrder)"]
        XCTAssertTrue(order.waitForExistence(timeout:20))
        XCTAssertTrue(order.label.contains("Hazır"))
        XCTAssertEqual(order.frame.minX, matching.matching(identifier:"orderRail").firstMatch.frame.minX, accuracy:1)
        for index in readyCells {
            XCTAssertTrue(matching.matching(identifier:"ready-order-cell-\(index)").firstMatch.exists)
        }
        if let partialCell {
            XCTAssertTrue(matching.matching(identifier:"partial-order-cell-\(partialCell)").firstMatch.exists)
        }
        XCTAssertTrue(hint.waitForExistence(timeout:5))
        capture(view + "-idle-and-order-states")
        let source = app.buttons["cell-\(from)"]
        let target = app.buttons["cell-\(to)"]
        let wrong = app.buttons["cell-\(blocked)"]
        let original = source.label
        let unchanged = wrong.label
        source.tap()
        XCTAssertEqual(source.value as? String,"Seçili")
        XCTAssertFalse(hint.exists)
        let empty = app.buttons["cell-2"]
        XCTAssertEqual(empty.label,"Boş hücre")
        source.press(forDuration:0.1,thenDragTo:empty)
        XCTAssertEqual(source.label,"Boş hücre")
        XCTAssertEqual(empty.label,original)
        empty.press(forDuration:0.1,thenDragTo:source)
        XCTAssertEqual(empty.label,"Boş hücre")
        source.press(forDuration:0.1,thenDragTo:wrong)
        XCTAssertEqual(source.label,original)
        XCTAssertEqual(wrong.label,unchanged)
        source.press(forDuration:0.1,thenDragTo:target)
        XCTAssertEqual(source.label,"Boş hücre")
        XCTAssertEqual(target.label,mergedLabel)
    }

    func testBelenyakaBoardStandardParity() {
        checkBoardStandard("board-mixed", readyOrder:"presentation-rail-0", readyCells:[0,5,14,23,34,46],
                           partialCell:18, from:0, to:23, blocked:5, mergedLabel:"Buğday demeti")
    }

    func testBadincaBoardStandardParity() {
        checkBoardStandard("badinca", readyOrder:"quest100", readyCells:[39],
                           partialCell:nil, from:6, to:7, blocked:0, mergedLabel:"Pembe pasta")
    }

    func testYalikoruBoardStandardParity() {
        checkBoardStandard("yalikoru", readyOrder:"city3-repeat-0-0", readyCells:[0,5,6,9,14,19,20,28,33,35,36,48,51],
                           partialCell:23, from:19, to:20, blocked:0, mergedLabel:"Olta kancası")
    }

    func testDemirdereAndIpekyoluStandardPreview() {
        let scenarios = [
            ("demirdere", "city4", "Demirdere", 18, "Bakır cevheri", "profession8"),
            ("ipekyolu", "city5", "İpekyolu", 23, "Keten demeti", "profession10"),
        ]
        let elements = app.descendants(matching:.any)
        for (view, cityID, city, first, merged, profession) in scenarios {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            let start = app.buttons["producer\(first)"]
            let last = app.buttons["producer\(first+4)"]
            XCTAssertTrue(start.waitForExistence(timeout:20))
            for index in first...(first+4) {
                XCTAssertTrue(app.buttons["producer\(index)"].isHittable)
            }
            XCTAssertTrue(elements.matching(identifier:"producer-clock-producer\(first+4)").firstMatch.exists)
            XCTAssertEqual((start.frame.minX + last.frame.maxX) / 2, app.frame.midX, accuracy:1)
            XCTAssertTrue(app.buttons["cell-53"].exists)
            XCTAssertFalse(app.buttons["cell-54"].exists)
            let board = elements.matching(identifier:"mergeBoard").firstMatch
            let middleTab = app.buttons["tab-cities"]
            XCTAssertEqual(middleTab.frame.midX, app.frame.midX, accuracy:1)
            XCTAssertLessThan(board.frame.maxY, middleTab.frame.minY)
            let orders = (0..<3).map { app.buttons["order-\(cityID)-repeat-0-\($0)"] }
            XCTAssertTrue(orders[0].label.contains("Hazır"))
            XCTAssertTrue(orders[1].label.contains("Hazır"))
            XCTAssertEqual(orders[1].frame.width / orders[0].frame.width, 1.25, accuracy:0.02)
            XCTAssertEqual(orders[2].frame.width / orders[0].frame.width, 1.5, accuracy:0.02)
            XCTAssertTrue(elements.matching(identifier:"ready-order-cell-0").firstMatch.exists)
            XCTAssertTrue(elements.matching(identifier:"ready-order-cell-1").firstMatch.exists)
            XCTAssertFalse(elements.matching(identifier:"partial-order-cell-7").firstMatch.exists)
            XCTAssertFalse(elements.matching(identifier:"idleMergeMotion").firstMatch.waitForExistence(timeout:4))
            capture(view + "-shared-board")
            let from = app.buttons["cell-0"]
            let to = app.buttons["cell-1"]
            let wrong = app.buttons["cell-5"]
            let original = from.label
            from.press(forDuration:0.1,thenDragTo:wrong)
            XCTAssertEqual(from.label,original)
            from.press(forDuration:0.1,thenDragTo:to)
            XCTAssertEqual(from.label,"Boş hücre")
            XCTAssertEqual(to.label,merged)
            start.tap()
            XCTAssertEqual(app.buttons["stamina"].label,"98")
            app.buttons["allOrders"].tap()
            XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
            capture(view + "-all-orders")
            app.buttons["tab-board"].tap()
            let hud = app.buttons["cityAchievementsHUD"]
            XCTAssertTrue(hud.label.contains(city))
            hud.tap()
            XCTAssertTrue(app.buttons["achievement-\(cityID)-\(profession)-rank0"].waitForExistence(timeout:5))
        }
    }

    func testPreviewTravelBetweenDemirdereAndIpekyolu() {
        app.open(URL(string:"masterland://presentation-review/demirdere")!)
        XCTAssertTrue(app.buttons["producer18"].waitForExistence(timeout:20))
        let from = app.buttons["cell-0"]
        from.press(forDuration:0.1,thenDragTo:app.buttons["cell-1"])
        XCTAssertEqual(from.label,"Boş hücre")
        func travel(_ id:String) {
            app.buttons["tab-cities"].tap()
            let button = app.buttons["travel-\(id)"]
            let rail = app.descendants(matching:.any).matching(identifier:"cityRouteScroll").firstMatch
            XCTAssertTrue(rail.waitForExistence(timeout:5))
            if !button.isHittable { rail.swipeUp() }
            XCTAssertTrue(button.isHittable)
            button.tap()
        }
        travel("city5")
        XCTAssertTrue(app.buttons["producer23"].waitForExistence(timeout:5))
        travel("city4")
        XCTAssertTrue(app.buttons["producer18"].waitForExistence(timeout:5))
        XCTAssertEqual(from.label,"Boş hücre")
    }


    func testGemEnergyOnSharedCityScreens() throws {
        for view in ["board", "badinca", "yalikoru", "demirdere", "ipekyolu"] {
            let url = view == "board" ? "masterland://qa-reset" : "masterland://presentation-review/\(view)"
            app.open(URL(string:url)!)
            let energy = app.buttons["stamina"]
            XCTAssertTrue(energy.waitForExistence(timeout:20))
            let before = try XCTUnwrap(Int(energy.label))
            energy.tap()
            let buy = app.buttons["buyEnergyGems"]
            XCTAssertTrue(buy.waitForExistence(timeout:5))
            XCTAssertTrue(app.buttons["watchEnergyAd"].exists)
            XCTAssertTrue(buy.label.contains("3"))
            XCTAssertTrue(buy.label.contains("25"))
            capture(view + "-energy-options")
            XCTAssertTrue(buy.isEnabled)
            if !buy.isHittable { app.swipeUp() }
            XCTAssertTrue(buy.isHittable)
            buy.tap()
            XCTAssertEqual(energy.label,String(before + 25))
        }
    }

    func testRewardedAdsUseTheSharedCityPages() {
        for view in ["board", "badinca", "yalikoru", "demirdere", "ipekyolu"] {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:20))
            app.buttons["stamina"].tap()
            let watch = app.buttons["watchEnergyAd"]
            let ready = XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in
                watch.exists && watch.label.contains("enerji")
            },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:30),.completed)
            capture(view + "-energy-ad")
        }
    }

    func testLocalCityAdsEarnEnergyAndRefreshProducer() {
        func watch(_ id: String) {
            let button = app.buttons[id]
            let ready = XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in
                button.exists && button.isHittable && button.isEnabled
            },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:35),.completed)
            button.tap()
            let end = app.buttons["Close"].firstMatch
            let video = app.buttons["Close Advertisement"].firstMatch
            let presented = XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in end.exists || video.exists },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[presented],timeout:45),.completed)
            sleep(35)
            if end.exists && end.isHittable { end.tap() }
            else if video.exists && video.isHittable {
                video.tap()
                if end.waitForExistence(timeout:5) && end.isHittable { end.tap() }
            }
        }
        app.open(URL(string:"masterland://presentation-review/yalikoru")!)
        let energy = app.buttons["stamina"]
        XCTAssertTrue(energy.waitForExistence(timeout:20))
        let expected = String((Int(energy.label) ?? 99) + 25)
        energy.tap()
        watch("watchEnergyAd")
        app.buttons["closePage"].tap()
        XCTAssertEqual(energy.label,expected)
        app.open(URL(string:"masterland://presentation-review/demirdere")!)
        let producer = app.buttons["producer22"]
        XCTAssertTrue(producer.waitForExistence(timeout:20))
        let before = energy.label
        producer.tap()
        XCTAssertTrue(app.buttons["refillProducerGems"].waitForExistence(timeout:5))
        watch("watchProducerAd")
        XCTAssertFalse(app.buttons["refillProducerGems"].exists)
        app.buttons["closePage"].tap()
        XCTAssertEqual(energy.label,before)
        XCTAssertFalse(producer.label.contains(":"))
    }

    func testNextReleaseOpensDirectOrderRecipeAndShowsProducerActionFirst() {
        app.open(URL(string:"masterland://presentation-review/board-mixed")!)
        let recipe = app.buttons["order-item-presentation-rail-2-item33"]
        XCTAssertTrue(recipe.waitForExistence(timeout:15))
        recipe.tap()
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"orderGuide").firstMatch.waitForExistence(timeout:5))
        capture("next-release-direct-recipe")
        app.buttons["closePage"].tap()

        let producer = app.buttons["producer5"]
        XCTAssertTrue(producer.waitForExistence(timeout:5))
        producer.tap()
        let action = app.buttons["buyProducer"]
        XCTAssertTrue(action.waitForExistence(timeout:5))
        XCTAssertTrue(action.isHittable)
        let portrait = app.descendants(matching:.any).matching(identifier:"detail-producer-face").firstMatch
        XCTAssertLessThan(action.frame.midY, portrait.frame.midY)
        capture("next-release-producer-action")
    }

    func testProducerDetailPortraitsMatchShelfInEveryCity() {
        for (view, id) in [
            ("board", "producer1"), ("badinca", "producer14"),
            ("yalikoru", "producer17"), ("demirdere", "producer22"), ("ipekyolu", "producer27"),
        ] {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            let producer = app.buttons[id]
            XCTAssertTrue(producer.waitForExistence(timeout:20))
            let elements = app.descendants(matching:.any)
            let shelf = elements.matching(identifier:"shelf-face-" + id).firstMatch.frame
            producer.press(forDuration:0.7)
            let details = app.buttons["powerProductDetails"]
            XCTAssertTrue(details.waitForExistence(timeout:5))
            details.tap()
            let art = elements.matching(identifier:"detail-producer-face").firstMatch
            XCTAssertTrue(art.waitForExistence(timeout:5))
            XCTAssertEqual(art.frame.width,shelf.width,accuracy:0.5)
            XCTAssertEqual(art.frame.height,shelf.height,accuracy:0.5)
            XCTAssertEqual(art.frame.midX,app.frame.midX,accuracy:1)
        }
    }

    func testAtlasProductSlotsInAllThreeCities() {
        let towns = [
            ("yalikoru", [
                ("3", [15, 16, 17, 18, 19, 20, 195, 196]),
                ("4", [21, 22, 23, 24, 25, 26, 197, 198]),
                ("15", [167, 199, 200, 168, 201, 202, 203]),
                ("16", [204, 205, 206, 169, 207, 208, 209, 210]),
                ("17", [170, 211, 212, 213, 214, 215, 216, 217])
            ]),
            ("demirdere", [
                ("18", [218, 173, 219, 220, 221, 222, 223]),
                ("19", [224, 225, 226, 227, 228, 229, 230]),
                ("20", [176, 246, 231, 179, 232, 233, 234]),
                ("21", [235, 236, 237, 238, 239, 175, 180, 240]),
                ("22", [241, 242, 243, 244, 245, 174, 247, 248])
            ]),
            ("ipekyolu", [
                ("23", [249, 250, 251, 183, 252, 189, 253, 254]),
                ("24", [255, 256, 185, 257, 258, 259, 260]),
                ("25", [261, 262, 263, 264, 265, 266, 267, 268]),
                ("26", [269, 270, 271, 272, 273, 274, 275]),
                ("27", [276, 277, 278, 279, 280, 281, 282])
            ])
        ]
        for (view, chains) in towns {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            let first = app.buttons["producer" + chains[0].0]
            XCTAssertTrue(first.waitForExistence(timeout:20))
            for (index, chain) in chains.enumerated() {
                let producer = app.buttons["producer" + chain.0]
                producer.press(forDuration:0.7)
                let details = app.buttons["powerProductDetails"]
                XCTAssertTrue(details.waitForExistence(timeout:5), chain.0)
                details.tap()
                XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
                for item in chain.1 {
                    let slot = app.buttons["product-slot-item\(item)"]
                    XCTAssertTrue(slot.exists, "\(view) item\(item)")
                    XCTAssertTrue(slot.label.contains("Açık"), slot.label)
                }
                if index == 0 || index == 4 { capture(view + "-producer" + chain.0 + "-atlas") }
                app.buttons["tab-board"].tap()
                XCTAssertTrue(producer.waitForExistence(timeout:5))
            }
        }
    }

    func testSharedMarketAndAccountLayout() {
        for view in ["board", "badinca", "yalikoru", "demirdere", "ipekyolu"] {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            let profile = app.buttons["profile-menu"]
            XCTAssertTrue(profile.waitForExistence(timeout:15))
            app.buttons["tab-market"].tap()
            app.buttons["market-energy"].tap()
            XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH %@", "exchange-")).firstMatch.waitForExistence(timeout:5))
            capture(view + "-shared-market")
            app.buttons["tab-board"].tap()
            profile.tap()
            let apple = app.buttons["signInApple"]
            let google = app.buttons["signInGoogle"]
            let facebook = app.buttons["signInFacebook"]
            XCTAssertTrue(apple.waitForExistence(timeout:5))
            XCTAssertTrue(google.isHittable)
            XCTAssertTrue(facebook.isHittable)
            XCTAssertLessThan(apple.frame.minY, google.frame.minY)
            XCTAssertLessThan(google.frame.minY, facebook.frame.minY)
            XCTAssertGreaterThan(app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch.frame.minY, facebook.frame.maxY)
            XCTAssertFalse(app.staticTexts["İlerlemeni buluta kaydet"].exists)
            capture(view + "-shared-account")
            app.buttons["closePage"].tap()
        }
        app.open(URL(string:"masterland://presentation-review/account-registered")!)
        let signOut = app.buttons["accountSignOut"]
        XCTAssertTrue(signOut.waitForExistence(timeout:15))
        XCTAssertTrue(app.staticTexts["Ad soyad · Deniz Kaya"].exists)
        XCTAssertTrue(app.staticTexts["E-posta · deniz@example.com"].exists)
        XCTAssertTrue(app.staticTexts["Oturum yöntemi · Apple"].exists)
        XCTAssertLessThan(signOut.frame.maxY, app.descendants(matching:.any).matching(identifier:"setting-sound").firstMatch.frame.minY)
        XCTAssertFalse(app.buttons["signInApple"].exists)
        capture("shared-account-registered")
    }

    func testSharedOrderCardSurfacesAcrossFiveCities() {
        for city in ["board", "badinca", "yalikoru", "demirdere", "ipekyolu"] {
            app.open(URL(string: "masterland://presentation-review/\(city)")!)
            let rail = app.descendants(matching: .any).matching(identifier: "orderRail").firstMatch
            XCTAssertTrue(rail.waitForExistence(timeout: 15))
            XCTAssertTrue(app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "order-")).firstMatch.isHittable)
            let image = XCTAttachment(screenshot: rail.screenshot())
            image.name = "order-rail-\(city)"
            image.lifetime = .keepAlways
            add(image)
        }
    }

    func testAccountAdConsentRefreshShowsResult() {
        XCTAssertTrue(app.buttons["profile-menu"].waitForExistence(timeout: 15))
        app.buttons["profile-menu"].tap()
        let privacy = app.buttons["adPrivacy"]
        XCTAssertTrue(privacy.waitForExistence(timeout: 8))
        for _ in 0..<3 where !privacy.isHittable { app.scrollViews.firstMatch.swipeUp() }
        XCTAssertTrue(privacy.isHittable)
        privacy.tap()
        XCTAssertTrue(app.descendants(matching: .any).matching(identifier: "adPrivacyResult").firstMatch.waitForExistence(timeout: 20))
    }

    func testLiveAccountProviderButtonsAcceptTouches() {
        app.buttons["profile-menu"].tap()
        let google = app.buttons["signInGoogle"]
        let status = app.staticTexts["accountConnectionStatus"]
        XCTAssertTrue(google.waitForExistence(timeout: 10))
        for id in ["signInGoogle", "signInFacebook"] {
            let button = app.buttons[id]
            XCTAssertTrue(button.isEnabled && button.isHittable, status.label)
        }
        google.tap()
        XCTAssertTrue(app.otherElements["accountSigningIn"].waitForExistence(timeout: 5))
    }

    func testCityAchievementLocalization() {
        let cities = [
            ("board-mixed", "city1", "Belenyaka", "Meadowbrook", "profession1", "Çiftçi", "Farmer"),
            ("badinca", "city2", "Badınca", "Baker’s Market", "profession5", "Pastacı", "Pastry Chef"),
            ("yalikoru", "city3", "Yalıkoru", "Timberbay", "profession3", "Balıkçı", "Fisherman"),
            ("demirdere", "city4", "Demirdere", "Ironvale", "profession8", "Madenci", "Miner"),
            ("ipekyolu", "city5", "İpekyolu", "Silkford", "profession10", "Terzi", "Tailor"),
        ]
        func check(_ english:Bool) {
            for (view, id, tr, en, professionID, professionTR, professionEN) in cities {
                app.open(URL(string:"masterland://presentation-review/\(view)")!)
                let hud = app.buttons["cityAchievementsHUD"]
                XCTAssertTrue(hud.waitForExistence(timeout:15))
                let title = english ? "\(en) Achievements" : "\(tr) Başarıları"
                XCTAssertTrue(hud.label.contains(title), hud.label)
                XCTAssertEqual(app.buttons["tab-board"].label, english ? "Board" : "Tahta")
                capture(view + (english ? "-board-en" : "-board-tr"))
                hud.tap()
                let novice = app.buttons["achievement-\(id)-\(professionID)-rank0"]
                let apprentice = app.buttons["achievement-\(id)-\(professionID)-rank1"]
                let journeyman = app.buttons["achievement-\(id)-\(professionID)-rank2"]
                XCTAssertTrue(novice.waitForExistence(timeout:5))
                XCTAssertTrue(novice.label.contains(english ? "Novice \(professionEN)" : "Hevesli \(professionTR)"), novice.label)
                XCTAssertTrue(apprentice.label.contains(english ? "Apprentice" : "Çırak"), apprentice.label)
                XCTAssertTrue(journeyman.label.contains(english ? "Journeyman" : "Kalfa"), journeyman.label)
                novice.tap()
                let claim = app.buttons["claimAchievement"]
                XCTAssertTrue(claim.waitForExistence(timeout:5))
                XCTAssertEqual(claim.label, english ? "In progress" : "Devam ediyor")
                capture(view + (english ? "-achievements-en" : "-achievements-tr"))
                app.buttons["tab-board"].tap()
            }
        }
        func switchLanguage(_ code:String) {
            app.buttons["profile-menu"].tap()
            let language = app.buttons["language-" + code]
            if !language.isHittable { app.scrollViews.firstMatch.swipeUp() }
            XCTAssertTrue(language.isHittable)
            language.tap()
            app.buttons["closePage"].tap()
        }
        app.open(URL(string:"masterland://presentation-review/yalikoru")!)
        XCTAssertTrue(app.buttons["profile-menu"].waitForExistence(timeout:15))
        switchLanguage("tr")
        check(false)
        switchLanguage("en")
        check(true)
        switchLanguage("tr")
    }

    func testStandardCityLayoutAndAchievementEntry() {
        let cities = [
            ("board-mixed", "city1", "Belenyaka", "producer1", "producer7", "profession1"),
            ("badinca", "city2", "Badınca", "producer10", "producer14", "profession5"),
            ("yalikoru", "city3", "Yalıkoru", "producer3", "producer17", "profession3"),
        ]
        for (view, cityID, cityName, firstID, lastID, professionID) in cities {
            app.open(URL(string:"masterland://presentation-review/\(view)")!)
            let hud = app.buttons["cityAchievementsHUD"]
            let first = app.buttons[firstID]
            XCTAssertTrue(first.waitForExistence(timeout:20))
            XCTAssertTrue(hud.label.contains(cityName))
            XCTAssertGreaterThanOrEqual(hud.frame.minX,app.buttons["gems"].frame.maxX)
            let last = app.buttons[lastID]
            XCTAssertTrue(last.exists, lastID)
            XCTAssertEqual((first.frame.minX + last.frame.maxX) / 2, app.frame.midX, accuracy:1)
            let tabs = ["board","collection","cities","storage","market"].map { app.buttons["tab-" + $0].frame }
            for frame in tabs {
                XCTAssertEqual(frame.width,tabs[0].width,accuracy:0.5)
            }
            XCTAssertEqual(tabs[2].midX,app.frame.midX,accuracy:1)
            capture(view + "-shared-navigation")
            hud.tap()
            let novice = app.buttons["achievement-\(cityID)-\(professionID)-rank0"]
            XCTAssertTrue(novice.waitForExistence(timeout:5))
            XCTAssertTrue(app.buttons["achievement-\(cityID)-\(professionID)-rank1"].exists)
            XCTAssertTrue(app.buttons["achievement-\(cityID)-\(professionID)-rank2"].exists)
            capture(view + "-achievements")
            novice.tap()
            let claim = app.buttons["claimAchievement"]
            XCTAssertTrue(claim.waitForExistence(timeout:5))
            XCTAssertFalse(claim.isEnabled)
            app.buttons["closePage"].tap()
            XCTAssertTrue(novice.waitForExistence(timeout:5))
        }
    }

    func testYalikoruCombinedAchievementRequiresAllThreeProfessions() {
        app.open(URL(string:"masterland://presentation-review/yalikoru")!)
        let carpentry = app.buttons["order-city3-repeat-0-1"]
        XCTAssertTrue(carpentry.waitForExistence(timeout:20))
        carpentry.tap()
        let hud = app.buttons["cityAchievementsHUD"]
        let combo = app.buttons["achievement-city3-combo3-rank0"]
        let claim = app.buttons["claimAchievement"]
        hud.tap()
        XCTAssertTrue(combo.waitForExistence(timeout:5))
        XCTAssertTrue(combo.label.contains("Hevesli Denizci"))
        combo.tap()
        XCTAssertTrue(claim.waitForExistence(timeout:5))
        XCTAssertFalse(claim.isEnabled)
        app.buttons["tab-board"].tap()
        let shipbuilding = app.buttons["order-city3-repeat-1-2"]
        XCTAssertTrue(shipbuilding.waitForExistence(timeout:5))
        shipbuilding.tap()
        XCTAssertTrue(hud.label.contains("4 kazanım"))
        hud.tap()
        combo.tap()
        XCTAssertTrue(claim.waitForExistence(timeout:5))
        XCTAssertTrue(claim.isEnabled)
        capture("yalikoru-combined-achievement-ready")
        claim.tap()
        let dismiss = app.buttons["dismissReward"]
        if dismiss.waitForExistence(timeout:2) { dismiss.tap() }
        XCTAssertFalse(claim.isEnabled)
    }

    func testYalikoruClaimLocalRankAndCityCardSpacing() {
        app.open(URL(string:"masterland://presentation-review/yalikoru")!)
        let delivery = app.buttons["order-city3-repeat-0-0"]
        XCTAssertTrue(delivery.waitForExistence(timeout:20))
        delivery.tap()
        let hud = app.buttons["cityAchievementsHUD"]
        XCTAssertTrue(hud.label.contains("1 kazanım"))
        hud.tap()
        app.buttons["achievement-city3-profession3-rank0"].tap()
        let claim = app.buttons["claimAchievement"]
        XCTAssertTrue(claim.waitForExistence(timeout:5))
        XCTAssertTrue(claim.isEnabled)
        claim.tap()
        let dismiss = app.buttons["dismissReward"]
        if dismiss.waitForExistence(timeout:2) { dismiss.tap() }
        XCTAssertFalse(claim.isEnabled)
        app.buttons["tab-cities"].tap()
        let first = app.buttons["jump-city1"]
        XCTAssertTrue(first.waitForExistence(timeout:5))
        let second = app.buttons["jump-city2"]
        XCTAssertGreaterThan(second.frame.minY - first.frame.minY, 110)
        capture("city-card-spacing")
    }

    func testYalikoruStandardPreview() {
        app.open(URL(string:"masterland://presentation-review/yalikoru")!)
        XCTAssertTrue(app.buttons["producer17"].waitForExistence(timeout:20))
        for id in ["producer3", "producer4", "producer15", "producer16", "producer17"] {
            XCTAssertTrue(app.buttons[id].isHittable, id)
        }
        XCTAssertTrue(app.descendants(matching:.any).matching(identifier:"producer-clock-producer17").firstMatch.exists)
        let leftProducer = app.buttons["producer3"].frame
        let rightProducer = app.buttons["producer17"].frame
        XCTAssertEqual((leftProducer.minX + rightProducer.maxX) / 2, app.frame.midX, accuracy:1)
        XCTAssertTrue(app.buttons["cell-53"].exists)
        XCTAssertFalse(app.buttons["cell-54"].exists)
        capture("yalikoru-board")
        let rope = app.buttons["cell-19"]
        let target = app.buttons["cell-20"]
        XCTAssertTrue(rope.label.contains("Balıkçı ipi"))
        rope.press(forDuration:0.1,thenDragTo:target)
        XCTAssertEqual(rope.label,"Boş hücre")
        XCTAssertEqual(target.label,"Olta kancası")
        app.buttons["tab-cities"].tap()
        XCTAssertTrue(app.buttons["jump-city3"].waitForExistence(timeout:5))
        capture("yalikoru-cities")
    }

    func testBadincaDragMergesKnownNeighboringPieces() {
        app.open(URL(string:"masterland://presentation-review/badinca")!)
        XCTAssertTrue(app.buttons["producer14"].waitForExistence(timeout:20))
        let source = app.buttons["cell-6"]
        let target = app.buttons["cell-7"]
        XCTAssertTrue(source.label.contains("Kremalı pasta"))
        XCTAssertTrue(target.label.contains("Kremalı pasta"))
        source.coordinate(withNormalizedOffset:CGVector(dx:0.3,dy:0.5))
          .press(forDuration:0.12,thenDragTo:target.coordinate(withNormalizedOffset:CGVector(dx:0.7,dy:0.5)),withVelocity:.slow,thenHoldForDuration:0.85)
        XCTAssertEqual(source.label,"Boş hücre")
        XCTAssertEqual(target.label,"Pembe pasta")
        let different = app.buttons["cell-0"]
        let before = different.label
        different.press(forDuration:0.1,thenDragTo:target)
        XCTAssertEqual(different.label,before)
        XCTAssertEqual(target.label,"Pembe pasta")
    }

    func testBadincaStandardAndAllProducerProducts() {
        app.open(URL(string:"masterland://presentation-review/badinca")!)
        XCTAssertTrue(app.buttons["producer10"].waitForExistence(timeout:20))
        let chains = [("producer10", 126...132), ("producer11", 133...140), ("producer12", 141...149), ("producer13", 150...159), ("producer14", 160...166)]
        for (id, _) in chains { XCTAssertTrue(app.buttons[id].isHittable, id) }
        XCTAssertTrue(app.buttons["cell-53"].exists)
        XCTAssertFalse(app.buttons["cell-54"].exists)
        capture("badinca-board")
        let firstOrder = app.buttons["order-quest100"]
        let originalX = firstOrder.frame.minX
        let railY = firstOrder.frame.midY / app.frame.height
        app.coordinate(withNormalizedOffset:CGVector(dx:0.84,dy:railY)).press(forDuration:0.1,thenDragTo:app.coordinate(withNormalizedOffset:CGVector(dx:0.16,dy:railY)))
        XCTAssertLessThan(firstOrder.frame.minX, originalX - 20)
        app.buttons["producer10"].tap()
        XCTAssertEqual(app.buttons["stamina"].label,"98")
        for (id, itemIDs) in chains {
            app.buttons[id].press(forDuration:0.7)
            let details = app.buttons["powerProductDetails"]
            XCTAssertTrue(details.waitForExistence(timeout:5), id)
            details.tap()
            XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout:5))
            for number in itemIDs {
                let item = app.buttons["product-slot-item" + String(number)]
                XCTAssertTrue(item.exists, "Missing product slot " + String(number))
                XCTAssertTrue(item.label.contains("Açık"), "Missing discovered product " + String(number))
            }
            capture("badinca-" + id)
            app.buttons["tab-board"].tap()
            XCTAssertTrue(app.buttons[id].waitForExistence(timeout:5))
        }
        app.buttons["tab-cities"].tap()
        XCTAssertTrue(app.buttons["jump-city2"].waitForExistence(timeout:5))
        capture("badinca-cities")
        app.buttons["tab-board"].tap()
        XCTAssertTrue(app.buttons["producer10"].waitForExistence(timeout:5))
    }

    func testBelenyakaOrderWidths() {
        for count in [3, 2] {
            let view = count == 3 ? "board" : "board-two"
            app.open(URL(string:"masterland://presentation-review/" + view)!)
            let cards = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "order-presentation-rail-"))
            let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _,_ in cards.count == count }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for:[ready],timeout:20),.completed)
            let first = cards.element(boundBy:0).frame
            let last = cards.element(boundBy:count - 1).frame
            XCTAssertEqual(first.width,last.width,accuracy:1)
            XCTAssertEqual(last.maxX - first.minX,(Double(count) * 1092.0 / 3.75 + Double(count - 1) * 8) / 3,accuracy:2)
            XCTAssertTrue(app.buttons["tab-board"].isHittable)
            capture("city1-" + String(count) + "-orders")
        }
    }

    func testPixelRevisionCandidates() {
        captureViews(["storage", "market", "collection", "producer-cooldown", "achievement", "collection-chain"])
    }
    func captureViews(_ views:[String]) {
        for view in views {
            app.open(URL(string:"masterland://presentation-review/" + view)!)
            XCTAssertTrue(app.buttons["stamina"].waitForExistence(timeout:30))
            let settled = XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in
                self.app.buttons["gold"].label == (view == "board" ? "5" : "2.480")
            },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[settled],timeout:10),.completed)
            if view.hasPrefix("storage") {
                XCTAssertTrue(app.buttons["storage-1"].waitForExistence(timeout:10))
                app.buttons["storage-1"].tap()
                XCTAssertTrue(app.buttons["restoreSelected"].waitForExistence(timeout:5))
                XCTAssertEqual(app.buttons["restoreSelected"].isEnabled,view != "storage-board-full")
            }
            // Wait for painted layers and the page entrance to settle, not for an arbitrary pixel match.
            let stable = XCTNSPredicateExpectation(predicate:NSPredicate { _,_ in self.app.buttons["tab-board"].isHittable },object:nil)
            XCTAssertEqual(XCTWaiter.wait(for:[stable],timeout:5),.completed)
            capture("city1-" + view)
            if view == "market" { capture("city1-market-repeat") }
        }
    }
}

final class BoardGuideNavigationTests: XCTestCase {
    func testSelectionInvalidReleaseAndNextGesture() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://qa-reset")!)
        let producer = app.buttons["frostpine-producer-1"]
        XCTAssertTrue(producer.waitForExistence(timeout: 45))
        let finish = app.buttons["tutorialFinish"]
        if finish.isHittable { finish.tap() }
        producer.tap()
        producer.tap()

        let cells = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-'"))
        let snowballs = cells.matching(NSPredicate(format: "label IN %@", ["Snowball", "Kar topu"]))
        XCTAssertEqual(snowballs.count, 2)
        let first = app.buttons[snowballs.element(boundBy: 0).identifier]
        let second = app.buttons[snowballs.element(boundBy: 1).identifier]
        first.tap()
        XCTAssertEqual(first.value as? String, "Seçili")
        XCTAssertNotEqual(second.value as? String, "Seçili")
        let frame = first.frame

        for phase in 1...3 {
            let shot = XCTAttachment(screenshot: app.screenshot())
            shot.name = "selection-phase-\(phase)"
            shot.lifetime = .keepAlways
            add(shot)
            Thread.sleep(forTimeInterval: 0.22)
        }

        let center = first.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        let outside = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 2, dy: frame.midY))
        center.press(forDuration: 0.1, thenDragTo: outside)
        XCTAssertEqual(snowballs.count, 2)
        center.press(forDuration: 0.1, thenDragTo: second.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)))
        XCTAssertTrue(["Snowman Body", "Kardan adam gövdesi"].contains(second.label))
    }


    func testCityShortcutsMarketAndGuideInBothLanguages() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://qa-reset")!)
        let town = app.buttons["tab-town"]
        let cities = app.buttons["tab-cities"]
        let market = app.buttons["tab-market"]
        XCTAssertTrue(town.waitForExistence(timeout: 45))
        let finish = app.buttons["tutorialFinish"]
        if finish.isHittable { finish.tap() }
        XCTAssertGreaterThanOrEqual(town.frame.width, 44)
        XCTAssertGreaterThanOrEqual(market.frame.width, 44)
        let guide = app.descendants(matching: .any)["board-guide"].firstMatch
        XCTAssertTrue(guide.exists)
        XCTAssertFalse(app.buttons["tab-board"].exists)
        XCTAssertFalse(app.buttons["allOrders"].exists)
        let previousDockTop = market.frame.minY
        func assertPageFooter() {
            let footer = app.descendants(matching: .any)["city-navigation"].firstMatch
            XCTAssertTrue(footer.waitForExistence(timeout: 5))
            XCTAssertFalse(town.exists)
            XCTAssertFalse(market.exists)
            XCTAssertGreaterThan(footer.frame.maxY, previousDockTop)
            XCTAssertTrue(app.buttons["tab-board"].isHittable)
        }
        func capture(_ name: String) {
            let screen = XCTAttachment(screenshot: app.screenshot())
            screen.name = name
            screen.lifetime = .keepAlways
            add(screen)
        }
        let progressStrip = app.buttons["board-town-progress"]
        XCTAssertTrue(progressStrip.isHittable)
        XCTAssertTrue(app.buttons["cell-47"].exists)
        XCTAssertFalse(app.buttons["cell-48"].exists)
        XCTAssertGreaterThan(progressStrip.frame.minY, app.buttons["cell-47"].frame.maxY)
        XCTAssertLessThan(progressStrip.frame.maxY, market.frame.minY)
        capture("wooden-board-dock")
        let headerCollection = app.buttons["board-collection"]
        XCTAssertTrue(headerCollection.isHittable)
        let achievements = app.buttons["cityAchievementsHUD"]
        XCTAssertEqual(headerCollection.frame.width, achievements.frame.width, accuracy: 1)
        XCTAssertEqual(headerCollection.frame.height, achievements.frame.height, accuracy: 1)
        XCTAssertLessThan(headerCollection.frame.minX, app.frame.width * 0.06)
        XCTAssertEqual(headerCollection.frame.midY, achievements.frame.midY, accuracy: 1)
        XCTAssertEqual((headerCollection.frame.midX + achievements.frame.midX) / 2, app.frame.midX, accuracy: 1)
        headerCollection.tap()
        assertPageFooter()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout: 5))
        app.buttons["closePage"].tap()

        town.tap()
        XCTAssertTrue(app.descendants(matching: .any)["current-city-overview"].firstMatch.waitForExistence(timeout: 5))
        assertPageFooter()
        XCTAssertFalse(app.buttons["tab-collection"].exists)
        XCTAssertTrue(app.staticTexts["20 XP to town level 2"].exists)
        for power in ["2×", "4×", "8×"] { XCTAssertTrue(app.staticTexts[power].exists) }
        XCTAssertGreaterThan(app.buttons["town-achievements"].frame.minY, app.staticTexts["Rewards ready"].firstMatch.frame.maxY)
        capture("current-city-overview")
        cities.tap()
        let cityList = app.descendants(matching: .any)["city-list-area"].firstMatch
        let board = app.buttons["tab-board"]
        XCTAssertTrue(board.waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["tab-storage"].isHittable)
        XCTAssertTrue(cityList.exists)
        XCTAssertGreaterThanOrEqual(board.frame.minY, cityList.frame.maxY)
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = "city-shortcuts"
        shot.lifetime = .keepAlways
        add(shot)
        XCTAssertTrue(cities.isSelected)
        app.buttons["tab-storage"].tap()
        XCTAssertTrue(app.descendants(matching: .any)["storage-0"].firstMatch.waitForExistence(timeout: 5))
        assertPageFooter()
        board.tap()
        XCTAssertFalse(app.buttons["closePage"].exists)

        market.tap()
        assertPageFooter()
        XCTAssertTrue(app.buttons["closePage"].waitForExistence(timeout: 5))
        app.buttons["closePage"].tap()

        app.buttons["cityAchievementsHUD"].tap()
        assertPageFooter()
        capture("achievements-footer")
        app.buttons["closePage"].tap()

        app.buttons["profile-menu"].tap()
        assertPageFooter()
        capture("account-footer")
        func chooseLanguage(_ language: String) {
            let option = app.buttons["language-\(language)"]
            let scroll = app.scrollViews["pageScroll"]
            for _ in 0..<6 where !option.isHittable { scroll.swipeUp() }
            XCTAssertTrue(option.isHittable)
            option.tap()
        }
        chooseLanguage("tr")
        app.buttons["closePage"].tap()
        XCTAssertEqual(town.label, "Şehir")
        XCTAssertEqual(headerCollection.label, "Koleksiyon")
        XCTAssertTrue(guide.label.contains("Karbasan"), guide.label)
        app.buttons["profile-menu"].tap()
        chooseLanguage("en")
        XCTAssertTrue(app.staticTexts["Settings"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.staticTexts["Ayarlar"].exists)
        app.buttons["tab-storage"].tap()
        XCTAssertTrue(app.staticTexts["Expand storage"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.staticTexts["Depoyu genişlet"].exists)
        app.buttons["closePage"].tap()
        XCTAssertEqual(town.label, "Town")
        XCTAssertEqual(headerCollection.label, "Collection")
        XCTAssertTrue(guide.label.contains("Frostpine"), guide.label)

        app.buttons["frostpine-producer-1"].tap()
        let cell = app.descendants(matching: .any).matching(NSPredicate(format: "identifier BEGINSWITH %@ AND label == %@", "cell-", "Snowball")).firstMatch
        XCTAssertTrue(cell.waitForExistence(timeout: 5))
        cell.tap()
        let target = app.buttons["board-guide-target"]
        let selectedCopy = target.exists ? target.label : guide.label
        XCTAssertTrue(selectedCopy.contains("Snowball"), selectedCopy)
        cell.press(forDuration: 0.6)
        XCTAssertTrue(app.buttons["storeSelected"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["View producer"].exists)
        XCTAssertFalse(app.buttons["Üreticiyi gör"].exists)
    }
}

final class NotificationSettingsTests: XCTestCase {
    func testNotificationPreferencesCanBeDisabledInGame() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://qa-reset")!)
        let profile = app.buttons["profile-menu"]
        XCTAssertTrue(profile.waitForExistence(timeout: 45))
        let finish = app.buttons["tutorialFinish"]
        if finish.isHittable { finish.tap() }
        profile.tap()
        let scroll = app.descendants(matching: .any)["pageScroll"].firstMatch
        XCTAssertTrue(scroll.waitForExistence(timeout: 5))
        let toggle = app.descendants(matching: .any)["setting-notifications"].firstMatch
        let comeback = app.descendants(matching: .any)["setting-return-reminder"].firstMatch
        for _ in 0..<6 where !toggle.isHittable { scroll.swipeUp() }
        XCTAssertTrue(toggle.isHittable)
        let initiallyEnabled = comeback.exists
        if !initiallyEnabled { toggle.tap() }
        XCTAssertTrue(comeback.waitForExistence(timeout: 5))
        let permission = app.buttons["request-notification-permission"]
        if permission.exists && !permission.label.lowercased().contains("ios") {
            for _ in 0..<3 where !permission.isHittable { scroll.swipeUp() }
            XCTAssertTrue(permission.isHittable)
            permission.tap()
            let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
            let allow = springboard.buttons.matching(NSPredicate(format: "label IN %@", ["Allow", "İzin Ver"])).firstMatch
            XCTAssertTrue(allow.waitForExistence(timeout: 8))
            allow.tap()
            let hidden = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: permission)
            XCTAssertEqual(XCTWaiter.wait(for: [hidden], timeout: 5), .completed)
        }
        for _ in 0..<3 where !toggle.isHittable { scroll.swipeDown() }
        XCTAssertTrue(toggle.isHittable)
        toggle.tap()
        let disabled = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: comeback)
        XCTAssertEqual(XCTWaiter.wait(for: [disabled], timeout: 5), .completed)
        if initiallyEnabled { toggle.tap() }
    }
}

final class TownWelcomeGiftTests: XCTestCase {
    func testNewTownGiftShowsRefillAndGems() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://milestone-review")!)
        let town = app.buttons["tab-town"]
        XCTAssertTrue(town.waitForExistence(timeout: 45))
        let visit = app.buttons["visitUnlockedCity"]
        if visit.isHittable {
            visit.tap()
        } else {
            town.tap()
            let cities = app.buttons["tab-cities"]
            XCTAssertTrue(cities.waitForExistence(timeout: 5))
            cities.tap()
            let destination = app.buttons["travel-city2"]
            XCTAssertTrue(destination.waitForExistence(timeout: 5))
            destination.tap()
        }
        let refill = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "100")).allElementsBoundByIndex
        XCTAssertTrue(refill.contains { $0.label.contains("refilled") || $0.label.contains("tamamlandı") })
        XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label IN %@", ["5 gems", "5 elmas"])).firstMatch.exists)
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = "town-welcome-gift"
        shot.lifetime = .keepAlways
        add(shot)
        app.buttons["dismissReward"].tap()
        XCTAssertTrue(app.buttons["stamina"].label.contains("100"))
        XCTAssertTrue(app.buttons["gems"].label.contains("17"))
    }
}

final class CityArcOnboardingTests: XCTestCase {
    func testFrostpineTutorialUsesTwoOrdersAndUnlocksTheBakery() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://arc-qa")!)
        let start = app.buttons["tutorialStart"]
        XCTAssertTrue(start.waitForExistence(timeout: 45))
        start.tap()

        let snow = app.buttons["frostpine-producer-1"]
        let first = app.buttons["order-city6-arc-1"]
        XCTAssertTrue(first.waitForExistence(timeout: 5))
        XCTAssertTrue(first.label.contains("100 XP"))
        snow.tap()
        first.tap()

        let second = app.buttons["order-city6-arc-2"]
        XCTAssertTrue(second.waitForExistence(timeout: 5))
        XCTAssertTrue(second.label.contains("100 XP"))
        snow.tap()
        snow.tap()
        second.tap()

        let gate = app.buttons["order-city6-arc-3"]
        XCTAssertTrue(gate.waitForExistence(timeout: 5))
        XCTAssertTrue(gate.label.contains("100 XP"))
        func capture(_ name: String) {
            let shot = XCTAttachment(screenshot: app.screenshot())
            shot.name = name
            shot.lifetime = .keepAlways
            add(shot)
        }
        capture("frostpine-bakery-spotlight")
        let bakery = app.buttons["frostpine-producer-2"]
        bakery.tap()
        let buy = app.buttons["buyProducer"]
        XCTAssertTrue(buy.waitForExistence(timeout: 5))
        buy.tap()
        let close = app.buttons["closePage"]
        if close.exists { close.tap() }
        XCTAssertTrue(gate.waitForExistence(timeout: 5))
        bakery.tap()
        gate.tap()

        let mergeOrder = app.buttons["order-city6-arc-4"]
        XCTAssertTrue(mergeOrder.waitForExistence(timeout: 5))
        snow.tap()
        snow.tap()
        let cells = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-'"))
        let matching = cells.matching(NSPredicate(format: "label IN %@", ["Snowball", "Kar topu"]))
        XCTAssertEqual(matching.count, 2)
        capture("frostpine-merge-spotlight")
        let a = app.buttons[matching.element(boundBy: 0).identifier]
        let b = app.buttons[matching.element(boundBy: 1).identifier]
        a.press(forDuration: 0.1, thenDragTo: b)
        mergeOrder.tap()
        let finish = app.buttons["tutorialFinish"]
        XCTAssertTrue(finish.waitForExistence(timeout: 5))
        finish.tap()
        XCTAssertFalse(finish.exists)
    }
}

final class SixCityBoardThemeTests: XCTestCase {
    func testCityThemesShareBoardGeometryAndKeepFiveOrders() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        let fixtures = [
            ("city6", "frostpine-producer-1", "frostpine-producer-2"),
            ("city1", "producer1", "producer5"),
            ("city2", "producer10", "producer11"),
            ("city3", "producer3", "producer4"),
            ("city4", "producer18", "producer19"),
            ("city5", "producer23", "producer24"),
        ]
        for (id, first, second) in fixtures {
            app.open(URL(string: "masterland://arc-qa/\(id)")!)
            let producer = app.buttons[first]
            XCTAssertTrue(producer.waitForExistence(timeout: 25), id)
            let strip = app.buttons["board-town-progress"]
            let board = app.descendants(matching: .any)["mergeBoard"].firstMatch
            let market = app.buttons["tab-market"]
            XCTAssertTrue(strip.isHittable, id)
            XCTAssertTrue(strip.label.contains("level") || strip.label.contains("seviyesi"), id)
            XCTAssertGreaterThanOrEqual(strip.frame.height, 43, id)
            XCTAssertTrue(app.buttons["cell-47"].exists, id)
            XCTAssertFalse(app.buttons["cell-48"].exists, id)
            XCTAssertEqual(board.frame.width, strip.frame.width, accuracy: 1, id)
            XCTAssertEqual(board.frame.minX, strip.frame.minX, accuracy: 1, id)
            XCTAssertLessThanOrEqual(board.frame.maxY, strip.frame.minY, id)
            XCTAssertLessThan(strip.frame.maxY, market.frame.minY, id)

            func dismissRewards() {
                let dismiss = app.buttons["dismissReward"]
                for _ in 0..<4 where dismiss.isHittable { dismiss.tap() }
            }
            let firstOrder = app.buttons["order-\(id)-arc-1"]
            producer.tap()
            dismissRewards()
            firstOrder.tap()
            dismissRewards()
            let secondOrder = app.buttons["order-\(id)-arc-2"]
            producer.tap()
            producer.tap()
            secondOrder.tap()
            dismissRewards()

            let gate = app.buttons["order-\(id)-arc-3"]
            XCTAssertTrue(gate.waitForExistence(timeout: 5), id)
            XCTAssertTrue(app.buttons[second].isHittable, id)
            let rail = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "order-\(id)-arc-"))
            XCTAssertEqual(rail.count, 5, id)
            let shot = XCTAttachment(screenshot: app.screenshot())
            shot.name = "themed-board-\(id)"
            shot.lifetime = .keepAlways
            add(shot)
            strip.tap()
            XCTAssertTrue(app.descendants(matching: .any)["current-city-overview"].firstMatch.waitForExistence(timeout: 5), id)
        }
    }
}

final class FullBoardRescueTests: XCTestCase {
    func testRescueNeedsConfirmationAndProductionResumes() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://arc-qa/rescue")!)
        let first = app.buttons["cell-0"]
        XCTAssertTrue(first.waitForExistence(timeout: 45))
        let original = first.label
        first.press(forDuration: 0.62)
        let rescue = app.buttons["emergencyDiscard"]
        XCTAssertTrue(rescue.waitForExistence(timeout: 5))
        rescue.tap()
        let confirmation = app.descendants(matching: .any)["game-alert"].firstMatch
        XCTAssertTrue(confirmation.waitForExistence(timeout: 5))
        let notice = XCTAttachment(screenshot: app.screenshot())
        notice.name = "discard-confirmation"
        notice.lifetime = .keepAlways
        add(notice)
        let cancel = confirmation.buttons.matching(NSPredicate(format: "label IN %@", ["Cancel", "Vazgeç"])).firstMatch
        XCTAssertTrue(cancel.exists)
        cancel.tap()
        XCTAssertTrue(rescue.isHittable)
        rescue.tap()
        let remove = confirmation.buttons.matching(NSPredicate(format: "label IN %@", ["Remove item", "Ürünü kaldır"])).firstMatch
        XCTAssertTrue(remove.waitForExistence(timeout: 5))
        remove.tap()
        XCTAssertTrue(first.waitForExistence(timeout: 5))
        XCTAssertNotEqual(first.label, original)
        app.buttons["frostpine-producer-1"].tap()
        XCTAssertTrue(["Snowball", "Kar topu"].contains(first.label))
    }
}

final class ChristmasMarketSeasonTests: XCTestCase {
    func testSharedCarvedNavigationAcrossCitiesAndPages() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        func check(_ name: String) {
            let tabs = ["board", "cities", "season"].map { app.buttons["tab-" + $0] }
            XCTAssertTrue(tabs[2].waitForExistence(timeout: 8), name)
            for tab in tabs {
                XCTAssertTrue(tab.isHittable, name)
                XCTAssertGreaterThanOrEqual(tab.frame.height, 44, name)
                XCTAssertEqual(tab.frame.width, tabs[0].frame.width, accuracy: 1, name)
                XCTAssertEqual(tab.frame.minY, tabs[0].frame.minY, accuracy: 1, name)
            }
            let shot = XCTAttachment(screenshot: app.screenshot())
            shot.name = "carved-nav-" + name
            shot.lifetime = .keepAlways
            add(shot)
        }
        for city in 1...6 {
            app.open(URL(string: "masterland://arc-qa/city\(city)")!)
            let town = app.buttons["tab-town"]
            XCTAssertTrue(town.waitForExistence(timeout: 25))
            town.tap()
            check("town-city\(city)")
            app.buttons["tab-cities"].tap()
            check("cities-city\(city)")
        }
        app.buttons["tab-board"].tap()
        for (name, target) in [("profile", "profile-menu"), ("collection", "board-collection"), ("achievements", "cityAchievementsHUD"), ("market", "tab-market")] {
            let button = app.buttons[target]
            XCTAssertTrue(button.waitForExistence(timeout: 8), name)
            button.tap()
            check(name)
            app.buttons["tab-board"].tap()
        }
    }

    func testSeasonShowsMissingTicketsBeforePurchase() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://arc-qa/season-low")!)
        let town = app.buttons["tab-town"]
        XCTAssertTrue(town.waitForExistence(timeout: 30))
        town.tap()
        let season = app.buttons["tab-season"]
        XCTAssertTrue(season.waitForExistence(timeout: 8))
        season.tap()
        let ribbon = app.buttons["season-box-ribbon"]
        XCTAssertTrue(ribbon.waitForExistence(timeout: 8))
        XCTAssertFalse(ribbon.isEnabled)
        XCTAssertTrue(["3 more tickets needed", "3 bilet daha gerekli"].contains(ribbon.label))
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = "christmas-market-insufficient"
        shot.lifetime = .keepAlways
        add(shot)
    }

    func testSeasonBoxConsumesTicketsAndCanOpenAgain() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://arc-qa/season")!)
        let town = app.buttons["tab-town"]
        XCTAssertTrue(town.waitForExistence(timeout: 45))
        town.tap()
        let season = app.buttons["tab-season"]
        XCTAssertTrue(season.waitForExistence(timeout: 10))
        XCTAssertFalse(app.buttons["tab-storage"].exists)
        season.tap()
        let balance = app.staticTexts["season-ticket-balance"]
        XCTAssertTrue(balance.waitForExistence(timeout: 8))
        func checkBalance(_ expected: String) {
            let digits = balance.label.split { !$0.isNumber }.map(String.init)
            XCTAssertEqual(digits, [expected], balance.label)
        }
        checkBalance("100")
        XCTAssertFalse(app.buttons["close-season-guide-welcome"].exists)
        XCTAssertFalse(app.buttons["close-season-guide-affordable"].exists)
        let ticketInfo = app.buttons["season-ticket-info"]
        let closeTicketInfo = app.buttons["season-ticket-info-close"]
        XCTAssertTrue(ticketInfo.isHittable)
        XCTAssertFalse(closeTicketInfo.exists)
        ticketInfo.tap()
        XCTAssertTrue(closeTicketInfo.waitForExistence(timeout: 5))
        let infoShot = XCTAttachment(screenshot: app.screenshot())
        infoShot.name = "christmas-market-ticket-info"
        infoShot.lifetime = .keepAlways
        add(infoShot)
        closeTicketInfo.tap()
        XCTAssertTrue(ticketInfo.isHittable)
        let marketShot = XCTAttachment(screenshot: app.screenshot())
        marketShot.name = "christmas-market"
        marketShot.lifetime = .keepAlways
        add(marketShot)
        let ribbon = app.buttons["season-box-ribbon"]
        let reveal = app.buttons["season-reveal-action"]
        for remaining in ["96", "92"] {
            XCTAssertTrue(ribbon.isHittable)
            ribbon.tap()
            XCTAssertTrue(reveal.waitForExistence(timeout: 8))
            if remaining == "96" {
                let finished = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                    ["Open", "Aç"].contains(reveal.label)
                }, object: nil)
                XCTAssertEqual(XCTWaiter.wait(for: [finished], timeout: 6), .completed)
                let surpriseShot = XCTAttachment(screenshot: app.screenshot())
                surpriseShot.name = "christmas-reveal-surprise"
                surpriseShot.lifetime = .keepAlways
                add(surpriseShot)
                reveal.tap()
            }
            let finishedOpening = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                ["Back to market", "Pazara dön"].contains(reveal.label)
            }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for: [finishedOpening], timeout: 6), .completed)
            if remaining == "96" {
                let rewardShot = XCTAttachment(screenshot: app.screenshot())
                rewardShot.name = "christmas-reveal"
                rewardShot.lifetime = .keepAlways
                add(rewardShot)
            }
            reveal.tap()
            checkBalance(remaining)
        }
        app.buttons["season-ticket-wallet"].tap()
        XCTAssertTrue(app.staticTexts["92"].exists)
        XCTAssertTrue(app.staticTexts["12"].exists)
        let archiveShot = XCTAttachment(screenshot: app.screenshot())
        archiveShot.name = "christmas-market-wallet"
        archiveShot.lifetime = .keepAlways
        add(archiveShot)
    }
}

final class NotificationAcceptance: XCTestCase {
    func testFirstLaunchCanSkipNotifications() {
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.launch()
        let skip = app.buttons["firstRunSkipNotifications"]
        XCTAssertTrue(skip.waitForExistence(timeout: 30))
        let preview = XCTAttachment(screenshot: app.screenshot())
        preview.name = "notification-first-launch"
        preview.lifetime = .keepAlways
        add(preview)
        skip.tap()
        let welcome = app.buttons["tutorialStart"]
        XCTAssertTrue(welcome.waitForExistence(timeout: 10))
        app.terminate()
        app.launch()
        XCTAssertTrue(welcome.waitForExistence(timeout: 30))
        XCTAssertFalse(skip.exists)
    }

    func testFirstLaunchCanRequestNotifications() {
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.launch()
        let enable = app.buttons["firstRunEnableNotifications"]
        XCTAssertTrue(enable.waitForExistence(timeout: 30))
        enable.tap()
        let system = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let allow = system.buttons.matching(NSPredicate(
            format: "label IN %@", ["Allow", "İzin Ver"]
        )).firstMatch
        XCTAssertTrue(allow.waitForExistence(timeout: 15))
        allow.tap()
        XCTAssertTrue(app.buttons["tutorialStart"].waitForExistence(timeout: 10))
    }
}

final class EnergyRefillAcceptance: XCTestCase {
    func testBoostCardShowsTwentySecondRefill() {
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://review")!)
        let energy = app.buttons["stamina"]
        XCTAssertTrue(energy.waitForExistence(timeout: 30))
        energy.tap()
        XCTAssertTrue(app.buttons["watchEnergyBoost"].waitForExistence(timeout: 10))
        let rate = app.staticTexts.matching(NSPredicate(
            format: "label IN %@", ["+1 energy every 20 seconds", "20 saniyede +1 enerji"]
        )).firstMatch
        XCTAssertTrue(rate.exists)
    }
}

final class RankingHudAcceptance: XCTestCase {
    func testRankChipAndLeaderboardButton() {
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.open(URL(string: "masterland://presentation-review/ranking-board")!)
        let rank = app.staticTexts["rankingHudRank"]
        XCTAssertTrue(rank.waitForExistence(timeout: 30))
        XCTAssertEqual(rank.label, "128")
        app.buttons["openRanking"].tap()
        XCTAssertTrue(app.buttons["jumpToRank"].waitForExistence(timeout: 10))
    }
}

final class ProductionProfileAcceptance: XCTestCase {
    func testLeaderboardLoadsWithoutShowingRetry() {
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.launch()
        let leaderboard = app.buttons["openRanking"]
        XCTAssertTrue(leaderboard.waitForExistence(timeout: 30))
        let retry = app.buttons.matching(NSPredicate(format: "label IN %@", ["Try again", "Tekrar dene"])).firstMatch
        leaderboard.tap()
        XCTAssertFalse(retry.exists)
        XCTAssertTrue(app.buttons["jumpToRank"].waitForExistence(timeout: 15))
        XCTAssertFalse(retry.exists)
    }

    func testGuestCanOpenProfileEditorFromAccount() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.launch()
        let profile = app.buttons["profile-menu"]
        XCTAssertTrue(profile.waitForExistence(timeout: 30))
        profile.tap()
        let edit = app.buttons["accountEditRankingProfile"]
        XCTAssertTrue(edit.waitForExistence(timeout: 15))
        edit.tap()
        XCTAssertTrue(app.textFields["rankingUsername"].waitForExistence(timeout: 25))
    }
}

final class ProductionRewardAcceptance: XCTestCase {
    func testSeparateEnergyAndBoostRewards() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")
        app.launch()
        let stamina = app.buttons["stamina"]
        XCTAssertTrue(stamina.waitForExistence(timeout: 30))
        if Int(stamina.label) == 100 {
            let start = app.buttons["tutorialStart"]
            if start.isHittable { start.tap() }
            let producer = [app.buttons["frostpine-producer-1"], app.buttons["producer1"]]
                .first(where: \.isHittable)
            guard let producer else { throw XCTSkip("Spend energy below 100 before testing.") }
            producer.tap()
        }
        if app.buttons["dismissReward"].isHittable { app.buttons["dismissReward"].tap() }
        guard (Int(stamina.label) ?? 100) < 100 else { throw XCTSkip("Spend energy below 100 before testing.") }
        stamina.tap()
        let regular = app.buttons["watchEnergyAd"]
        let boost = app.buttons["watchEnergyBoost"]
        var regularQuota: XCUIElement { app.staticTexts.matching(NSPredicate(
            format: "label MATCHES %@", ".*[0-4]/4.*"
        )).firstMatch }
        var boostQuota: XCUIElement { app.staticTexts.matching(NSPredicate(
            format: "label MATCHES %@", ".*[0-2]/2.*"
        )).firstMatch }
        XCTAssertTrue(boost.waitForExistence(timeout: 15))
        XCTAssertTrue(regularQuota.exists)
        XCTAssertTrue(boostQuota.exists)
        let regularBefore = regularQuota.label
        let boostBefore = boostQuota.label
        func quota(_ label: String, limit: Int) -> Int? {
            guard let range = label.range(of: "[0-9]+/\(limit)", options: .regularExpression)
            else { return nil }
            return label[range].split(separator: "/").first.flatMap { Int($0) }
        }
        let regularRemaining = try XCTUnwrap(quota(regularBefore, limit: 4))
        let boostCount = try XCTUnwrap(quota(boostBefore, limit: 2))
        func boostMinutes(_ label: String) -> Int {
            guard let range = label.range(of: "[0-9]+(?= (min|dk))", options: .regularExpression)
            else { return 0 }
            return Int(label[range]) ?? 0
        }

        func watchTestAd(_ button: XCUIElement) throws {
            if !button.isHittable { app.swipeUp() }
            XCTAssertTrue(button.isHittable && button.isEnabled)
            button.tap()
            let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
            let declineTracking = springboard.buttons.matching(NSPredicate(
                format: "label IN %@", ["Ask App Not to Track", "Uygulamadan Takip Etmemesini İste"]
            )).firstMatch
            if declineTracking.waitForExistence(timeout: 8) { declineTracking.tap() }
            #if !targetEnvironment(simulator)
            let testBadge = app.staticTexts.matching(NSPredicate(
                format: "label MATCHES[c] %@", ".*(test ad|test mode|test reklam).*"
            )).firstMatch
            guard testBadge.waitForExistence(timeout: 35) else {
                throw XCTSkip("Google test inventory was not identified on this device.")
            }
            #endif
            let endClose = app.buttons["Close"].firstMatch
            let videoClose = app.buttons["Close Advertisement"].firstMatch
            let earned = app.staticTexts["Reward granted"].firstMatch
            func canCloseAd() -> Bool {
                endClose.exists && endClose.isEnabled && endClose.isHittable
                    && endClose.frame.midY < app.frame.height / 3
            }
            let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                earned.exists || canCloseAd() ||
                    (videoClose.exists && videoClose.isEnabled && videoClose.isHittable)
            }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 120), .completed)
            let deadline = Date().addingTimeInterval(35)
            while Date() < deadline {
                if canCloseAd() {
                    endClose.tap()
                } else if videoClose.exists && videoClose.isEnabled && videoClose.isHittable {
                    videoClose.tap()
                } else if earned.exists {
                    earned.coordinate(withNormalizedOffset: CGVector(dx: 1, dy: 0.5))
                        .withOffset(CGVector(dx: 18, dy: 0)).tap()
                } else if button.exists && button.isHittable {
                    return
                }
                RunLoop.current.run(until: Date().addingTimeInterval(0.6))
            }
            XCTFail("Google ad did not return to the energy screen.")
        }

        let beforeEnergy = try XCTUnwrap(Int(stamina.label))
        try watchTestAd(regular)
        let regularChanged = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            let updated = regularQuota
            return updated.exists && quota(updated.label, limit: 4) == regularRemaining - 1
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [regularChanged], timeout: 60), .completed)
        let regularAfter = regularQuota.label
        XCTAssertEqual(quota(boostQuota.label, limit: 2), boostCount)
        app.buttons["closePage"].tap()
        XCTAssertGreaterThanOrEqual(try XCTUnwrap(Int(stamina.label)), beforeEnergy + 25)
        stamina.tap()
        let regularProof = XCTAttachment(screenshot: app.screenshot())
        regularProof.name = "verified-25-energy-and-separate-boost-allowance"
        regularProof.lifetime = .keepAlways
        add(regularProof)

        XCTAssertTrue(boost.isEnabled)
        let beforeBoostMinutes = boostMinutes(boostQuota.label)
        try watchTestAd(boost)
        let active = app.staticTexts.matching(NSPredicate(
            format: "label BEGINSWITH %@", "3× Boost"
        )).firstMatch
        XCTAssertTrue(active.waitForExistence(timeout: 60))
        let expectedBoost = beforeBoostMinutes + 120
        let increased = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            guard boostQuota.exists else { return false }
            let remaining = boostMinutes(boostQuota.label)
            return ((expectedBoost - 3)...expectedBoost).contains(remaining)
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [increased], timeout: 60), .completed)
        XCTAssertEqual(quota(boostQuota.label, limit: 2),
            beforeBoostMinutes > 0 ? boostCount + 1 : 3 - boostCount)
        XCTAssertEqual(regularQuota.label, regularAfter)
        let proof = XCTAttachment(screenshot: app.screenshot())
        proof.name = "verified-boost-and-separate-energy-allowances"
        proof.lifetime = .keepAlways
        add(proof)
    }
}

final class MasterlandRevealCaptureTests: XCTestCase {
    private let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland.reveal")
    private var english = false

    private func open(_ scene: String) {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", english ? "(en)" : "(tr)", "-AppleLocale", english ? "en_US" : "tr_TR"]
        app.launch()
        let language = english ? "?lang=en" : ""
        app.open(URL(string: "masterland-reveal://presentation-review/reveal-\(scene)\(language)")!)
        XCTAssertTrue(app.buttons["cell-46"].waitForExistence(timeout: 20))
        Thread.sleep(forTimeInterval: 1.1)
        print("REVEAL_READY_\(scene) \(Date().timeIntervalSince1970)")
    }

    private func cell(_ index: Int) -> XCUIElement {
        app.buttons["cell-\(index)"]
    }

    func testCaptureCreate() {
        open("create")
        let first = app.buttons["frostpine-producer-1"]
        let second = app.buttons["frostpine-producer-2"]
        let third = app.buttons["frostpine-producer-3"]
        XCTAssertTrue(first.isHittable && second.isHittable && third.isHittable)
        first.tap()
        first.tap()
        second.tap()
        third.press(forDuration: 0.60)
        let doublePower = app.buttons["power-2"]
        XCTAssertTrue(doublePower.waitForExistence(timeout: 3))
        print("REVEAL_CREATE_POWER_FRAME \(doublePower.frame)")
        doublePower.tap()
        third.tap()
        third.tap()
        Thread.sleep(forTimeInterval: 1.0)
        let names = english ? ["Snowball", "Spice Mix", "Candy Cane Bundle"] : ["Kar topu", "Baharat karışımı", "Baston şeker demeti"]
        for (name, count) in zip(names, [2, 1, 2]) {
            let matches = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@ AND label CONTAINS %@", "cell-", name))
            XCTAssertEqual(matches.count, count)
            print("REVEAL_CREATE_PRODUCTS \(name) \(matches.allElementsBoundByIndex.map(\.frame))")
        }
    }

    func testCaptureMerge() {
        open("merge")
        for (from, to) in [(19, 21), (31, 33)] {
            let source = cell(from), target = cell(to)
            let original = target.label
            XCTAssertEqual(source.label, original)
            source.coordinate(withNormalizedOffset: CGVector(dx: 0.50, dy: 0.50))
                .press(forDuration: 0.08, thenDragTo: target.coordinate(withNormalizedOffset: CGVector(dx: 0.55, dy: 0.50)),
                       withVelocity: XCUIGestureVelocity(rawValue: 120), thenHoldForDuration: 0.12)
            XCTAssertNotEqual(target.label, original)
        }
        Thread.sleep(forTimeInterval: 1.2)
    }

    func testCaptureOrders() {
        open("orders")
        for index in 0..<2 {
            let order = app.buttons["order-reveal-order-\(index)"]
            XCTAssertTrue(order.isHittable)
            order.tap()
            XCTAssertTrue(order.waitForNonExistence(timeout: 4))
            Thread.sleep(forTimeInterval: 0.55)
        }
        Thread.sleep(forTimeInterval: 1.2)
    }

    func testCaptureExplore() {
        open("explore")
        func captureTap(_ button: XCUIElement, _ name: String) {
            XCTAssertTrue(button.isHittable)
            print("REVEAL_EXPLORE_TAP \(name) \(button.frame) \(Date().timeIntervalSince1970)")
            button.tap()
        }
        let empty = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@ AND label == %@", "cell-", english ? "Empty cell" : "Boş hücre"))
        let before = empty.count
        captureTap(app.buttons["producer10"], "produce")
        XCTAssertEqual(empty.count, before - 1)
        Thread.sleep(forTimeInterval: 0.8)
        captureTap(app.buttons["tab-town"], "town")
        let cities = app.buttons["tab-cities"]
        XCTAssertTrue(cities.waitForExistence(timeout: 8))
        print("REVEAL_TOWN \(Date().timeIntervalSince1970)")
        Thread.sleep(forTimeInterval: 0.65)
        captureTap(cities, "cities")
        let atlas = app.buttons["open-world-atlas"]
        XCTAssertTrue(atlas.waitForExistence(timeout: 8))
        captureTap(atlas, "atlas")
        let zoom = app.buttons["atlas-zoom-in"]
        XCTAssertTrue(zoom.waitForExistence(timeout: 10))
        let map = app.descendants(matching: .any)["atlas-map"].firstMatch
        XCTAssertTrue(map.exists)
        print("REVEAL_ATLAS \(Date().timeIntervalSince1970)")
        func pan(_ x: CGFloat, _ y: CGFloat, _ dx: CGFloat, _ dy: CGFloat) {
            let source = map.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y))
            let target = map.coordinate(withNormalizedOffset: CGVector(dx: x + dx, dy: y + dy))
            source.press(forDuration: 0.04, thenDragTo: target,
                         withVelocity: XCUIGestureVelocity(rawValue: 450), thenHoldForDuration: 0.22)
        }
        pan(0.78, 0.56, -0.40, 0)
        pan(0.23, 0.56, 0.40, 0)
        zoom.tap()
        let sugar = app.buttons["atlas-city-city2"]
        XCTAssertTrue(sugar.exists)
        XCTAssertEqual(sugar.label, english ? "Baker’s Market" : "Şekerpınar")
        for _ in 0..<3 {
            let frame = map.frame
            let marker = sugar.frame
            let dx = (frame.midX - marker.midX) / frame.width
            let dy = (frame.midY - marker.midY) / frame.height
            if max(abs(dx), abs(dy)) < 0.07 { break }
            pan(dx < 0 ? 0.78 : 0.22, dy < 0 ? 0.78 : 0.22,
                max(-0.52, min(0.52, dx)), max(-0.52, min(0.52, dy)))
        }
        zoom.tap()
        zoom.tap()
        let scale = app.staticTexts["atlas-zoom-level"]
        XCTAssertTrue(scale.waitForExistence(timeout: 5))
        XCTAssertEqual(scale.label, "4×")
        XCTAssertTrue(sugar.isHittable)
        XCTAssertLessThan(abs(sugar.frame.midX - map.frame.midX), map.frame.width * 0.33)
        print("REVEAL_FOUR_X \(Date().timeIntervalSince1970)")
        Thread.sleep(forTimeInterval: 1.3)
    }

    func testCaptureCreateEnglish() { english = true; testCaptureCreate() }
    func testCaptureMergeEnglish() { english = true; testCaptureMerge() }
    func testCaptureOrdersEnglish() { english = true; testCaptureOrders() }
    func testCaptureExploreEnglish() { english = true; testCaptureExplore() }
}

final class BoardRenderingReleaseTests: XCTestCase {
    private let app = XCUIApplication(bundleIdentifier: "com.erditaskin.masterland")

    private func checkCity(
        route: String, title: String, producer: String, produced: String,
        upgraded: String, highlightID: String, presetPair: (Int, Int)? = nil,
        initialInvitations: Int = 0
    ) throws {
        continueAfterFailure = false
        app.open(try XCTUnwrap(URL(string: route)))
        let producerButton = app.buttons[producer]
        XCTAssertTrue(producerButton.waitForExistence(timeout: 30), title)
        XCTAssertTrue(app.staticTexts[title].exists)
        if initialInvitations > 0 {
            producerButton.tap()
            let dismiss = app.buttons["dismissReward"]
            for _ in 0..<initialInvitations {
                XCTAssertTrue(dismiss.waitForExistence(timeout: 5), title)
                dismiss.tap()
            }
            XCTAssertFalse(dismiss.exists)
        }
        let energy = app.buttons["stamina"]
        let initialEnergy = try XCTUnwrap(Int(energy.label))
        let highlight = app.descendants(matching: .any).matching(identifier: highlightID).firstMatch
        XCTAssertTrue(highlight.waitForExistence(timeout: 5), title)
        let cells = (0..<48).map { app.buttons["cell-\($0)"] }
        let initialFrame = cells[0].frame
        let initialProduced = cells.filter { $0.exists && $0.label == produced }.count

        for _ in 0..<6 { producerButton.tap() }
        XCTAssertEqual(Int(energy.label), initialEnergy - 6, title)
        XCTAssertEqual(cells.filter { $0.exists && $0.label == produced }.count, initialProduced + 6, title)
        XCTAssertTrue(highlight.exists, title)
        XCTAssertEqual(cells[0].frame, initialFrame)
        let pair: (XCUIElement, XCUIElement)
        if let presetPair {
            pair = (cells[presetPair.0], cells[presetPair.1])
        } else {
            let matches = cells.filter { $0.exists && $0.label == produced }
            XCTAssertGreaterThanOrEqual(matches.count, 2)
            pair = (matches[0], matches[1])
        }

        XCTAssertEqual(pair.0.label, pair.1.label)
        pair.0.press(forDuration: 0.1, thenDragTo: pair.1)
        XCTAssertEqual(pair.0.label, "Boş hücre", title)
        XCTAssertEqual(pair.1.label, upgraded, title)
        XCTAssertEqual(Int(energy.label), initialEnergy - 6, title)
        if presetPair != nil { XCTAssertFalse(highlight.exists, title) }
        else { XCTAssertTrue(highlight.exists, title) }

        let evidence = XCTAttachment(screenshot: app.screenshot())
        evidence.name = title + " Release tahta"
        evidence.lifetime = .keepAlways
        add(evidence)
    }

    func testKarbasanProductionMergeAndOrderHighlight() throws {
        try checkCity(
            route: "masterland-reveal://presentation-review/reveal-create",
            title: "Karbasan", producer: "frostpine-producer-1", produced: "Kar topu",
            upgraded: "Kardan adam gövdesi", highlightID: "partial-order-cell-2"
        )
    }

    func testYelepinarProductionMergeAndOrderHighlight() throws {
        try checkCity(
            route: "masterland-manespring://presentation-review/manespring",
            title: "Yelepınar", producer: "city17-producer-1", produced: "Bakım bezi",
            upgraded: "Hayvan fırçası", highlightID: "ready-order-cell-0", presetPair: (0, 6), initialInvitations: 2
        )
    }

    func testYildizkapiProductionMergeAndOrderHighlight() throws {
        try checkCity(
            route: "masterland-stargate://presentation-review/stargate",
            title: "Yıldızkapı", producer: "city7-producer-1", produced: "Şifalı filiz",
            upgraded: "Öz kesesi", highlightID: "partial-order-cell-1", presetPair: (1, 7)
        )
    }
}

// Run with the local Release QA bundle. Every URL opens a nonpersistent board.
final class BoardInterfaceTests: XCTestCase {
    private let app = XCUIApplication()
    private func openBoard(_ route: String, producer: String) {
        app.open(URL(string: route)!)
        let dialog = XCUIApplication(bundleIdentifier: "com.apple.springboard").alerts.firstMatch
        if dialog.waitForExistence(timeout: 0.6) {
            let accept = dialog.buttons.matching(NSPredicate(format: "label IN %@", ["Aç","Open"])).firstMatch
            if accept.exists { accept.tap() }
        }
        XCTAssertTrue(app.buttons[producer].waitForExistence(timeout: 12), route)
    }
    private func shot(_ name: String) {
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
    override func setUpWithError() throws { continueAfterFailure = false }
    func testAccountAndTown() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer: "frostpine-producer-1")
        let timer = app.descendants(matching: .any)["energy-refill"].firstMatch
        XCTAssertTrue(timer.waitForExistence(timeout: 4))
        let energy = app.buttons["stamina"].frame
        XCTAssertEqual(timer.frame.midX, energy.midX, accuracy: 1)
        XCTAssertGreaterThan(timer.frame.minY, energy.midY)
        XCTAssertLessThan(timer.frame.maxY, energy.maxY)
        shot("energy-refill")
        app.buttons["board-town-progress"].tap()
        XCTAssertTrue(app.buttons["tab-board"].waitForExistence(timeout: 4))
        shot("town")
        app.buttons["tab-board"].tap()
        app.buttons["profile-menu"].tap()
        let edit = app.buttons["accountEditRankingProfile"]
        XCTAssertTrue(edit.waitForExistence(timeout: 5))
        shot("settings")
        edit.tap()
        let portrait = app.buttons["ranking-avatar-4"]
        XCTAssertTrue(portrait.waitForExistence(timeout: 5))
        portrait.tap()
        XCTAssertTrue(portrait.isSelected)
        shot("profile-edit")
        app.buttons["closeRankingProfile"].tap()
        XCTAssertTrue(edit.waitForExistence(timeout: 4))
        let scroll = app.descendants(matching: .any)["pageScroll"].firstMatch
        XCTAssertTrue(scroll.waitForExistence(timeout: 4))
        let motion = app.descendants(matching: .any).matching(identifier: "setting-motion").firstMatch
        if !motion.isHittable { scroll.swipeUp() }
        XCTAssertTrue(motion.isHittable)
        let vibration = app.descendants(matching: .any)["setting-haptics"].firstMatch
        let sound = app.descendants(matching: .any)["setting-sound"].firstMatch
        XCTAssertTrue(vibration.isHittable)
        let initialSound = String(describing: sound.value)
        let initialVibration = String(describing: vibration.value)
        vibration.tap()
        XCTAssertNotEqual(String(describing: vibration.value), initialVibration)
        XCTAssertEqual(String(describing: sound.value), initialSound)
        shot("vibration-off")
        vibration.tap()
        XCTAssertEqual(String(describing: vibration.value), initialVibration)
        let before = String(describing: motion.value)
        motion.tap()
        shot("options")
        XCTAssertNotEqual(String(describing: motion.value), before)
        motion.tap()
        XCTAssertEqual(String(describing: motion.value), before)
        app.buttons["tab-board"].tap()
        XCTAssertTrue(app.buttons["workbench-bag"].waitForExistence(timeout: 4))
    }
    func testAtlasAndMarketPages() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer: "frostpine-producer-1")
        app.buttons["tab-cities"].tap()
        let atlas = app.buttons["open-world-atlas"]
        XCTAssertTrue(atlas.waitForExistence(timeout: 5))
        shot("cities")
        atlas.tap()
        let zoom = app.buttons["atlas-zoom-in"]
        XCTAssertTrue(zoom.waitForExistence(timeout: 5))
        shot("atlas")
        zoom.tap()
        XCTAssertTrue(app.buttons["atlas-zoom-out"].isEnabled)
        app.buttons["atlas-zoom-out"].tap()
        let marker = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'atlas-city-'"))
            .allElementsBoundByIndex.first { $0.isHittable && $0.frame.midY > 145 }
        XCTAssertNotNil(marker)
        marker?.tap()
        let back = app.buttons["atlas-city-close"]
        XCTAssertTrue(back.waitForExistence(timeout: 5))
        shot("atlas-detail")
        back.tap()
        app.buttons["atlas-close"].tap()
        app.buttons["tab-board"].tap()
        app.buttons["workbench-bag"].tap()
        app.buttons["tab-season"].tap()
        XCTAssertTrue(app.buttons["season-ticket-info"].waitForExistence(timeout: 5))
        shot("fair")
        app.buttons["season-ticket-info"].tap()
        app.buttons["season-ticket-info-close"].tap()
        app.buttons["season-ticket-wallet"].tap()
        shot("wallet")
        app.buttons["closePage"].tap()
        XCTAssertTrue(app.buttons["season-ticket-info"].waitForExistence(timeout: 4))
    }
    func testRankAndAvatars() {
        openBoard("masterland://presentation-review/ranking", producer: "ranking-next")
        shot("ranking")
        app.buttons["ranking-next"].tap()
        XCTAssertTrue(app.buttons["rankingPlayer-51"].waitForExistence(timeout: 4))
        app.buttons["ranking-previous"].tap()
        XCTAssertTrue(app.buttons["rankingPlayer-1"].waitForExistence(timeout: 4))
        app.buttons["jumpToRank"].tap()
        let own = app.buttons["rankingPlayer-128"]
        XCTAssertTrue(own.waitForExistence(timeout: 5))
        XCTAssertTrue(own.isHittable)
        shot("my-rank")
        own.tap()
        XCTAssertTrue(app.buttons["closeRankingProfile"].waitForExistence(timeout: 5))
        shot("player")
        app.buttons["closeRankingProfile"].tap()
        openBoard("masterland://presentation-review/ranking-edit", producer: "ranking-avatar-0")
        let portrait = app.buttons["ranking-avatar-1"]
        portrait.tap()
        XCTAssertTrue(portrait.isSelected)
        shot("avatars")
        app.buttons["closeRankingProfile"].tap()
        openBoard("masterland://presentation-review/account-guest", producer: "closePage")
        shot("account")
    }
    func testSeasonOpening() {
        openBoard("masterland://arc-qa/season-300",producer:"season-box-ribbon")
        shot("fair-full")
        let balance = app.staticTexts["season-ticket-balance"]
        XCTAssertTrue(balance.label.contains("300"))
        for remaining in ["296", "292"] {
            app.buttons["season-box-ribbon"].tap()
            let action = app.buttons["season-reveal-action"]
            XCTAssertTrue(action.waitForExistence(timeout: 5))
            func completed(_ labels: [String]) {
                let stage = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in labels.contains(action.label) }, object:nil)
                XCTAssertEqual(XCTWaiter.wait(for:[stage],timeout:6),.completed)
            }
            if remaining == "296" {
                completed(["Aç","Open"])
                shot("surprise")
                action.tap()
            }
            completed(["Pazara dön","Back to market"])
            shot("opening-" + remaining)
            action.tap()
            XCTAssertTrue(balance.waitForExistence(timeout: 4))
            XCTAssertTrue(balance.label.contains(remaining),balance.label)
        }
    }
    func testFairWallet() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer: "frostpine-producer-1")
        app.buttons["workbench-bag"].tap()
        app.buttons["tab-season"].tap()
        let balance = app.staticTexts["season-ticket-balance"]
        let action = app.buttons["season-reveal-action"]
        func check(_ tickets: Int, _ energy: Int, _ gems: Int) {
            XCTAssertTrue(balance.waitForExistence(timeout: 4))
            XCTAssertTrue(balance.label.hasPrefix(String(tickets)))
            XCTAssertEqual(app.buttons["stamina"].label, String(energy))
            XCTAssertEqual(app.buttons["gems"].label, String(gems))
        }
        check(300, 84, 25)
        // This local fixture has a bonus in the first chest. Skip each stage separately.
        app.buttons["season-box-star"].tap()
        XCTAssertTrue(action.waitForExistence(timeout: 3))
        XCTAssertTrue(["Geç","Skip"].contains(action.label))
        action.tap()
        XCTAssertTrue(["Aç","Open"].contains(action.label))
        action.tap()
        XCTAssertTrue(["Geç","Skip"].contains(action.label))
        action.tap()
        XCTAssertTrue(["Pazara dön","Back to market"].contains(action.label))
        action.tap()
        check(260, 170, 34)
        for (box, tickets, energy, gems) in [
            ("pine", 251, 180, 37), ("ribbon", 247, 188, 38),
            ("frost", 231, 212, 43), ("bell", 205, 263, 46)
        ] {
            app.buttons["season-box-" + box].tap()
            // Leave the animation uninterrupted while the native frame sampler is running.
            usleep(3400000)
            XCTAssertTrue(["Pazara dön","Back to market"].contains(action.label))
            shot("fair-" + box)
            action.tap()
            check(tickets, energy, gems)
        }
    }
    func testSharedPlayfield() {
        let cases = [
            ("masterland-reveal","reveal-create","frostpine-producer-1"),
            ("masterland","board-mixed","producer1"),
            ("masterland-undercity","treasurebay","city9-producer-1"),
            ("masterland","badinca","producer10"),
            ("masterland","yalikoru","producer3"),
            ("masterland","demirdere","producer18"),
            ("masterland","ipekyolu","producer23"),
            ("masterland-manespring","manespring","city17-producer-1"),
            ("masterland-stargate","stargate","city7-producer-1"),
            ("masterland-undercity","undercity","city8-producer-1")
        ]
        for (scheme, view, producer) in cases {
            openBoard("\(scheme)://presentation-review/\(view)", producer: producer)
            let first = app.buttons["cell-0"].frame
            let last = app.buttons["cell-47"].frame
            let production = app.buttons[producer].frame
            let mastery = app.buttons["board-town-progress"].frame
            print("WORKBENCH \(view) edges=\(first.minX),\(first.minY),\(last.maxX),\(last.maxY) producer=\(production.minY) mastery=\(mastery.minY)")
            XCTAssertGreaterThan(last.height, 40)
            let side: CGFloat = 10.0 / 3.0
            XCTAssertEqual(production.minX, side, accuracy: 0.5)
            XCTAssertEqual(production.width, (app.frame.width - 2 * side) / 5, accuracy: 0.5)
            XCTAssertLessThan(last.maxY, production.minY)
            XCTAssertLessThan(production.maxY, mastery.minY)
            XCTAssertLessThanOrEqual(mastery.maxX, app.buttons["workbench-bag"].frame.minX + 1)
            XCTAssertEqual(first.minX, 17, accuracy: 0.5)
            XCTAssertEqual(first.minY, 700.0 / 3.0, accuracy: 0.5)
            XCTAssertEqual(first.width, 184.0 / 3.0, accuracy: 0.4)
            XCTAssertEqual(first.height, 170.0 / 3.0, accuracy: 0.4)
            XCTAssertEqual(last.maxX, app.frame.width - first.minX, accuracy: 0.4)
            XCTAssertEqual(last.maxY, first.minY + 8 * first.height, accuracy: 0.5)
            XCTAssertEqual(production.minY, last.maxY + 10, accuracy: 0.5)
            shot(view)
        }
    }
    func testProductionAndHold() {
        let id = "frostpine-producer-1"
        openBoard("masterland-reveal://presentation-review/reveal-create", producer: id)
        let producer = app.buttons[id]
        let stamina = app.buttons["stamina"]
        XCTAssertEqual(stamina.label, "180")
        producer.tap()
        producer.tap()
        XCTAssertEqual(stamina.label, "178")
        let snow = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'cell-' AND label IN %@",["Kar topu", "Snowball"]))
        XCTAssertEqual(snow.count, 2)
        snow.element(boundBy:0).press(forDuration:0.1, thenDragTo:snow.element(boundBy:1))
        XCTAssertEqual(snow.count, 0)
        XCTAssertEqual(stamina.label, "178")
        producer.press(forDuration:0.68)
        XCTAssertTrue(app.descendants(matching:.any)["producerPowerMenu"].waitForExistence(timeout:3))
        XCTAssertEqual(stamina.label, "178")
        shot("power")
    }
    func testDelivery() {
        openBoard("masterland-reveal://presentation-review/reveal-orders", producer:"producer18")
        let card = app.buttons["order-reveal-order-0"]
        XCTAssertTrue(card.waitForExistence(timeout:5))
        let before = app.buttons["gold"].label
        shot("ready")
        card.doubleTap()
        // Keep accessibility snapshots outside the UI frame sample.
        sleep(2)
        XCTAssertTrue(card.waitForNonExistence(timeout:4))
        XCTAssertNotEqual(app.buttons["gold"].label,before)
        XCTAssertTrue(app.buttons["order-reveal-order-1"].exists)
        shot("delivered")
    }
    func testDiscreteInput() {
        checkInput("masterland-stargate://presentation-review/stargate", producer: "city7-producer-1", pair: "cell-7")
    }
    func testBoardCues() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer: "frostpine-producer-1")
        let elements = app.descendants(matching: .any)
        let targets = elements.matching(NSPredicate(format: "identifier BEGINSWITH 'merge-target-'"))
        let source = app.buttons["cell-1"]
        let original = source.frame
        source.tap()
        XCTAssertTrue(elements["selected-cell-1"].waitForExistence(timeout: 2))
        XCTAssertEqual(targets.count, 4)
        for index in [15, 17, 30, 39] {
            XCTAssertTrue(elements["merge-target-\(index)"].exists)
        }
        XCTAssertEqual(source.frame, original)
        shot("selected")
        app.buttons["cell-14"].tap()
        XCTAssertTrue(elements["selected-cell-14"].exists)
        XCTAssertTrue(elements["ready-order-cell-14"].exists)
        XCTAssertFalse(elements["ready-order-cell-36"].exists)
        XCTAssertEqual(targets.count, 0)
        shot("selected-ready")
        app.buttons["cell-0"].tap()
        XCTAssertFalse(elements["selected-cell-14"].exists)
        XCTAssertTrue(elements["ready-order-cell-14"].exists)
        source.tap()
        app.buttons["cell-15"].tap()
        XCTAssertEqual(source.label, app.buttons["cell-0"].label)
        XCTAssertTrue(elements["selected-cell-15"].exists)
        XCTAssertEqual(targets.count, 0)
        shot("after-merge")
        openBoard("masterland-reveal://presentation-review/reveal-workbench-still", producer: "frostpine-producer-1")
        source.tap()
        XCTAssertTrue(elements["selected-cell-1"].exists)
        XCTAssertEqual(targets.count, 4)
        shot("reduced")
        usleep(470000)
        shot("reduced-later")
    }
    func testWorkbenchInput() {
        checkInput("masterland-reveal://presentation-review/reveal-workbench-input", producer: "frostpine-producer-1", pair: "cell-15")
    }
    private func checkInput(_ route: String, producer: String, pair: String) {
        openBoard(route, producer: producer)
        let corner = app.coordinate(withNormalizedOffset: .zero)
        func center(_ id: String) -> XCUICoordinate {
            let box = app.buttons[id].frame
            return corner.withOffset(CGVector(dx: box.midX, dy: box.midY))
        }
        let source = center("cell-1"), empty = center("cell-46"), match = center(pair)
        let group = center(producer)
        let item = app.buttons["cell-1"].label
        let blank = app.buttons["cell-46"].label
        let energy = Int(app.buttons["stamina"].label)!
        XCTAssertEqual(app.buttons[pair].label, item)
        // Leave the finger-up animation and frame log clear of the next accessibility query.
        source.tap()
        sleep(1)
        source.press(forDuration: 0.1, thenDragTo: empty,
                     withVelocity: XCUIGestureVelocity(rawValue: 275), thenHoldForDuration: 0.06)
        sleep(1)
        XCTAssertEqual(app.buttons["cell-1"].label, blank)
        XCTAssertEqual(app.buttons["cell-46"].label, item)
        empty.press(forDuration: 0.1, thenDragTo: match,
                    withVelocity: XCUIGestureVelocity(rawValue: 380), thenHoldForDuration: 0.06)
        sleep(1)
        XCTAssertEqual(app.buttons["cell-46"].label, blank)
        XCTAssertNotEqual(app.buttons[pair].label, item)
        group.doubleTap()
        sleep(1)
        group.press(forDuration: 0.7)
        sleep(1)
        XCTAssertTrue(app.descendants(matching:.any)["producerPowerMenu"].exists)
        XCTAssertEqual(Int(app.buttons["stamina"].label), energy - 2)
    }
    func testGestureWindow() {
        let producer = "city7-producer-1"
        openBoard("masterland-reveal://presentation-review/reveal-merge", producer: producer)
        // This fixture has a known pair. Resolve locations before timing any events.
        let origin = app.coordinate(withNormalizedOffset: .zero)
        func center(_ id: String) -> XCUICoordinate {
            let frame = app.buttons[id].frame
            return origin.withOffset(CGVector(dx: frame.midX, dy: frame.midY))
        }
        let group = center(producer)
        let source = center("cell-19")
        let target = center("cell-21")
        let original = app.buttons["cell-21"].label
        XCTAssertEqual(original, app.buttons["cell-19"].label)
        group.doubleTap()
        source.press(forDuration: 0.10, thenDragTo: target)
        group.press(forDuration: 0.7)
        sleep(3)
        XCTAssertNotEqual(original, app.buttons["cell-21"].label)
        XCTAssertTrue(app.descendants(matching:.any)["producerPowerMenu"].exists)
        XCTAssertEqual(app.buttons["stamina"].label, "178")
    }
    func testNavigationAndEnglish() {
        let producer = "frostpine-producer-1"
        openBoard("masterland-reveal://presentation-review/reveal-create?lang=en", producer: producer)
        app.buttons["workbench-bag"].tap()
        XCTAssertTrue(app.buttons["tab-orders"].waitForExistence(timeout: 4))
        XCTAssertEqual(app.buttons["tab-orders"].label, "Orders")
        shot("english")
        for id in ["tab-orders", "board-collection", "board-town-progress", "cityAchievementsHUD", "tab-cities", "tab-season", "tab-market"] {
            if !["tab-orders", "board-town-progress", "tab-cities"].contains(id) {
                app.buttons["workbench-bag"].tap()
            }
            app.buttons[id].tap()
            let back = app.buttons["tab-board"]
            XCTAssertTrue(back.waitForExistence(timeout: 4), id)
            if id == "tab-orders" { shot("orders-page") }
            back.tap()
            XCTAssertTrue(app.buttons[producer].waitForExistence(timeout: 4), id)
        }
        XCTAssertEqual(app.buttons["stamina"].label, "180")
    }
    func testWorkbenchDelivery() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer:"frostpine-producer-1")
        let first = app.buttons["order-workbench-0"]
        XCTAssertTrue(first.waitForExistence(timeout:4))
        XCTAssertEqual(app.buttons["stamina"].label,"84")
        let single = app.buttons["order-workbench-1"]
        let triple = app.buttons["order-workbench-2"]
        XCTAssertTrue(first.isHittable && single.isHittable && triple.isHittable)
        XCTAssertGreaterThan(first.frame.width, single.frame.width)
        XCTAssertGreaterThan(triple.frame.width, first.frame.width)
        XCTAssertLessThanOrEqual(triple.frame.maxX, app.frame.maxX)
        shot("workbench-three")
        triple.swipeLeft()
        sleep(1)
        XCTAssertTrue(app.buttons["order-workbench-4"].isHittable)
        shot("workbench-scrolled")
        triple.swipeRight()
        sleep(1)
        XCTAssertTrue(first.isHittable)
        let before=app.buttons["gold"].label
        first.doubleTap()
        let achievement = app.descendants(matching:.any)["achievement-notice"]
        XCTAssertTrue(achievement.waitForExistence(timeout:3))
        XCTAssertTrue(achievement.waitForNonExistence(timeout:3))
        XCTAssertTrue(first.waitForNonExistence(timeout:3))
        XCTAssertNotEqual(app.buttons["gold"].label,before)
        XCTAssertEqual(app.buttons["cell-14"].label,app.buttons["cell-0"].label)
        XCTAssertEqual(app.buttons["cell-27"].label,app.buttons["cell-0"].label)
        XCTAssertNotEqual(app.buttons["cell-36"].label,app.buttons["cell-0"].label)
        shot("workbench-delivered")
    }
    func testBagUpdates() {
        openBoard("masterland://presentation-review/board-mixed", producer:"producer1")
        let bag = app.buttons["workbench-bag"]
        XCTAssertTrue(app.descendants(matching: .any)["bag-news"].waitForExistence(timeout: 4))
        bag.tap()
        let collection = app.buttons["board-collection"]
        let achievements = app.buttons["cityAchievementsHUD"]
        XCTAssertTrue(collection.waitForExistence(timeout: 3))
        XCTAssertTrue(collection.label.contains("1 yeni") || collection.label.contains("1 new"))
        let pending = achievements.label
        XCTAssertTrue(pending.contains("2 yeni") || pending.contains("2 new"))
        shot("bag-news")
        collection.tap()
        XCTAssertTrue(app.buttons["tab-board"].waitForExistence(timeout: 4))
        app.buttons["tab-board"].tap()
        bag.tap()
        XCTAssertTrue(collection.waitForExistence(timeout: 3))
        XCTAssertFalse(collection.label.contains("1 yeni") || collection.label.contains("1 new"))
        XCTAssertEqual(achievements.label, pending)
        achievements.tap()
        XCTAssertTrue(app.buttons["tab-board"].waitForExistence(timeout: 4))
        app.buttons["tab-board"].tap()
        XCTAssertTrue(bag.waitForExistence(timeout: 4))
        XCTAssertFalse(app.descendants(matching: .any)["bag-news"].exists)
    }
    func testWorkbenchPageDelivery() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer:"frostpine-producer-1")
        app.buttons["workbench-bag"].tap()
        app.buttons["tab-orders"].tap()
        let first = app.buttons["order-detail-workbench-0"]
        XCTAssertTrue(first.waitForExistence(timeout:4))
        first.tap()
        XCTAssertTrue(first.waitForNonExistence(timeout:4))
        app.buttons["tab-board"].tap()
        XCTAssertTrue(app.buttons["workbench-bag"].waitForExistence(timeout:4))
        XCTAssertFalse(app.buttons["order-workbench-0"].exists)
        XCTAssertTrue(app.buttons["gold"].label.hasSuffix("508"))
    }
    func testWorkbenchTicketEdges() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer:"frostpine-producer-1")
        let triple = app.buttons["order-workbench-2"]
        XCTAssertTrue(triple.waitForExistence(timeout:4))
        triple.coordinate(withNormalizedOffset:CGVector(dx:0.95,dy:0.12)).tap()
        let last = app.buttons["guide-item-frostpine-item-5-7"]
        XCTAssertTrue(last.waitForExistence(timeout:4))
        XCTAssertTrue(last.isSelected)
        let middle = app.buttons["guide-item-frostpine-item-4-10"]
        middle.tap()
        XCTAssertTrue(middle.isSelected)
        XCTAssertFalse(last.isSelected)
        shot("ticket-choose")
        app.buttons["closePage"].tap()
        triple.coordinate(withNormalizedOffset:CGVector(dx:0.49,dy:0.89)).tap()
        XCTAssertTrue(middle.waitForExistence(timeout:4))
        XCTAssertTrue(middle.isSelected)
    }
    func testWorkbenchOrderGuide() {
        openBoard("masterland-reveal://presentation-review/reveal-workbench", producer:"frostpine-producer-1")
        app.buttons["next-order"].tap()
        sleep(1)
        let item = app.buttons["order-item-workbench-3-frostpine-item-1-5"]
        XCTAssertTrue(item.isHittable)
        item.tap()
        XCTAssertTrue(app.descendants(matching:.any)["orderGuide"].waitForExistence(timeout: 4))
    }
    func testWorkbenchTour() {
        // Keep the accessibility snapshot outside all transition and burst samples.
        app.open(URL(string: "masterland-reveal://presentation-review/reveal-workbench-tour")!)
        let dialog = XCUIApplication(bundleIdentifier: "com.apple.springboard").alerts.firstMatch
        if dialog.exists {
            let accept = dialog.buttons.matching(NSPredicate(format: "label IN %@", ["Aç", "Open"])).firstMatch
            if accept.exists { accept.tap() }
        }
        sleep(10)
        XCTAssertEqual(app.buttons["stamina"].label, "76")
        XCTAssertTrue(app.buttons["frostpine-producer-1"].exists)
    }
    func testFrameWindow() {
        openBoard("masterland-reveal://presentation-review/reveal-create-profile-animation", producer:"frostpine-producer-1")
        // The local profile runs 20 productions and 10 merges over 7.8 seconds.
        sleep(11)
        XCTAssertEqual(app.buttons["stamina"].label, "160")
        shot("production-merge")
    }
}
