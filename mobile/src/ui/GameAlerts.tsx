import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Modal, ScrollView, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { gameStore } from "../state/store";
import { accountText } from "../i18n/locale";
import { AppButton, Label } from "./Controls";
import { ModalCard } from "./ModalCard";

type Choice = { text: string; style?: "cancel" | "destructive"; onPress?: () => void };
type Notice = { title: string; body?: string; choices: Choice[] };
type Show = (title: string, body?: string, choices?: Choice[]) => void;
const Context = createContext<Show | null>(null);

export function useGameAlert() {
  const show = useContext(Context);
  if (!show) throw new Error("Missing GameAlerts");
  return show;
}

export function GameAlerts({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Notice[]>([]);
  const handled = useRef<Notice | null>(null);
  const reduced = useReducedMotion();
  const show = useCallback<Show>((title, body, choices) => {
    const notice = { title, body, choices: choices ?? [{ text: accountText("Tamam", "OK") }] };
    setQueue((items) => [...items, notice]);
  }, []);
  const current = queue[0];
  const select = (choice?: Choice) => {
    if (!current || handled.current === current) return;
    handled.current = current;
    setQueue((items) => items.slice(1));
    choice?.onPress?.();
  };
  return (
    <Context.Provider value={show}>
      {children}
      {current && (
        <Modal transparent onRequestClose={() => select(current.choices.find((c) => c.style === "cancel"))}>
          <SafeAreaView style={{ flex: 1, backgroundColor: "#04132bd4" }}>
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                alignItems: "center",
                justifyContent: "center",
                padding: 20,
              }}
            >
              <View testID="game-alert" accessibilityViewIsModal style={{ width: "100%", maxWidth: 380 }}>
                <ModalCard reduced={reduced || !!gameStore.get().save.reducedMotion}>
                  <Label title size={23} color="#ffda8e" style={{ textAlign: "center" }}>
                    {current.title}
                  </Label>
                  {!!current.body && (
                    <Label size={16} color="#fff7e6" style={{ textAlign: "center", lineHeight: 23 }}>
                      {current.body}
                    </Label>
                  )}
                  {current.choices.map((choice) => (
                    <AppButton
                      key={choice.text}
                      text={choice.text}
                      tone={
                        choice.style === "destructive"
                          ? "danger"
                          : choice.style === "cancel"
                            ? "secondary"
                            : "primary"
                      }
                      onPress={() => select(choice)}
                    />
                  ))}
                </ModalCard>
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </Context.Provider>
  );
}
