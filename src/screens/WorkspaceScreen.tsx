import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  SectionList,
  FlatList,
  Modal,
  TextInput,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { theme } from '../theme';
import { useProjectStore } from '../store/projectStore';
import { MOTIF_CATEGORIES } from '../constants/motifs';
import KenteGrid from '../components/KenteGrid';
import { Canvas, Path, useCanvasRef } from '@shopify/react-native-skia';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { YARN_STYLES } from '../constants/yarnStyles';

type Props = NativeStackScreenProps<RootStackParamList, 'Workspace'>;
const { width, height } = Dimensions.get('window');

// Curated African textile palette — includes natural thread & dyed yarn colours
const KENTE_PALETTE = [
  { color: '#D4AF37', name: 'Kente Gold' },
  { color: '#B8860B', name: 'Dark Gold' },
  { color: '#8B0000', name: 'Crimson' },
  { color: '#DC143C', name: 'Red' },
  { color: '#006400', name: 'Forest Green' },
  { color: '#228B22', name: 'Leaf Green' },
  { color: '#000000', name: 'Black' },
  { color: '#4169E1', name: 'Royal Blue' },
  { color: '#1E3A8A', name: 'Indigo' },
  { color: '#FFFFFF', name: 'White' },
  { color: '#E8D5A3', name: 'Linen' },
  { color: '#F5DEB3', name: 'Wheat' },
  { color: '#8B4513', name: 'Earth Brown' },
  { color: '#6B3F1A', name: 'Dark Walnut' },
  { color: '#FF8C00', name: 'Burnt Orange' },
  { color: '#FF6B35', name: 'Terracotta' },
  { color: '#800080', name: 'Purple' },
  { color: '#A0522D', name: 'Sienna' },
];

type ActiveTab = 'strip' | 'palette' | 'motifs' | 'yarn' | 'bands' | null;

export default function WorkspaceScreen({ navigation }: Props) {
  const {
    currentProject,
    createProject,
    updateProjectName,
    activeColor,
    setActiveColor,
    activeStripeColor,
    setActiveStripeColor,
    activeMotifId,
    setActiveMotifId,
    setCanvasBackgroundColor,
    isSelectMode,
    setIsSelectMode,
    showGridBorders,
    toggleGridBorders,
    fillSelectedCells,
    fillSelectedCellsBackground,
    fillAllCells,
    clearSelectedCells,
    rotateSelectedCells,
    toggleDiagonalSelectedCells,
    selectAll,
    deselectAll,
    activeYarnStyle,
    setActiveYarnStyle,
    addRows,
    removeRows,
    addCols,
    removeCols,
    clearCanvas,
    addBand,
    updateBand,
    deleteBand,
    moveBand,
    clearBands,
    duplicateBand,
    undo,
    redo,
    historyIndex,
    projectHistory,
    mirrorBands,
    repeatStrips,
    setRepeatStrips,
  } = useProjectStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>(null);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [designDescription, setDesignDescription] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [editingBandId, setEditingBandId] = useState<string | null>(null);
  const [newBandType, setNewBandType] = useState<'solid' | 'stripe' | 'motif'>('solid');
  const [paletteTarget, setPaletteTarget] = useState<'primary' | 'stripe'>('primary');
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);
  const toolbarSlide = useRef(new Animated.Value(0)).current; // 0 = visible, -76 = hidden

  const toggleToolbar = () => {
    const toValue = toolbarCollapsed ? 0 : -76;
    Animated.spring(toolbarSlide, {
      toValue,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
    setToolbarCollapsed(prev => !prev);
  };

  const canvasRef = useCanvasRef();

  useEffect(() => {
    if (!currentProject) {
      createProject('My New Pattern', 6, 20); // 6 cols = 3 strips of 2
    }
  }, [currentProject]);

  // Determine if any cells are selected
  const hasSelectedCells = currentProject?.grid.some(row => row.some(cell => cell.selected)) || false;

  const handleTabPress = (tab: ActiveTab) => {
    setActiveTab(prev => prev === tab ? null : tab);
  };

  const handleDonePress = () => {
    setExportModalVisible(true);
  };

  const captureCanvasImage = () => {
    const image = canvasRef.current?.makeImageSnapshot();
    if (!image) return null;
    return image.encodeToBase64();
  };

  const exportAsPNG = async () => {
    try {
      setIsExporting(true);
      const base64 = captureCanvasImage();
      if (!base64) throw new Error('Could not capture canvas');

      const fileUri = (FileSystem.cacheDirectory ?? '') + `kente_design_${Date.now()}.png`;
      await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
      
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, { dialogTitle: 'Share your Kente Design' });
      } else {
        Alert.alert('Sharing not available on this device');
      }
    } catch (e) {
      Alert.alert('Export Failed', 'Failed to save PNG image.');
    } finally {
      setIsExporting(false);
      setExportModalVisible(false);
    }
  };

  const exportAsPDF = async () => {
    try {
      setIsExporting(true);
      const base64 = captureCanvasImage();
      if (!base64) throw new Error('Could not capture canvas');

      const projectName = currentProject?.name || 'My Kente Design';
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
              .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #D4AF37; padding-bottom: 20px; }
              h1 { color: #D4AF37; font-size: 32px; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
              .date { color: #888; font-size: 14px; margin-top: 10px; }
              .content { display: flex; flex-direction: column; align-items: center; }
              .image-container { margin: 30px 0; padding: 20px; background-color: #f9f9f9; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
              img { max-width: 100%; height: auto; display: block; border: 1px solid #eee; }
              .description-box { margin-top: 30px; padding: 25px; background-color: #fffaf0; border-left: 4px solid #D4AF37; border-radius: 4px; width: 100%; max-width: 800px; }
              h3 { margin-top: 0; color: #8B4513; }
              p { line-height: 1.6; font-size: 16px; white-space: pre-wrap; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${projectName}</h1>
              <div class="date">Designed on ${new Date().toLocaleDateString()}</div>
            </div>
            <div class="content">
              <div class="image-container">
                <img src="data:image/png;base64,${base64}" />
              </div>
              ${designDescription ? `
              <div class="description-box">
                <h3>Design Meaning & Story</h3>
                <p>${designDescription}</p>
              </div>
              ` : ''}
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, { dialogTitle: 'Share your Kente Document' });
      } else {
        Alert.alert('Sharing not available on this device');
      }
    } catch (e) {
      Alert.alert('Export Failed', 'Failed to generate PDF document.');
    } finally {
      setIsExporting(false);
      setExportModalVisible(false);
    }
  };

  const BOTTOM_SHEET_HEIGHT = activeTab ? 260 : 0;
  const BOTTOM_NAV_HEIGHT = 64;
  const HEADER_HEIGHT = 60;

  // Calculate dynamic cell size so the grid perfectly fits the screen without scrolling
  const availableWidth = width - 100; // Leave space for side toolbar
  const availableHeight = height - HEADER_HEIGHT - BOTTOM_NAV_HEIGHT - 40; // Leave space for padding
  const cols = currentProject?.canvasData.gridCols || 8;
  const rows = currentProject?.canvasData.gridRows || 20;
  
  const cellSize = Math.floor(Math.min(availableWidth / cols, availableHeight / rows));

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.container}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <Text style={styles.headerIcon}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <TextInput
              style={styles.titleInput}
              value={currentProject?.name || ''}
              onChangeText={updateProjectName}
              placeholder="Design Workspace"
              placeholderTextColor={theme.colors.textMuted}
            />
            {isSelectMode && (
              <View style={styles.selectionPill}>
                <Text style={styles.selectionPillText}>● Select Mode Active</Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <TouchableOpacity onPress={undo} disabled={historyIndex <= 0}>
               <Text style={[styles.headerIcon, { fontSize: 24, opacity: historyIndex <= 0 ? 0.3 : 1 }]}>↩</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={redo} disabled={historyIndex >= projectHistory.length - 1}>
               <Text style={[styles.headerIcon, { fontSize: 24, opacity: historyIndex >= projectHistory.length - 1 ? 0.3 : 1 }]}>↪</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.doneButton} onPress={handleDonePress}>
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Canvas Area (Loom Grid) ── */}
        <View style={styles.canvasContainer}>
          <ScrollView 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={{ flexGrow: 1, paddingTop: 20, paddingBottom: BOTTOM_SHEET_HEIGHT + 60 }}
          >
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={{ flexGrow: 1, paddingLeft: 90, paddingRight: 40 }}
            >
              <KenteGrid cellSize={cellSize} canvasRef={canvasRef} />
            </ScrollView>
          </ScrollView>

          {/* Side Toolbar – slides off-screen to the left when collapsed */}
          <Animated.View style={[styles.toolbarWrapper, { transform: [{ translateX: toolbarSlide }] }]}>
            <View style={styles.toolbar}>
              <TouchableOpacity 
                style={[styles.toolBtn, isSelectMode && styles.toolBtnActive]} 
                onPress={() => setIsSelectMode(!isSelectMode)}
              >
                <Text style={[styles.toolBtnText, isSelectMode && styles.toolBtnTextActive]}>👆</Text>
                <Text style={[styles.toolBtnLabel, isSelectMode && styles.toolBtnTextActive]}>Select</Text>
              </TouchableOpacity>

              <View style={styles.toolDivider} />

              <TouchableOpacity style={styles.toolBtn} onPress={() => fillAllCells('motif')}>
                <Text style={styles.toolBtnText}>💠</Text>
                <Text style={styles.toolBtnLabel}>Fill All Motif</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.toolBtn} onPress={() => fillAllCells('bg')}>
                <Text style={styles.toolBtnText}>🟨</Text>
                <Text style={styles.toolBtnLabel}>Fill All Bg</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.toolBtn} onPress={() => setCanvasBackgroundColor(activeColor)}>
                <Text style={styles.toolBtnText}>🪣</Text>
                <Text style={styles.toolBtnLabel}>Canvas Bg</Text>
              </TouchableOpacity>

              <View style={styles.toolDivider} />

              <TouchableOpacity 
                style={[styles.toolBtn, !showGridBorders && styles.toolBtnActive]} 
                onPress={toggleGridBorders}
              >
                <Text style={styles.toolBtnText}>{showGridBorders ? '👁️' : '🫣'}</Text>
                <Text style={styles.toolBtnLabel}>{showGridBorders ? 'Hide Grid' : 'Show Grid'}</Text>
              </TouchableOpacity>
            </View>

            {/* Sticky toggle tab on right edge – always visible */}
            <TouchableOpacity style={styles.toolbarToggleTab} onPress={toggleToolbar}>
              <Text style={styles.toolbarToggleIcon}>{toolbarCollapsed ? '›' : '‹'}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Floating Shape Controls — appears when select mode is active and cells are selected */}
          {isSelectMode && hasSelectedCells && (
            <View style={styles.shapeControls}>
              <View style={styles.shapeControlsRow}>
                <View style={styles.applyGroup}>
                  <TouchableOpacity style={styles.controlBtnAction} onPress={fillSelectedCells}>
                    <Text style={styles.controlBtnTextAction}>Motif</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.controlBtnAction, { backgroundColor: '#8B4513' }]} onPress={fillSelectedCellsBackground}>
                    <Text style={styles.controlBtnTextAction}>Cell Bg</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.controlBtn} onPress={() => rotateSelectedCells(0)}>
                  <Text style={styles.controlBtnText}>N</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlBtn} onPress={() => rotateSelectedCells(90)}>
                  <Text style={styles.controlBtnText}>E</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlBtn} onPress={() => rotateSelectedCells(180)}>
                  <Text style={styles.controlBtnText}>S</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlBtn} onPress={() => rotateSelectedCells(270)}>
                  <Text style={styles.controlBtnText}>W</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.controlBtn} onPress={toggleDiagonalSelectedCells}>
                  <Text style={styles.controlBtnText}>◇</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlBtn, styles.controlBtnDelete]}
                  onPress={clearSelectedCells}
                >
                  <Text style={[styles.controlBtnText, { color: '#fff' }]}>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* ── Bottom Sheet Content ── */}
        {activeTab === 'motifs' && (
          <View style={styles.bottomSheet}>
            <Text style={styles.sheetTitle}>Traditional Motifs</Text>
            <SectionList
              sections={MOTIF_CATEGORIES.map(cat => ({ title: cat.name, description: cat.description, data: [cat.motifs] }))}
              keyExtractor={(item, index) => item[0]?.id + index}
              renderSectionHeader={({ section }) => (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.sectionDescription}>{section.description}</Text>
                </View>
              )}
              renderItem={({ item }) => (
                <View style={styles.motifGrid}>
                  {item.map(motif => (
                    <TouchableOpacity
                      key={motif.id}
                      style={[styles.motifCard, activeMotifId === motif.id && styles.motifCardActive]}
                      onPress={() => setActiveMotifId(motif.id)}
                    >
                      <View style={styles.motifPreview}>
                        <Canvas style={styles.motifCanvas}>
                          <Path
                            path={motif.path}
                            color={activeMotifId === motif.id ? activeColor : theme.colors.textMuted}
                            transform={[{ scale: 0.4 }]}
                          />
                        </Canvas>
                      </View>
                      <Text style={styles.motifName} numberOfLines={1}>{motif.name}</Text>
                      <Text style={styles.motifSubtext} numberOfLines={1}>{motif.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              contentContainerStyle={{ paddingBottom: 24 }}
              stickySectionHeadersEnabled={false}
            />
          </View>
        )}

        {activeTab === 'palette' && (
          <View style={styles.bottomSheet}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={styles.sheetTitle}>Choose Color</Text>
              
              {/* Target Toggle */}
              <View style={styles.paletteToggle}>
                <TouchableOpacity 
                  style={[styles.paletteToggleBtn, paletteTarget === 'primary' && styles.paletteToggleBtnActive]}
                  onPress={() => setPaletteTarget('primary')}
                >
                  <Text style={[styles.paletteToggleText, paletteTarget === 'primary' && styles.paletteToggleTextActive]}>Primary</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.paletteToggleBtn, paletteTarget === 'stripe' && styles.paletteToggleBtnActive]}
                  onPress={() => setPaletteTarget('stripe')}
                >
                  <Text style={[styles.paletteToggleText, paletteTarget === 'stripe' && styles.paletteToggleTextActive]}>Stripe</Text>
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView contentContainerStyle={styles.paletteGrid} showsVerticalScrollIndicator={false}>

              <View style={styles.swatchRow}>
                {KENTE_PALETTE.map(({ color, name }) => {
                  const isActive = (paletteTarget === 'primary' && activeColor === color) || 
                                   (paletteTarget === 'stripe' && activeStripeColor === color);
                  return (
                    <TouchableOpacity
                      key={color}
                      style={styles.colorSwatchContainer}
                      onPress={() => paletteTarget === 'primary' ? setActiveColor(color) : setActiveStripeColor(color)}
                    >
                      <View
                        style={[
                          styles.colorSwatch,
                          { backgroundColor: color },
                          color === '#FFFFFF' && styles.swatchBorderDark,
                          isActive && styles.swatchActive,
                        ]}
                      />
                      <Text style={styles.colorSwatchName} numberOfLines={1}>{name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.customColorSection}>
                <Text style={styles.customColorTitle}>Custom HEX Color ({paletteTarget})</Text>
                <View style={styles.customColorRow}>
                  <View style={[styles.customColorPreview, { backgroundColor: paletteTarget === 'primary' ? activeColor : activeStripeColor }]} />
                  <TextInput
                    style={styles.customColorInput}
                    value={paletteTarget === 'primary' ? activeColor : activeStripeColor}
                    onChangeText={(text) => {
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(text)) {
                        paletteTarget === 'primary' ? setActiveColor(text) : setActiveStripeColor(text);
                      }
                    }}
                    maxLength={7}
                    placeholder="#FFFFFF"
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        )}

        {activeTab === 'strip' && (
          <View style={styles.bottomSheet}>
            <Text style={styles.sheetTitle}>Canvas Actions</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24, gap: 16 }}>
              
              {/* Canvas Dimensions */}
              <View style={styles.actionSection}>
                <Text style={styles.actionSectionTitle}>Dimensions ({currentProject?.canvasData.gridCols} x {currentProject?.canvasData.gridRows})</Text>
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.actionCard} onPress={() => removeRows(2)}>
                    <Text style={styles.actionCardIcon}>↕️</Text>
                    <Text style={styles.actionCardLabel}>-2 Rows</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionCard} onPress={() => addRows(2)}>
                    <Text style={styles.actionCardIcon}>↕️</Text>
                    <Text style={styles.actionCardLabel}>+2 Rows</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.actionCard} onPress={() => removeCols(2)}>
                    <Text style={styles.actionCardIcon}>↔️</Text>
                    <Text style={styles.actionCardLabel}>-1 Strip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionCard} onPress={() => addCols(2)}>
                    <Text style={styles.actionCardIcon}>↔️</Text>
                    <Text style={styles.actionCardLabel}>+1 Strip</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Full Cloth Preview */}
              <View style={styles.actionSection}>
                <Text style={styles.actionSectionTitle}>Full Cloth Preview (Repeats)</Text>
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.actionCard} onPress={() => setRepeatStrips(1)}>
                    <Text style={[styles.actionCardIcon, repeatStrips === 1 && { color: theme.colors.primary }]}>1x</Text>
                    <Text style={styles.actionCardLabel}>Single Strip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionCard} onPress={() => setRepeatStrips(3)}>
                    <Text style={[styles.actionCardIcon, repeatStrips === 3 && { color: theme.colors.primary }]}>3x</Text>
                    <Text style={styles.actionCardLabel}>Panel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionCard} onPress={() => setRepeatStrips(8)}>
                    <Text style={[styles.actionCardIcon, repeatStrips === 8 && { color: theme.colors.primary }]}>8x</Text>
                    <Text style={styles.actionCardLabel}>Full Cloth</Text>
                  </TouchableOpacity>
                </View>
              </View>

            </ScrollView>
          </View>
        )}

        {activeTab === 'bands' && (
          <View style={styles.bottomSheet}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={styles.sheetTitle}>Band Composer</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  style={[styles.bandAddBtn, { backgroundColor: '#FF8C0020' }]}
                  onPress={() => Alert.alert('Mirror Bands?', 'This will duplicate your current bands in reverse to create a symmetrical pattern.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Mirror', onPress: mirrorBands },
                  ])}
                >
                  <Text style={{ fontSize: 18 }}>🪞</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bandAddBtn, { backgroundColor: '#4169E120' }]}
                  onPress={() => addBand({ type: newBandType, heightRows: 2, color: activeColor, stripeColor: activeStripeColor, stripeEvery: 1, motifId: activeMotifId, motifColor: '#D4AF37' })}
                >
                  <Text style={{ fontSize: 18 }}>＋</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bandAddBtn, { backgroundColor: '#FF000010' }]}
                  onPress={() => Alert.alert('Clear All Bands?', 'This removes all weft bands from the canvas.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Clear', style: 'destructive', onPress: clearBands },
                  ])}
                >
                  <Text style={{ fontSize: 14 }}>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Band type selector for new bands */}
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
              {(['solid', 'stripe', 'motif'] as const).map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.bandTypeChip, newBandType === t && styles.bandTypeChipActive]}
                  onPress={() => setNewBandType(t)}
                >
                  <Text style={[styles.bandTypeChipText, newBandType === t && { color: '#fff' }]}>
                    {t === 'solid' ? '⬛ Solid' : t === 'stripe' ? '≡ Stripe' : '✦ Motif'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {(currentProject?.bands || []).length === 0 && (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🧵</Text>
                <Text style={{ color: theme.colors.textMuted, textAlign: 'center', fontSize: 13 }}>
                  No bands yet. Tap ＋ to add your first horizontal colour band.
                </Text>
              </View>
            )}

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
              {(currentProject?.bands || []).map((band, idx) => (
                <View key={band.id} style={[
                  styles.bandRow,
                  editingBandId === band.id && styles.bandRowActive,
                ]}>
                  {/* Color swatch */}
                  <View style={[styles.bandSwatch, { backgroundColor: band.color }]} />
                  {band.type === 'stripe' && band.stripeColor && (
                    <View style={[styles.bandSwatch, { backgroundColor: band.stripeColor, marginLeft: -6 }]} />
                  )}

                  {/* Label */}
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.bandLabel}>
                      {band.type === 'solid' ? '⬛' : band.type === 'stripe' ? '≡' : '✦'} Band {idx + 1} — {band.heightRows}r
                    </Text>
                    <Text style={styles.bandSubLabel}>
                      {band.type === 'solid' ? 'Solid fill' : band.type === 'stripe' ? `Alternates every ${band.stripeEvery ?? 1} row(s)` : `Motif: ${band.motifId}`}
                    </Text>
                  </View>

                  {/* Controls */}
                  <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                    {/* Height stepper */}
                    <TouchableOpacity style={styles.bandCtrlBtn} onPress={() => updateBand(band.id, { heightRows: Math.max(1, band.heightRows - 1) })}>
                      <Text style={styles.bandCtrlText}>−</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.bandCtrlBtn} onPress={() => updateBand(band.id, { heightRows: Math.min(20, band.heightRows + 1) })}>
                      <Text style={styles.bandCtrlText}>＋</Text>
                    </TouchableOpacity>
                    {/* Reorder */}
                    <TouchableOpacity style={styles.bandCtrlBtn} onPress={() => moveBand(band.id, 'up')} disabled={idx === 0}>
                      <Text style={[styles.bandCtrlText, idx === 0 && { opacity: 0.3 }]}>↑</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.bandCtrlBtn} onPress={() => moveBand(band.id, 'down')} disabled={idx === (currentProject?.bands || []).length - 1}>
                      <Text style={[styles.bandCtrlText, idx === (currentProject?.bands || []).length - 1 && { opacity: 0.3 }]}>↓</Text>
                    </TouchableOpacity>
                    {/* Duplicate */}
                    <TouchableOpacity style={[styles.bandCtrlBtn, { backgroundColor: '#FDFBF7' }]} onPress={() => duplicateBand(band.id)}>
                      <Text style={styles.bandCtrlText}>📋</Text>
                    </TouchableOpacity>
                    {/* Apply active colour */}
                    <TouchableOpacity
                      style={[styles.bandCtrlBtn, { backgroundColor: activeColor + '30' }]}
                      onPress={() => updateBand(band.id, { color: activeColor })}
                    >
                      <Text style={styles.bandCtrlText}>🎨</Text>
                    </TouchableOpacity>
                    {/* Apply stripe active colour */}
                    {band.type === 'stripe' && (
                      <TouchableOpacity
                        style={[styles.bandCtrlBtn, { backgroundColor: activeStripeColor + '30' }]}
                        onPress={() => updateBand(band.id, { stripeColor: activeStripeColor })}
                      >
                        <Text style={styles.bandCtrlText}>🦓</Text>
                      </TouchableOpacity>
                    )}
                    {/* Delete */}
                    <TouchableOpacity style={[styles.bandCtrlBtn, { backgroundColor: '#FF000015' }]} onPress={() => deleteBand(band.id)}>
                      <Text style={styles.bandCtrlText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {activeTab === 'yarn' && (
          <View style={styles.bottomSheet}>
            <Text style={styles.sheetTitle}>Thread Style</Text>
            <FlatList
              data={YARN_STYLES}
              keyExtractor={s => s.id}
              contentContainerStyle={{ paddingBottom: 12, gap: 8 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.bgColorBtn,
                    activeYarnStyle === item.id && { borderColor: theme.colors.primary, backgroundColor: '#D4AF3715' }
                  ]}
                  onPress={() => setActiveYarnStyle(item.id)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.bgColorBtnText, { fontSize: 15 }]}>{item.name}</Text>
                    <Text style={{ fontSize: 11, color: theme.colors.textMuted, marginTop: 2 }}>{item.description}</Text>
                  </View>
                  {activeYarnStyle === item.id && <Text style={{ fontSize: 18 }}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* ── Bottom Navigation ── */}
        <View style={styles.bottomNav}>
          {([
            { key: 'strip', label: '⚙️ Strip' },
            { key: 'bands', label: '🎨 Bands' },
            { key: 'palette', label: '🖌 Palette' },
            { key: 'motifs', label: '✦ Motifs' },
            { key: 'yarn', label: '🧵 Yarn' },
          ] as { key: ActiveTab; label: string }[]).map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.navTab, activeTab === tab.key && styles.navTabActive]}
              onPress={() => handleTabPress(tab.key)}
            >
              <Text style={[styles.navTabText, activeTab === tab.key && styles.navTabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Export Modal ── */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={exportModalVisible}
          onRequestClose={() => setExportModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Finalize Design</Text>
              <Text style={styles.modalSubtitle}>Are you finished with your pattern?</Text>
              
              <TextInput
                style={styles.textArea}
                placeholder="Add a meaning or description for your design..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                value={designDescription}
                onChangeText={setDesignDescription}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.exportBtn, { backgroundColor: '#8B0000' }]} 
                  onPress={exportAsPDF}
                  disabled={isExporting}
                >
                  <Text style={styles.exportBtnText}>{isExporting ? 'Exporting...' : '📄 Export as PDF'}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.exportBtn, { backgroundColor: '#4169E1' }]} 
                  onPress={exportAsPNG}
                  disabled={isExporting}
                >
                  <Text style={styles.exportBtnText}>{isExporting ? 'Exporting...' : '🖼️ Save as PNG'}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.cancelBtn} 
                  onPress={() => setExportModalVisible(false)}
                  disabled={isExporting}
                >
                  <Text style={styles.cancelBtnText}>Keep Editing</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.canvas, // subtle cool-tinted white
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    zIndex: 10,
  },
  iconButton: { padding: 6 },
  headerIcon: { fontSize: 28, color: theme.colors.text, fontWeight: '300' },
  headerCenter: { flex: 1, alignItems: 'center' },
  titleInput: { 
    ...theme.typography.h3, 
    color: theme.colors.text, 
    textAlign: 'center',
    minWidth: 150,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  selectionPill: {
    backgroundColor: '#D4AF3715',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginTop: 2,
  },
  selectionPillText: { fontSize: 11, color: theme.colors.primary, fontWeight: '600' },
  doneButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  doneButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  // Canvas area
  canvasContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: theme.colors.canvas,
  },

  // Side Toolbar
  toolbarWrapper: {
    position: 'absolute',
    left: 10,
    top: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    zIndex: 20,
  },
  toolbar: {
    backgroundColor: theme.colors.surface,
    padding: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    gap: 8,
  },
  toolbarToggleTab: {
    width: 18,
    height: 48,
    backgroundColor: theme.colors.surface,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.10,
    shadowRadius: 4,
    elevation: 4,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border,
  },
  toolbarToggleIcon: {
    fontSize: 16,
    color: theme.colors.textMuted,
    fontWeight: '700',
  },
  toolDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 4,
  },
  toolBtn: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  toolBtnActive: {
    borderColor: theme.colors.primary,
    backgroundColor: '#D4AF3715',
  },
  toolBtnText: { fontSize: 18 },
  toolBtnTextActive: { color: theme.colors.primary },
  toolBtnLabel: { fontSize: 9, color: theme.colors.text, marginTop: 4, fontWeight: '600', textAlign: 'center' },

  // Bottom Sheet
  bottomSheet: {
    position: 'absolute',
    bottom: 64,
    left: 0,
    right: 0,
    height: 260,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 30,
  },
  sheetTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // Motif Grid
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: theme.colors.surface,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.primary,
    letterSpacing: 0.5,
  },
  sectionDescription: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  motifGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    gap: 10,
    paddingBottom: 10,
  },
  motifCard: {
    width: (width - 60) / 4,
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: theme.colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  motifCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  motifPreview: { width: 44, height: 44, marginBottom: 8, alignItems: 'center', justifyContent: 'center' },
  motifCanvas: { width: 44, height: 44 },
  motifName: { fontSize: 11, color: theme.colors.text, fontWeight: '700', textAlign: 'center' },
  motifSubtext: { fontSize: 9, color: theme.colors.textLight, textAlign: 'center', marginTop: 2 },

  // Band Composer
  bandAddBtn: {
    width: 36, height: 36, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: theme.colors.border,
  },
  bandTypeChip: {
    flex: 1, paddingVertical: 6, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  bandTypeChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  bandTypeChipText: { fontSize: 12, fontWeight: '700', color: theme.colors.text },
  bandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  bandRowActive: {
    borderColor: theme.colors.primary,
    backgroundColor: '#D4AF3710',
  },
  bandSwatch: {
    width: 22, height: 38, borderRadius: 4,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.15)',
  },
  bandLabel: { fontSize: 12, fontWeight: '700', color: theme.colors.text },
  bandSubLabel: { fontSize: 10, color: theme.colors.textMuted, marginTop: 2 },
  bandCtrlBtn: {
    width: 28, height: 28, borderRadius: 6,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.border,
  },
  bandCtrlText: { fontSize: 13, fontWeight: '700', color: theme.colors.text },

  // Palette
  paletteGrid: { paddingBottom: 12 },
  bgColorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bgColorSwatch: { width: 24, height: 24, borderRadius: 4, borderWidth: 1, borderColor: '#ccc' },
  bgColorBtnText: { fontSize: 13, color: theme.colors.text, fontWeight: '600' },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorSwatchContainer: {
    alignItems: 'center',
    width: 60,
    marginBottom: 10,
  },
  colorSwatch: {
    width: 36, height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 4,
  },
  swatchBorderDark: { borderColor: '#ccc' },
  swatchActive: { borderColor: theme.colors.primary, transform: [{ scale: 1.15 }] },
  colorSwatchName: {
    fontSize: 9,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  paletteToggle: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  paletteToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  paletteToggleBtnActive: {
    backgroundColor: theme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paletteToggleText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  paletteToggleTextActive: {
    color: theme.colors.primary,
  },
  customColorSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  customColorTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  customColorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customColorPreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  customColorInput: {
    flex: 1,
    height: 40,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: theme.colors.text,
    fontFamily: 'monospace',
  },

  // Strip / Canvas Actions
  actionSection: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  actionCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCardIcon: { fontSize: 18, marginBottom: 4 },
  actionCardLabel: { fontSize: 11, fontWeight: '600', color: theme.colors.text },

  // Bottom Navigation
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    height: 64,
    zIndex: 40,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  navTabActive: {
    borderTopWidth: 3,
    borderTopColor: theme.colors.primary,
    backgroundColor: '#D4AF3710',
  },
  navTabText: { fontSize: 13, color: theme.colors.textLight || '#888', fontWeight: '500' },
  navTabTextActive: { color: theme.colors.primary, fontWeight: '700' },
  navTabDone: { backgroundColor: theme.colors.primary, borderRadius: 0 },
  navTabDoneText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  // Shape Controls bar
  shapeControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary + '60',
    paddingHorizontal: 12,
    paddingVertical: 8,
    zIndex: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  shapeControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  applyGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  controlBtn: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBtnText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '700',
  },
  controlBtnAction: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 38,
    justifyContent: 'center',
  },
  controlBtnTextAction: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  controlBtnDelete: {
    backgroundColor: '#ff4444',
    borderColor: '#ff4444',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginBottom: 20,
    textAlign: 'center',
  },
  textArea: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 14,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalActions: {
    gap: 12,
  },
  exportBtn: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelBtnText: {
    color: theme.colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
});
