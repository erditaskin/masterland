import { memo } from "react";
import { View, type ImageSourcePropType } from "react-native";
import { AppButton, Button } from "./Controls";
import { standardArtForCity } from "./standardCityArt";
import { PaperCard } from "./PagePrimitives";
import { useCityTheme } from "./CityThemeProvider";
import {
  DesignBox,
  DesignImage,
  DesignSpace,
  DesignSurface,
  DesignText,
  useDesignSpace,
} from "./DesignSpace";

/** Selection and travel are separate actions; an illustrated stamp is never a fake button. */
export const CityCard = memo(function CityCard({
  id,
  title,
  scene,
  status,
  requirement,
  cityProgress,
  current,
  selected,
  action,
  disabled,
  onSelect,
  onAction,
}: {
  id: string;
  title: string;
  scene: ImageSourcePropType;
  width: number;
  status: string;
  requirement?: string;
  cityProgress?: { label: string; fill: number };
  current: boolean;
  selected: boolean;
  action: string;
  disabled: boolean;
  onSelect: () => void;
  onAction: () => void;
}) {
  const theme = useCityTheme(),
    { scale } = useDesignSpace();
  return (
    <View style={{ width: 1062 * scale, height: 340 * scale }}>
      <DesignSpace scale={scale} x={72} y={712}>
        <PaperCard designRect={[90, 716, 1026, 334]} selected={current} />
        <DesignImage
          source={(id === "city2" && standardArtForCity(id)?.scene) || scene}
          rect={[113, 739, 520, 288]}
          crop={id === "city2" ? [0, 130, 1206, 630] : [0, 130, 789, 430]}
          radius={25}
        />
        <DesignBox rect={[113, 739, 520, 288]}>
          <Button
            testID={`jump-${id}`}
            label={title}
            selected={selected}
            onPress={onSelect}
            style={{ flex: 1 }}
          >
            <View />
          </Button>
        </DesignBox>
        {cityProgress && (
          <>
            <DesignSurface rect={[135, 939, 476, 58]} fill="#1b3029df" radius={15} />
            <DesignText rect={[135, 939, 476, 58]} size={30} bold color="#fff3d6" align="center" fit>{cityProgress.label}</DesignText>
            <DesignSurface rect={[146, 1001, 454, 11]} fill="#eee1c2" radius={6} />
            {cityProgress.fill > 0 && <DesignSurface rect={[146, 1001, 454 * cityProgress.fill, 11]} fill="#79bb4c" radius={6} />}
          </>
        )}
        <DesignText rect={[662, 742, 410, 83]} size={58} bold fit>
          {title}
        </DesignText>
        <DesignText
          rect={[662, 823, 410, requirement ? 40 : 54]}
          size={requirement ? 30 : 36}
          fit
          color={
            current
              ? id !== "city1"
                ? theme.primary
                : "#34852b"
              : theme.mutedInk
          }
        >
          {status}
        </DesignText>
        {requirement && <DesignText rect={[662, 863, 410, 44]} size={29} fit color={theme.mutedInk}>
          {requirement}
        </DesignText>}
        <AppButton
          designRect={requirement ? [670, 914, 395, 108] : [670, 900, 395, 122]}
          text={action}
          testID={`travel-${id}`}
          disabled={disabled}
          onPress={onAction}
        />
      </DesignSpace>
    </View>
  );
});
