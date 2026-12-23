import { memo, type ReactNode } from "react";
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { cardFace, pageSurface } from "./pageTheme";
import { DesignBox, DesignSurface, type DesignRect } from "./DesignSpace";

/** Composition slots keep data and actions outside the visual material layer. */
export const PaperCard = memo(function PaperCard({
  children,
  header,
  footer,
  selected = false,
  style,
  testID,
  designRect,
  danger = false,
  variant = "paper",
}: {
  children?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  designRect?: DesignRect;
  danger?: boolean;
  variant?: "paper" | "order";
}) {
  if (designRect) {
    const [x, y, w, h] = designRect;
    const face = danger ? cardFace.danger : selected ? cardFace.selected : cardFace.normal;
    return (
      <>
        <DesignSurface
          rect={[x, y + 5, w, h]}
          fill="#06162e"
          radius={variant === "order" ? 24 : 36}
        />
        <DesignSurface
          rect={designRect}
          fill={face.top}
          end={face.base}
          stroke={face.edge}
          radius={variant === "order" ? 24 : 36}
          line={selected ? 4 : 3}
        />
        <DesignSurface
          rect={[x + 8, y + 8, w - 16, h - 16]}
          stroke={selected ? "#93ffde40" : "#c7eaff18"}
          radius={variant === "order" ? 20 : 29}
        />
        {children && (
          <DesignBox rect={designRect} testID={testID}>
            {header}
            {children}
            {footer}
          </DesignBox>
        )}
      </>
    );
  }
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        danger ? pageSurface.danger : selected ? pageSurface.selected : pageSurface.card,
        style,
      ]}
    >
      {header}
      {children}
      {footer}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { padding: 12, borderRadius: 16, marginBottom: 10, gap: 10 },
});
