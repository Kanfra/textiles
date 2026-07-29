import React, { useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import {
  Canvas, Path, Group, Rect, LinearGradient, vec, Line, Skia,
} from '@shopify/react-native-skia';
import { useProjectStore } from '../store/projectStore';
import { KENTE_MOTIFS } from '../constants/motifs';
import { Band } from '../store/projectStore';

interface KenteGridProps {
  cellSize?: number;
  canvasRef?: any;
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
}
function rgba(hex: string, alpha: number, shift = 0) {
  const { r, g, b } = hexToRgb(hex);
  const c = (v: number) => Math.max(0, Math.min(255, v + shift));
  return `rgba(${c(r)},${c(g)},${c(b)},${alpha})`;
}

export default function KenteGrid({ cellSize = 40, canvasRef }: KenteGridProps) {
  const {
    currentProject, isSelectMode, toggleCellSelected,
    showGridBorders, activeYarnStyle, repeatStrips = 1,
  } = useProjectStore();

  const gridCols = currentProject?.canvasData.gridCols || 0;
  const gridRows = currentProject?.canvasData.gridRows || 0;
  const backgroundColor = currentProject?.canvasData.backgroundColor || '#000000';
  const grid = currentProject?.grid || [];
  const bands: Band[] = currentProject?.bands || [];

  // ── Strip layout — 2 warp columns per Kente strip, with visible gap between strips ──
  const stripCols = 2;
  const stripGap  = 16;
  const numStrips = Math.ceil(gridCols / stripCols);
  const canvasWidth  = gridCols * cellSize + Math.max(0, numStrips - 1) * stripGap;
  const canvasHeight = gridRows * cellSize;

  // Pixel x-position of grid column c (accounts for strip gaps)
  const getX = (c: number) => c * cellSize + Math.floor(c / stripCols) * stripGap;

  // Thread band geometry
  const weftH   = Math.max(3, Math.round(cellSize * 0.30));
  const weftOff = Math.round((cellSize - weftH) / 2);

  // Warp shading colours (derived from canvas background)
  const warpEdge  = rgba(backgroundColor, 0.85, -60);
  const warpLight = rgba(backgroundColor, 0.55, +55);
  const weftEdge  = rgba(backgroundColor, 0.80, -48);
  const weftLight = rgba(backgroundColor, 0.50, +45);
  const edgeLine  = rgba(backgroundColor, 1.00, -75);

  // ── Zigzag paths (smooth sine-wave using quadratic Bézier) ──────────
  const zigzagPaths = useMemo(() => {
    if (activeYarnStyle !== 'zigzag') return [];
    return Array.from({ length: gridRows }, (_, r) => {
      const cy = r * cellSize + cellSize / 2;
      const amp = Math.min(cellSize * 0.30, 10);
      let svgPath = '';
      
      for (let i = 0; i < numStrips; i++) {
        const xStart = i * (stripCols * cellSize + stripGap);
        svgPath += ` M ${xStart} ${cy}`;
        for (let c = i * stripCols; c < Math.min((i + 1) * stripCols, gridCols); c++) {
          const x = getX(c);
          svgPath += ` Q ${x + cellSize * 0.25} ${cy - amp} ${x + cellSize * 0.5} ${cy}`;
          svgPath += ` Q ${x + cellSize * 0.75} ${cy + amp} ${x + cellSize} ${cy}`;
        }
      }
      return Skia.Path.MakeFromSVGString(svgPath) || Skia.Path.Make();
    });
  }, [activeYarnStyle, gridRows, gridCols, cellSize, numStrips]);

  // ── Rough paths (overlapping wobbly strokes) ────────────────────────
  // Three closely-spaced offset paths per row to simulate roving yarn
  const roughPaths = useMemo(() => {
    if (activeYarnStyle !== 'rough') return [];
    const offsets = [-3, 0, 3];
    return Array.from({ length: gridRows }, (_, r) => {
      return offsets.map((dy, li) => {
        const cy = r * cellSize + cellSize / 2 + dy;
        let svgPath = '';
        
        for (let i = 0; i < numStrips; i++) {
          const xStart = i * (stripCols * cellSize + stripGap);
          svgPath += ` M ${xStart} ${cy}`;
          for (let c = i * stripCols; c < Math.min((i + 1) * stripCols, gridCols); c++) {
            const x = getX(c);
            const wobble = li % 2 === 0 ? 2 : -2;
            svgPath += ` Q ${x + cellSize * 0.5} ${cy + wobble} ${x + cellSize} ${cy}`;
          }
        }
        return Skia.Path.MakeFromSVGString(svgPath) || Skia.Path.Make();
      });
    });
  }, [activeYarnStyle, gridRows, gridCols, cellSize, numStrips]);

  if (!currentProject) return null;

  const skiaElements = (
    <>
          {/* 0. Base fill per strip */}
          {Array.from({ length: numStrips }).map((_, i) => {
            const colsInStrip = Math.min(stripCols, gridCols - i * stripCols);
            const xStart = i * (stripCols * cellSize + stripGap);
            return <Rect key={`bg-${i}`} x={xStart} y={0} width={colsInStrip * cellSize} height={canvasHeight} color={backgroundColor} />;
          })}

          {/* 1. Warp threads — multiple fine vertical yarns per cell column */}
          {Array.from({ length: gridCols }).map((_, c) => {
            const xOffset = getX(c);
            const strandsPerCell = 8; // Increased from 4 for much finer threads
            const strandW = cellSize / strandsPerCell;

            return (
              <Group key={`warp-${c}`}>
                {Array.from({ length: strandsPerCell }).map((_, s) => {
                  const sx = xOffset + s * strandW;
                  return (
                    <Group key={`strand-${c}-${s}`}>
                      <Rect x={sx} y={0} width={strandW} height={canvasHeight}>
                        <LinearGradient
                          start={vec(sx, 0)} end={vec(sx + strandW, 0)}
                          colors={[warpEdge, warpLight, warpEdge]}
                        />
                      </Rect>
                      {/* Thin groove between each warp strand */}
                      {s < strandsPerCell - 1 && (
                        <Line p1={vec(sx + strandW, 0)} p2={vec(sx + strandW, canvasHeight)} color="rgba(0,0,0,0.15)" strokeWidth={0.5} />
                      )}
                    </Group>
                  );
                })}
                {/* Main left-edge line separating columns */}
                <Line p1={vec(xOffset, 0)} p2={vec(xOffset, canvasHeight)} color={edgeLine} strokeWidth={0.8} />
              </Group>
            );
          })}

          {/* 2. Weft threads — appearance depends on activeYarnStyle */}
          {['straight', 'twill', 'basket', 'loose'].includes(activeYarnStyle) && Array.from({ length: gridRows }).map((_, r) => {
            const y = r * cellSize;
            
            // Adjust thread thickness based on style
            let currentWeftH = weftH;
            let currentWeftOff = weftOff;
            if (activeYarnStyle === 'loose') {
              currentWeftH = Math.max(1, Math.round(cellSize * 0.15)); // Very thin
              currentWeftOff = Math.round((cellSize - currentWeftH) / 2);
            }

            return (
              <Group key={`weft-row-${r}`}>
                {/* Weft line per strip */}
                {Array.from({ length: numStrips }).map((_, i) => {
                  const colsInStrip = Math.min(stripCols, gridCols - i * stripCols);
                  const xStart = i * (stripCols * cellSize + stripGap);
                  return <Line key={`weft-line-${r}-${i}`} p1={vec(xStart, y)} p2={vec(xStart + colsInStrip * cellSize, y)} color={edgeLine} strokeWidth={0.8} />;
                })}
                
                {Array.from({ length: gridCols }).map((_, c) => {
                  const x = getX(c);
                  
                  // Determine weave over/under pattern
                  let isOver = false;
                  if (activeYarnStyle === 'straight' || activeYarnStyle === 'loose') {
                    isOver = (r + c) % 2 === 0;
                  } else if (activeYarnStyle === 'twill') {
                    // Twill: diagonal step (over 2, under 1)
                    isOver = (r - c) % 3 !== 0;
                  } else if (activeYarnStyle === 'basket') {
                    // Basket: over 2, under 2
                    isOver = (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0;
                  }

                  return isOver ? (
                    <Group key={`weft-over-${r}-${c}`}>
                      <Rect x={x} y={y + currentWeftOff} width={cellSize} height={currentWeftH}>
                        <LinearGradient
                          start={vec(x, y + currentWeftOff)} end={vec(x, y + currentWeftOff + currentWeftH)}
                          colors={[weftEdge, weftLight, weftEdge]}
                        />
                      </Rect>
                      <Rect x={x} y={y} width={cellSize} height={currentWeftOff} color="rgba(0,0,0,0.12)" />
                      <Rect x={x} y={y + currentWeftOff + currentWeftH} width={cellSize} height={currentWeftOff} color="rgba(0,0,0,0.09)" />
                    </Group>
                  ) : (
                    <Rect key={`weft-under-${r}-${c}`} x={x} y={y + currentWeftOff} width={cellSize} height={currentWeftH} color="rgba(0,0,0,0.07)" />
                  );
                })}
              </Group>
            );
          })}

          {activeYarnStyle === 'zigzag' && zigzagPaths.map((path, r) => (
            <Group key={`zz-row-${r}`}>
              {/* Row separator per strip */}
              {Array.from({ length: numStrips }).map((_, i) => {
                const colsInStrip = Math.min(stripCols, gridCols - i * stripCols);
                const xStart = i * (stripCols * cellSize + stripGap);
                return <Line key={`zz-line-${r}-${i}`} p1={vec(xStart, r * cellSize)} p2={vec(xStart + colsInStrip * cellSize, r * cellSize)} color={edgeLine} strokeWidth={0.6} />;
              })}
              {/* Shadow behind the wave (slightly thicker, darker) */}
              <Path path={path} style="stroke" strokeWidth={weftH + 4} strokeCap="round" color="rgba(0,0,0,0.18)" />
              {/* The yarn wave highlight */}
              <Path path={path} style="stroke" strokeWidth={weftH} strokeCap="round" color={weftLight} />
              {/* Centre bright highlight */}
              <Path path={path} style="stroke" strokeWidth={weftH * 0.4} strokeCap="round" color={rgba(backgroundColor, 0.70, +70)} />
            </Group>
          ))}

          {activeYarnStyle === 'rough' && roughPaths.map((strands, r) => (
            <Group key={`rough-row-${r}`}>
              {/* Row separator per strip */}
              {Array.from({ length: numStrips }).map((_, i) => {
                const colsInStrip = Math.min(stripCols, gridCols - i * stripCols);
                const xStart = i * (stripCols * cellSize + stripGap);
                return <Line key={`rough-line-${r}-${i}`} p1={vec(xStart, r * cellSize)} p2={vec(xStart + colsInStrip * cellSize, r * cellSize)} color={edgeLine} strokeWidth={0.6} />;
              })}
              {/* Outer shadow halo */}
              {strands[1] && <Path path={strands[1]} style="stroke" strokeWidth={weftH * 2.2} strokeCap="round" color="rgba(0,0,0,0.16)" />}
              {/* Three overlapping fibre strands */}
              {strands.map((strandPath, li) => (
                <Path
                  key={`strand-${li}`} path={strandPath} style="stroke" strokeWidth={weftH * 0.75} strokeCap="round"
                  color={li === 1 ? rgba(backgroundColor, 0.90, +40) : rgba(backgroundColor, 0.70, +15)}
                />
              ))}
              {/* Central sheen */}
              {strands[1] && <Path path={strands[1]} style="stroke" strokeWidth={weftH * 0.25} strokeCap="round" color={rgba(backgroundColor, 0.60, +80)} />}
            </Group>
          ))}

          {/* 3. Cell backgrounds & motifs */}
          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (!cell.motifId && !cell.color && !cell.backgroundColor) return null;
              const x = getX(cIdx);
              const y = rIdx * cellSize;
              return (
                <Group key={`cell-render-${rIdx}-${cIdx}`} transform={[{ translateX: x }, { translateY: y }]}>
                  {cell.backgroundColor && (
                    <Rect x={0} y={0} width={cellSize} height={cellSize} color={cell.backgroundColor} blendMode="color" />
                  )}
                  {cell.motifId && cell.color && (() => {
                    const motif = KENTE_MOTIFS.find(m => m.id === cell.motifId);
                    if (!motif) return null;
                    // Scale motif to fill ~90% of the cell, maintaining aspect ratio
                    const sc = (cellSize / 100) * 0.88;
                    const offset = (cellSize - sc * 100) / 2;
                    const rot = cell.rotation + (cell.diagonal ? 45 : 0);
                    const center = cellSize / 2;
                    return (
                      <Group origin={{ x: center, y: center }} transform={[{ rotate: (Math.PI / 180) * rot }]}>
                        {/* Shadow pass — gives motif depth/embossing feel */}
                        <Path
                          path={motif.path}
                          color="rgba(0,0,0,0.22)"
                          transform={[{ translateX: offset + 1 }, { translateY: offset + 1.5 }, { scale: sc }]}
                        />
                        {/* Main motif — multiply so it blends with warp thread colours */}
                        <Path
                          path={motif.path}
                          color={cell.color}
                          transform={[{ translateX: offset }, { translateY: offset }, { scale: sc }]}
                          blendMode="multiply"
                        />
                        {/* Sheen pass — adds a subtle highlight so it looks like raised thread */}
                        <Path
                          path={motif.path}
                          color="rgba(255,255,255,0.12)"
                          transform={[{ translateX: offset - 0.5 }, { translateY: offset - 0.8 }, { scale: sc }]}
                        />
                        {/* Weft rib overlay — simulates weft passing OVER the motif */}
                        <Rect x={0} y={cellSize * 0.48} width={cellSize} height={1.2} color="rgba(0,0,0,0.10)" />
                      </Group>
                    );
                  })()}
                </Group>
              );
            })
          )}
          {/* 4. Professional Weft-Faced Band rendering — stacked horizontal blocks */}
          {bands.length > 0 && (() => {
            let yPos = 0;
            return bands.map((band) => {
              const bandH = band.heightRows * cellSize;
              const currentY = yPos;
              yPos += bandH;

              // Build per-strip rendering
              return (
                <Group key={`band-${band.id}`}>
                  {Array.from({ length: numStrips }).map((_, si) => {
                    const colsInStrip = Math.min(stripCols, gridCols - si * stripCols);
                    const xStart = si * (stripCols * cellSize + stripGap);
                    const stripW = colsInStrip * cellSize;

                    if (band.type === 'solid') {
                      return (
                        <Group key={`band-solid-${si}`}>
                          {/* Main weft-faced fill — full opacity covers the warp */}
                          <Rect x={xStart} y={currentY} width={stripW} height={bandH}>
                            <LinearGradient
                              start={vec(xStart, currentY)}
                              end={vec(xStart, currentY + bandH)}
                              colors={[
                                rgba(band.color, 0.96, +20),
                                rgba(band.color, 1.00, 0),
                                rgba(band.color, 0.96, -10),
                              ]}
                            />
                          </Rect>
                          {/* Weft thread horizontal ribs */}
                          {Array.from({ length: band.heightRows }).map((_, rr) => {
                            const ry = currentY + rr * cellSize;
                            return (
                              <Group key={`rib-${rr}`}>
                                <Line p1={vec(xStart, ry)} p2={vec(xStart + stripW, ry)} color="rgba(0,0,0,0.14)" strokeWidth={1} />
                                <Line p1={vec(xStart, ry + cellSize * 0.5)} p2={vec(xStart + stripW, ry + cellSize * 0.5)} color="rgba(255,255,255,0.18)" strokeWidth={1} />
                              </Group>
                            );
                          })}
                          {/* Left/right edge shadow for strip depth */}
                          <Rect x={xStart} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.15)" />
                          <Rect x={xStart + stripW - 2} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.10)" />
                        </Group>
                      );
                    }

                    if (band.type === 'stripe') {
                      const stripeEvery = band.stripeEvery ?? 1;
                      return (
                        <Group key={`band-stripe-${si}`}>
                          {Array.from({ length: band.heightRows }).map((_, rr) => {
                            const ry = currentY + rr * cellSize;
                            const useAlt = Math.floor(rr / stripeEvery) % 2 === 1;
                            const stripeCol = useAlt ? (band.stripeColor ?? band.color) : band.color;
                            return (
                              <Group key={`stripe-row-${rr}`}>
                                <Rect x={xStart} y={ry} width={stripW} height={cellSize}>
                                  <LinearGradient
                                    start={vec(xStart, ry)}
                                    end={vec(xStart, ry + cellSize)}
                                    colors={[rgba(stripeCol, 0.96, +20), rgba(stripeCol, 1.00, 0), rgba(stripeCol, 0.92, -15)]}
                                  />
                                </Rect>
                                <Line p1={vec(xStart, ry)} p2={vec(xStart + stripW, ry)} color="rgba(0,0,0,0.18)" strokeWidth={1} />
                                <Line p1={vec(xStart, ry + cellSize * 0.5)} p2={vec(xStart + stripW, ry + cellSize * 0.5)} color="rgba(255,255,255,0.15)" strokeWidth={1} />
                              </Group>
                            );
                          })}
                          <Rect x={xStart} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.15)" />
                          <Rect x={xStart + stripW - 2} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.10)" />
                        </Group>
                      );
                    }

                    if (band.type === 'motif' && band.motifId) {
                      const motif = KENTE_MOTIFS.find(m => m.id === band.motifId);
                      return (
                        <Group key={`band-motif-${si}`}>
                          {/* 1. Background fill with woven gradient */}
                          <Rect x={xStart} y={currentY} width={stripW} height={bandH}>
                            <LinearGradient
                              start={vec(xStart, currentY)}
                              end={vec(xStart, currentY + bandH)}
                              colors={[rgba(band.color, 0.98, +18), rgba(band.color, 1.00, 0), rgba(band.color, 0.96, -12)]}
                            />
                          </Rect>

                          {/* 2. Tile the motif across the full band width & height */}
                          {motif && (() => {
                            // Fit motif so its height fills each row with a small margin
                            const motifSize = Math.min(stripW, cellSize * band.heightRows);
                            const sc = (motifSize / 100) * 0.82;
                            const motifW = sc * 100;
                            const motifH = sc * 100;

                            // How many tiles fit across the strip width?
                            const cols = Math.max(1, Math.round(stripW / motifW));
                            const tileW = stripW / cols;
                            const tileH = bandH;

                            return Array.from({ length: cols }).map((_, col) => {
                              const tx = xStart + col * tileW + (tileW - motifW) / 2;
                              const ty = currentY + (tileH - motifH) / 2;
                              return (
                                <Group key={`motif-tile-${col}`}>
                                  {/* Shadow pass for depth */}
                                  <Path
                                    path={motif.path}
                                    color="rgba(0,0,0,0.25)"
                                    transform={[{ translateX: tx + 1.5 }, { translateY: ty + 2 }, { scale: sc }]}
                                  />
                                  {/* Main motif in multiply blend so warp threads show through */}
                                  <Path
                                    path={motif.path}
                                    color={band.motifColor ?? '#D4AF37'}
                                    transform={[{ translateX: tx }, { translateY: ty }, { scale: sc }]}
                                    blendMode="multiply"
                                  />
                                  {/* Highlight pass — raised-thread sheen */}
                                  <Path
                                    path={motif.path}
                                    color="rgba(255,255,255,0.15)"
                                    transform={[{ translateX: tx - 0.5 }, { translateY: ty - 1 }, { scale: sc }]}
                                  />
                                </Group>
                              );
                            });
                          })()}

                          {/* 3. Weft ribs drawn ON TOP of the motif — key to the woven illusion */}
                          {Array.from({ length: band.heightRows }).map((_, rr) => {
                            const ry = currentY + rr * cellSize;
                            return (
                              <Group key={`mrib-${rr}`}>
                                {/* Every second horizontal band of warp threads passes OVER the weft motif */}
                                <Rect x={xStart} y={ry + cellSize * 0.3} width={stripW} height={cellSize * 0.15}
                                  color="rgba(0,0,0,0.09)" />
                                <Line p1={vec(xStart, ry)} p2={vec(xStart + stripW, ry)} color="rgba(0,0,0,0.16)" strokeWidth={1} />
                                <Line p1={vec(xStart, ry + cellSize * 0.5)} p2={vec(xStart + stripW, ry + cellSize * 0.5)} color="rgba(255,255,255,0.14)" strokeWidth={1} />
                              </Group>
                            );
                          })}

                          {/* 4. Edge shadows */}
                          <Rect x={xStart} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.18)" />
                          <Rect x={xStart + stripW - 2} y={currentY} width={2} height={bandH} color="rgba(0,0,0,0.12)" />
                        </Group>
                      );
                    }

                    return null;
                  })}
                </Group>
              );
            });
          })()}
    </>
  );

  return (
    <View style={styles.outerWrapper}>
      <View style={styles.loomRail} />

      {Array.from({ length: repeatStrips }).map((_, rIdx) => (
        <React.Fragment key={`repeat-${rIdx}`}>
          <View style={[styles.gridContainer, { width: canvasWidth, height: canvasHeight }]}>
            <Canvas
              ref={rIdx === 0 ? canvasRef : undefined}
              style={{ position: 'absolute', width: canvasWidth, height: canvasHeight, zIndex: 1 }}
              pointerEvents="none"
            >
              {skiaElements}
            </Canvas>

            {/* Touch layer - only interactive on the primary strip */}
            {rIdx === 0 && (
              <View style={{ position: 'absolute', width: canvasWidth, height: canvasHeight, zIndex: 2 }}>
                {grid.map((row, rowIdx) => (
                  <View key={`row-${rowIdx}`} style={styles.row}>
                    {row.map((cell, cIdx) => (
                      <TouchableOpacity
                        key={`cell-${rowIdx}-${cIdx}`}
                        activeOpacity={isSelectMode ? 0.6 : 1}
                        onPress={() => toggleCellSelected(rowIdx, cIdx)}
                        style={[
                          styles.cell,
                          { width: cellSize, height: cellSize },
                          cIdx % stripCols === 0 && cIdx > 0 && { marginLeft: stripGap },
                          showGridBorders && styles.cellBorder,
                          isSelectMode && cell.selected && styles.cellSelected,
                        ]}
                      />
                    ))}
                  </View>
                ))}
              </View>
            )}
          </View>
          <View style={styles.loomRail} />
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: { flexDirection: 'row', alignSelf: 'center' },
  loomRail: {
    width: 6,
    backgroundColor: '#EBE5D9',  // light ivory/beige wood tone
    shadowColor: '#8A9AAB',      // soft blue-gray shadow for anime feel
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: '#D8CBB6',      // slightly darker beige for depth
  },
  gridContainer: {
    overflow: 'hidden',
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: '#EBE5D9',
    shadowColor: '#8A9AAB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  row: { flexDirection: 'row' },
  cell: { },
  cellBorder: { borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.06)' },
  cellSelected: { borderWidth: 2, borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.22)' },
});
