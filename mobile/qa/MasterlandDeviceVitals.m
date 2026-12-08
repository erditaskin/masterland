#import <React/RCTBridgeModule.h>
#import <UIKit/UIKit.h>

@interface MasterlandDeviceVitals : NSObject <RCTBridgeModule>
@end

@implementation MasterlandDeviceVitals
RCT_EXPORT_MODULE()

RCT_EXPORT_METHOD(snapshot:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    if (![[NSBundle mainBundle].bundleIdentifier isEqualToString:@"com.erditaskin.masterland.performance"]) {
      resolve(nil);
      return;
    }
    UIDevice *device = UIDevice.currentDevice;
    device.batteryMonitoringEnabled = YES;
    NSProcessInfo *process = NSProcessInfo.processInfo;
    NSArray *thermalStates = @[@"nominal", @"fair", @"serious", @"critical"];
    NSArray *batteryStates = @[@"unknown", @"unplugged", @"charging", @"full"];
    NSInteger thermal = process.thermalState;
    NSInteger battery = device.batteryState;
    resolve(@{
      @"thermalState": thermal >= 0 && thermal < thermalStates.count ? thermalStates[thermal] : @"unknown",
      @"batteryState": battery >= 0 && battery < batteryStates.count ? batteryStates[battery] : @"unknown",
      @"batteryLevel": device.batteryLevel >= 0 ? @(device.batteryLevel) : NSNull.null,
      @"brightness": @(UIScreen.mainScreen.brightness),
      @"lowPowerMode": @(process.lowPowerModeEnabled),
    });
  });
}
@end
