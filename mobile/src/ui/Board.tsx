import { cuts } from "./workbenchArt";
import { BOARD_ROWS } from "../game/grid";
import { displayText } from "../i18n/display";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Image, View, StyleSheet, type GestureResponderEvent, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  makeMutable,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { boardItemArtwork } from "./Art";
import { productArt } from "./boardArt";
import { ArrivalEffect } from "./BoardMotion";
import { type Arrival } from "./flightPath";

import { ReadyGlow, ReadyIcon } from "./ReadyGlow";
import { DesignImage, DesignSpace } from "./DesignSpace";

import { BoardFocus, type BoardFocusHandle, MergeFrame, ReadyCheck } from "./BoardCues";
import { hitCell, mergeTargets } from "../game/boardInput";
import { product, type Tile, type Result } from "../game/engine";
function PieceImage({
  item,
  width,
  height,
}: {
  item: string;
  width: number;
  height: number;
}) {
  const cellSize = Math.min(width, height);
  const sprite = productArt[item];
  if (sprite)
    return (
      <View
        style={{
          width,
          height,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={sprite}
          resizeMode="contain"
          fadeDuration={0}
          style={{
            width: width * 0.885,
            height: cellSize * 0.91,
            shadowColor: "#301607",
            shadowOpacity: 0.53,
            shadowRadius: 2,
            shadowOffset: { width: 0, height: 2 },
          }}
        />
      </View>
    );
  const artwork = boardItemArtwork(item);
  let size = Math.min(cellSize, cellSize * 0.84 + 5);
  if (item.startsWith("city17-item-3-")) size = cellSize * 0.98;
  else if (
    item.startsWith("city17-item-") ||
    item.startsWith("city7-item-") ||
    item.startsWith("city8-item-") ||
    item.startsWith("city9-item-")
  )
    size = Math.min(cellSize, size + cellSize * 0.05);
  return (
    <View
      style={{
        width,
        height,
        shadowColor: "#331708",
        shadowOpacity: 0.47,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 2,
      }}
    >
      <DesignSpace scale={1}>
        <DesignImage
          source={artwork.source}
          crop={artwork.crop}
          rect={[(width - size) / 2, (height - size) / 2, size, size]}
          fit
        />
      </DesignSpace>
    </View>
  );
}

type Translation = { x: number; y: number; press: number };
const resting = { x: 0, y: 0, press: 0 };
const Piece = memo(
  function Piece({
    tile,
    index,
    columns,
    cellWidth,
    cellHeight,
    dragID,
    reduced,
    ready,
    readyPulse,
    animateReadyIcons,
    arrival,
    translation,
  }: {
    tile: Tile;
    index: number;
    columns: number;
    cellWidth: number;
    cellHeight: number;
    dragID: SharedValue<string>;
    reduced: boolean;
    ready: boolean;
    readyPulse: SharedValue<number>;
    animateReadyIcons: boolean;
    arrival?: Arrival;
    translation: SharedValue<Translation>;
  }) {
    const [flight, setFlight] = useState(reduced ? undefined : arrival);
    const finish = useCallback(() => setFlight(undefined), []);
    const moving = !reduced && flight;
    // The image stays mounted from touch-down through drop. Only the moving
    // tile subscribes to its own pointer coordinates.
    const style = useAnimatedStyle(() => {
      const { x, y, press } = translation.get();
      const lifted = x !== 0 || y !== 0;
      return {
        zIndex: lifted ? 12 : moving ? 4 : 0,
        transform: [
          { translateX: x },
          { translateY: y },
          { scale: reduced ? 1 : lifted ? 1.08 : 1 - 0.065 * press },
        ],
      };
    });
    const artwork = <PieceImage item={tile.item} width={cellWidth} height={cellHeight} />;
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            left: (index % columns) * cellWidth,
            top: Math.floor(index / columns) * cellHeight,
            width: cellWidth,
            height: cellHeight,
            alignItems: "center",
            justifyContent: "center",
          },
          style,
        ]}
      >
        {flight && !reduced ? (
          <ArrivalEffect arrival={flight} onEnd={finish}>
            {artwork}
          </ArrivalEffect>
        ) : (
          <ReadyIcon
            pulse={readyPulse}
            active={ready && animateReadyIcons && !reduced}
            dragID={dragID}
            tileID={tile.id}
            testID={`ready-icon-cell-${index}`}
          >
            {artwork}
          </ReadyIcon>
        )}
        {ready && !moving && <ReadyCheck pulse={readyPulse} dragID={dragID} tileID={tile.id} />}
      </Animated.View>
    );
  },
  (a, b) =>
    a.tile.id === b.tile.id &&
    a.tile.item === b.tile.item &&
    a.index === b.index &&
    a.columns === b.columns &&
    a.cellWidth === b.cellWidth &&
    a.cellHeight === b.cellHeight &&
    a.reduced === b.reduced &&
    a.ready === b.ready &&
    a.readyPulse === b.readyPulse &&
    a.animateReadyIcons === b.animateReadyIcons &&
    a.translation === b.translation &&
    a.dragID === b.dragID,
);

const OrderHighlight = memo(function OrderHighlight({
  index,
  ready,
  readyPulse,
  tileID,
  dragID,
}: {
  index: number;
  ready: boolean;
  readyPulse: SharedValue<number>;
  tileID: string;
  dragID: SharedValue<string>;
}) {
  const visibility = useAnimatedStyle(() => ({
    opacity: dragID.get() === tileID ? 0 : 1,
  }));
  return (
    <Animated.View
      testID={(ready ? "ready-order-cell-" : "partial-order-cell-") + index}
      collapsable={false}
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, visibility]}
    >
      <Image
        source={cuts.ready[0]}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: "absolute",
          left: "-13.068%",
          top: "-14.557%",
          width: "126.136%",
          height: "129.114%",
          opacity: ready ? 1 : 0.48,
        }}
      />
      <View style={{
        position: "absolute", inset: 1, borderRadius: 8,
        borderWidth: ready ? 2.5 : 1.75,
        borderColor: ready ? "#96f23b" : "#277568",
        backgroundColor: ready ? "#6de82e61" : "#14876d38",
      }}>
        {ready && <ReadyGlow pulse={readyPulse} radius={5.5} />}
      </View>
    </Animated.View>
  );
});

const BoardGrid = memo(function BoardGrid({
  board,
  readyOrderItems,
  partialOrderItems,
  readyPulse,
  dragID,
  columns,
  cellWidth,
  cellHeight,
}: {
  board: (Tile | null)[];
  readyOrderItems: ReadonlySet<string>;
  partialOrderItems: ReadonlySet<string>;
  readyPulse: SharedValue<number>;
  dragID: SharedValue<string>;
  columns: number;
  cellWidth: number;
  cellHeight: number;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: columns * BOARD_ROWS }, (_, i) => {
        const tile = board[i];
        const item = tile?.id;
        const ready = item !== undefined && readyOrderItems.has(item);
        const partial = item !== undefined && partialOrderItems.has(item);
        if (!ready && !partial) return null;
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: (i % columns) * cellWidth,
              top: Math.floor(i / columns) * cellHeight,
              width: cellWidth,
              height: cellHeight,
            }}
          >
            {tile && (ready || partial) && (
              <OrderHighlight
                index={i}
                ready={ready}
                readyPulse={readyPulse}
                tileID={tile.id}
                dragID={dragID}
              />
            )}
          </View>
        );
      })}
    </View>
  );
});
type CellInput = {
  start: (index: number, event: GestureResponderEvent) => void;
  tap: (index: number) => void;
  select: (index: number) => void;
};

const CellTarget = memo(function CellTarget({ index, label, selected, style, input }: {
  index: number;
  label: string;
  selected: boolean;
  style: ViewStyle;
  input: { current: CellInput };
}) {
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: selected ? "Seçili" : "" }}
      testID={"cell-" + index}
      onTouchStart={(event) => input.current.start(index, event)}
      onAccessibilityTap={() => input.current.tap(index)}
      onAccessibilityEscape={() => input.current.select(-1)}
      style={style}
    />
  );
});

export const Board = memo(function Board({
  board,
  readyOrderItems,
  partialOrderItems,
  readyPulse,
  arrival,
  animateReadyIcons = true,
  paused,
  columns,
  cellWidth,
  cellHeight,
  frameInset,
  selected,
  selectedMatches,
  reduced,
  onSelect,
  onTap,
  onMove,
  onInfo,
}: {
  board: (Tile | null)[];
  readyOrderItems: ReadonlySet<string>;
  partialOrderItems: ReadonlySet<string>;
  readyPulse: SharedValue<number>;
  animateReadyIcons?: boolean;
  paused: boolean;
  arrival?: Arrival & { tileID: string };
  language?: string;
  columns: number;
  cellWidth: number;
  cellHeight: number;
  frameInset: number;
  selected: number | null;
  selectedMatches: number[];
  reduced: boolean;
  onSelect: (i: number) => void;
  onTap: (i: number) => void;
  onMove: (from: number, to: number, expected: string) => Result | null;
  onInfo: (i: number) => void;
}) {
  const translations = useMemo(
    () => Array.from({ length: columns * BOARD_ROWS }, () => makeMutable<Translation>({ ...resting })),
    [columns],
  );
  const dragID = useSharedValue("");
  const focus = useRef<BoardFocusHandle>(null);
  const selectedTile = selected !== null && board[selected] ? selected : null;
  const hover = useSharedValue(-1);
  const hoverStyle = useAnimatedStyle(() => {
    const i = hover.get();
    return {
      opacity: i < 0 ? 0 : 1,
      transform: [
        { translateX: (i % columns) * cellWidth },
        { translateY: Math.floor(i / columns) * cellHeight },
      ],
    };
  });
  const touch = useRef<{
    index: number;
    pageX: number;
    pageY: number;
    localX: number;
    localY: number;
    startedAt: number;
    moving: boolean;
    hover: number;
    matches: number[];
    tile: Tile | null;
  } | null>(null);
  useEffect(() => {
    if (!paused || !touch.current) return;
    translations[touch.current.index]?.set({ ...resting });
    touch.current = null;
    hover.set(-1);
    dragID.set("");
  }, [paused, translations, dragID, hover]);
  const finishDrag = (index: number, success: boolean) => {
    focus.current?.setDragTargets(null);
    hover.set(-1);
    const target = translations[index]!;
    const expected = board[index]?.id;
    if (success || reduced) {
      target.set({ ...resting });
      dragID.set("");
    } else {
      target.set(
        withTiming({ ...resting }, { duration: 140, easing: Easing.out(Easing.cubic) }, (done) => {
          if (done && dragID.get() === expected) dragID.set("");
        }),
      );
    }
  };
  const trackTouchStart = (index: number, event: GestureResponderEvent) => {
    if (event.nativeEvent.touches.length !== 1) {
      if (touch.current) finishDrag(touch.current.index, true);
      touch.current = null;
      return;
    }
    const { pageX, pageY, locationX, locationY, timestamp } = event.nativeEvent;
    if (board[index]) {
      const motion = translations[index]!;
      cancelAnimation(motion);
      motion.set(withTiming({ ...resting, press: 1 }, { duration: 65 }));
    }
    touch.current = {
      index,
      moving: false,
      hover: -1,
      matches: [],
      pageX,
      pageY,
      localX: (index % columns) * cellWidth + locationX,
      localY: Math.floor(index / columns) * cellHeight + locationY,
      startedAt: timestamp,
      tile: board[index] ?? null,
    };
  };

  // One coordinate write per native move. The existing tile follows it without
  // rebuilding the board, and only a release can commit a move.
  const trackTouchMove = (event: GestureResponderEvent) => {
    const input = touch.current;
    if (!input?.tile || event.nativeEvent.touches.length !== 1) return;
    const x = event.nativeEvent.pageX - input.pageX;
    const y = event.nativeEvent.pageY - input.pageY;
    if (!input.moving) {
      if (x * x + y * y < 25) return;
      input.moving = true;
      input.matches = selectedTile === input.index ? selectedMatches : mergeTargets(board, input.index);
      focus.current?.setDragTargets(input.matches);
      dragID.set(input.tile.id);
    }
    translations[input.index]!.set({ x, y, press: 0 });
    const to = hitCell(input.localX + x, input.localY + y, cellWidth, cellHeight, columns);
    const next = to !== null && input.matches.includes(to) ? to : -1;
    if (next !== input.hover) {
      input.hover = next;
      hover.set(next);
    }
  };

  const trackTouchEnd = (event: GestureResponderEvent) => {
    const input = touch.current;
    touch.current = null;
    if (!input) return;
    const x = event.nativeEvent.pageX - input.pageX;
    const y = event.nativeEvent.pageY - input.pageY;
    if (input.moving || x * x + y * y >= 25) {
      if (!input.tile) return;
      const to = hitCell(input.localX + x, input.localY + y, cellWidth, cellHeight, columns);
      const result = to !== null && to !== input.index ? onMove(input.index, to, input.tile.id) : null;
      finishDrag(input.index, result?.kind === "merge" || result?.kind === "move");
    } else {
      if (input.tile) translations[input.index]!.set(withTiming({ ...resting }, { duration: 105 }));
      if (input.tile && event.nativeEvent.timestamp - input.startedAt >= 450) onInfo(input.index);
      else onTap(input.index);
    }
  };

  const cancelTouch = () => {
    if (touch.current?.tile) finishDrag(touch.current.index, false);
    touch.current = null;
  };

  // A stable target reads the latest committed board even when its label is unchanged.
  const input = useRef<CellInput>({ start: trackTouchStart, tap: onTap, select: onSelect });
  useLayoutEffect(() => {
    input.current = { start: trackTouchStart, tap: onTap, select: onSelect };
  });

  const [initialTile] = useState(arrival?.tileID);
  // Keep the original last row attached to its rounded bottom corners.
  const backdrop = useMemo(
    () => (
      <Image
        source={cuts.board[0]}
        pointerEvents="none"
        accessible={false}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: "absolute",
          left: (-67 * cellWidth) / 176,
          top: (-53 * cellHeight) / 158,
          width: (1190 * cellWidth) / 176,
          height: (1383 * cellHeight) / 158,
        }}
      />
    ),
    [cellWidth, cellHeight],
  );
  const cellPositions = useMemo(
    () =>
      Array.from({ length: board.length }, (_, index) => ({
        position: "absolute" as const,
        left: (index % columns) * cellWidth,
        top: Math.floor(index / columns) * cellHeight,
        width: cellWidth,
        height: cellHeight,
      })),
    [board.length, columns, cellWidth, cellHeight],
  );

  return (
    <View
      testID="mergeBoard"
      style={{
        width: cellWidth * columns + 2 * frameInset,
        height: cellHeight * BOARD_ROWS + 2 * frameInset,
        padding: frameInset,
        backgroundColor: "transparent",
      }}
    >
      {backdrop}
      <View
        style={{
          width: cellWidth * columns,
          height: cellHeight * BOARD_ROWS,
          backgroundColor: "transparent",
        }}
      >
        <BoardGrid
          board={board}
          columns={columns}
          readyOrderItems={readyOrderItems}
          partialOrderItems={partialOrderItems}
          readyPulse={readyPulse}
          dragID={dragID}
          cellWidth={cellWidth}
          cellHeight={cellHeight}
        />
        {!paused && (
          <BoardFocus
            ref={focus}
            selected={selectedTile}
            matches={selectedMatches}
            positions={cellPositions}
            reduced={reduced}
          />
        )}
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", width: cellWidth, height: cellHeight }, hoverStyle]}
        >
          <MergeFrame state="hover" />
        </Animated.View>
        {board.map((t, i) =>
          t ? (
            <Piece
              key={t.id}
              translation={translations[i]!}
              arrival={t.id === arrival?.tileID && t.id !== initialTile ? arrival : undefined}
              ready={readyOrderItems.has(t.id)}
              readyPulse={readyPulse}
              animateReadyIcons={animateReadyIcons}
              tile={t}
              index={i}
              columns={columns}
              cellWidth={cellWidth}
              cellHeight={cellHeight}
              dragID={dragID}
              reduced={reduced}
            />
          ) : null,
        )}
        <View
          collapsable={false}
          style={StyleSheet.absoluteFill}
          onTouchMove={trackTouchMove}
          onTouchEnd={trackTouchEnd}
          onTouchCancel={cancelTouch}
        >
          {board.map((t, i) => (
            <CellTarget
              key={i}
              index={i}
              label={displayText(t ? product(t.item).name : "Boş hücre")}
              selected={selected === i}
              style={cellPositions[i]!}
              input={input}
            />
          ))}
        </View>
      </View>
    </View>
  );
});
