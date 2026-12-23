import { selectionAsync } from "expo-haptics";

// A resolved native call confirms the request, not that iOS drove the motor.
export async function producerHaptic() {
  try {
    await selectionAsync();
    return true;
  } catch {
    return false;
  }
}
