import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EditorFrame, type EditorFrameHandle } from '@/components/EditorFrame';
import { Pressable } from '@/components/Pressable';
import { buildPage, countWords, toEditorHtml } from '@/components/richTextPage';
import {
  ACTIVE_BG,
  ACTIVE_INK,
  Group,
  INK,
  LinkDialog,
  MenuTrigger,
  ToolButton,
  icon,
} from '@/components/richTextToolbar';

export { countWords, htmlToText, toEditorHtml } from '@/components/richTextPage';

const AI_PURPLE = '#7c3aed';

/* ------------------------------------------------------------------- types */

type EditorState = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  ul: boolean;
  ol: boolean;
  block: string;
  align: 'left' | 'center' | 'right' | 'justify';
};
const EMPTY_STATE: EditorState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  ul: false,
  ol: false,
  block: 'p',
  align: 'left',
};

const BLOCKS: { key: string; label: string }[] = [
  { key: 'p', label: 'Paragraph' },
  { key: 'h1', label: 'Heading 1' },
  { key: 'h2', label: 'Heading 2' },
  { key: 'h3', label: 'Heading 3' },
  { key: 'blockquote', label: 'Quote' },
  { key: 'pre', label: 'Code block' },
];

const TEXT_COLORS = [
  ['Default', '#212121'],
  ['Grey', '#64748b'],
  ['Red', '#d32f2f'],
  ['Orange', '#ed6c02'],
  ['Green', '#2e7d32'],
  ['Blue', '#1976d2'],
  ['Purple', '#7c3aed'],
] as const;

const HIGHLIGHTS = [
  ['None', 'transparent'],
  ['Yellow', '#fff59d'],
  ['Green', '#c8e6c9'],
  ['Blue', '#bbdefb'],
  ['Pink', '#f8bbd0'],
  ['Orange', '#ffe0b2'],
] as const;

const ALIGN_ICONS = {
  left: icon('text.alignleft', 'format_align_left'),
  center: icon('text.aligncenter', 'format_align_center'),
  right: icon('text.alignright', 'format_align_right'),
  justify: icon('text.justify', 'format_align_justify'),
};

/* ---------------------------------------------------------------- component */

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder: string;
  minHeight: number;
  accessibilityLabel?: string;
  /** Shown under the editor, left of the word count. */
  footerTip?: ReactNode;
};

/** Rich-text editor with the web's toolbar (undo, block style, marks, colours, link, align, lists, insert, more). */
export function RichTextEditor({ value, onChange, placeholder, minHeight, accessibilityLabel, footerTip }: Props) {
  const webRef = useRef<EditorFrameHandle>(null);
  const lastHtml = useRef(value);
  const [page] = useState(() => buildPage(toEditorHtml(value), placeholder));
  const [state, setState] = useState<EditorState>(EMPTY_STATE);
  const [words, setWords] = useState(() => countWords(value));
  const [color, setColor] = useState('#212121');
  const [highlight, setHighlight] = useState('#fff59d');
  const [linkOpen, setLinkOpen] = useState(false);

  // Toolbar scrolling: arrows appear at either end while more buttons are hidden that way.
  const toolScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [toolViewW, setToolViewW] = useState(0);
  const [toolContentW, setToolContentW] = useState(0);
  const [toolX, setToolX] = useState(0);
  const canScrollLeft = toolX > 2;
  const canScrollRight = toolX + toolViewW < toolContentW - 2;
  const scrollTools = (dir: 1 | -1) =>
    toolScroll.current?.scrollTo({
      x: Math.max(0, Math.min(toolContentW - toolViewW, toolX + dir * toolViewW * 0.7)),
      animated: true,
    });

  // Value replaced from outside (e.g. another routine opened): load it into the editor.
  useEffect(() => {
    if (value === lastHtml.current) return;
    lastHtml.current = value;
    webRef.current?.injectJavaScript(`window.setHTML(${JSON.stringify(toEditorHtml(value))}); true;`);
  }, [value]);

  const run = (name: string, arg?: string) =>
    webRef.current?.injectJavaScript(`window.cmd(${JSON.stringify(name)}, ${JSON.stringify(arg ?? null)}); true;`);

  const onMessage = (data: string) => {
    let msg: { type: string; html?: string; words?: number } & Partial<EditorState>;
    try {
      msg = JSON.parse(data);
    } catch {
      return;
    }
    if (typeof msg.words === 'number') setWords(msg.words);
    if (msg.type === 'change' && typeof msg.html === 'string') {
      lastHtml.current = msg.html;
      onChange(msg.html);
    } else if (msg.type === 'state') {
      setState({ ...EMPTY_STATE, ...msg, block: msg.block || 'p' } as EditorState);
    }
  };

  const blockLabel = BLOCKS.find((b) => b.key === state.block)?.label ?? 'Paragraph';

  return (
    <View style={styles.editor}>
      <View style={styles.toolbar}>
        {/* One line from Undo to •••; swipe sideways when it is wider than the screen. */}
        <View style={styles.toolStrip}>
        <ScrollView
          ref={toolScroll}
          horizontal
          showsHorizontalScrollIndicator
          keyboardShouldPersistTaps="always"
          scrollEventThrottle={16}
          onLayout={(e) => setToolViewW(e.nativeEvent.layout.width)}
          onContentSizeChange={(w) => setToolContentW(w)}
          onScroll={(e) => setToolX(e.nativeEvent.contentOffset.x)}
          contentContainerStyle={styles.toolRow}>
          <Group first>
            <ToolButton icon={icon('arrow.uturn.backward', 'undo')} label="Undo" onPress={() => run('undo')} />
            <ToolButton icon={icon('arrow.uturn.forward', 'redo')} label="Redo" onPress={() => run('redo')} />
          </Group>

          <View style={styles.divider} />
          <MenuTrigger
            label="Text style"
            items={BLOCKS.map((b) => ({
              key: b.key,
              label: b.label,
              active: state.block === b.key,
              onPress: () => run('block', b.key),
            }))}
            renderTrigger={() => (
              <View style={styles.blockSelect}>
                <Text style={styles.blockSelectText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                  {blockLabel}
                </Text>
                <SymbolView name={icon('chevron.down', 'arrow_drop_down')} size={18} tintColor={INK} />
              </View>
            )}
          />

          <Group>
            <ToolButton icon={icon('bold', 'format_bold')} label="Bold" active={state.bold} onPress={() => run('bold')} />
            <ToolButton icon={icon('italic', 'format_italic')} label="Italic" active={state.italic} onPress={() => run('italic')} />
            <ToolButton
              icon={icon('underline', 'format_underlined')}
              label="Underline"
              active={state.underline}
              onPress={() => run('underline')}
            />
            <MenuTrigger
              label="Text colour"
              items={TEXT_COLORS.map(([name, hex]) => ({
                key: hex,
                label: name,
                swatch: hex,
                active: color === hex,
                onPress: () => {
                  setColor(hex);
                  run('foreColor', hex);
                },
              }))}
              renderTrigger={() => (
                <View style={styles.iconWithBar}>
                  <Text style={styles.colorA} maxFontSizeMultiplier={1}>
                    A
                  </Text>
                  <View style={[styles.colorBar, { backgroundColor: color }]} />
                </View>
              )}
            />
            <MenuTrigger
              label="Highlight"
              items={HIGHLIGHTS.map(([name, hex]) => ({
                key: name,
                label: name,
                swatch: hex,
                active: highlight === hex,
                onPress: () => {
                  if (hex !== 'transparent') setHighlight(hex);
                  run('hiliteColor', hex);
                },
              }))}
              renderTrigger={() => (
                <View style={styles.iconWithBar}>
                  <SymbolView name={icon('highlighter', 'border_color')} size={17} tintColor={INK} />
                  <View style={[styles.colorBar, { backgroundColor: highlight }]} />
                </View>
              )}
            />
            <ToolButton icon={icon('link', 'link')} label="Link" onPress={() => setLinkOpen(true)} />
          </Group>

          <Group>
            <MenuTrigger
              label="Alignment"
              items={(['left', 'center', 'right', 'justify'] as const).map((a) => ({
                key: a,
                label: a === 'justify' ? 'Justify' : `Align ${a}`,
                icon: ALIGN_ICONS[a],
                active: state.align === a,
                onPress: () => run(`justify${a === 'justify' ? 'Full' : a[0].toUpperCase() + a.slice(1)}`),
              }))}
              renderTrigger={() => (
                <View style={styles.withCaret}>
                  <SymbolView name={ALIGN_ICONS[state.align]} size={20} tintColor={INK} />
                  <SymbolView name={icon('chevron.down', 'arrow_drop_down')} size={14} tintColor={INK} />
                </View>
              )}
            />
            <ToolButton
              icon={icon('list.bullet', 'format_list_bulleted')}
              label="Bulleted list"
              active={state.ul}
              onPress={() => run('insertUnorderedList')}
            />
            <ToolButton
              icon={icon('list.number', 'format_list_numbered')}
              label="Numbered list"
              active={state.ol}
              onPress={() => run('insertOrderedList')}
            />
            <ToolButton icon={icon('decrease.indent', 'format_indent_decrease')} label="Decrease indent" onPress={() => run('outdent')} />
            <ToolButton icon={icon('increase.indent', 'format_indent_increase')} label="Increase indent" onPress={() => run('indent')} />
          </Group>

          <Group>
            <MenuTrigger
              label="Insert"
              items={[
                { key: 'link', label: 'Link', icon: icon('link', 'link'), onPress: () => setLinkOpen(true) },
                { key: 'hr', label: 'Horizontal line', icon: icon('minus', 'horizontal_rule'), onPress: () => run('insertHorizontalRule') },
                { key: 'table', label: 'Table', icon: icon('tablecells', 'table_chart'), onPress: () => run('table') },
                { key: 'pre', label: 'Code block', icon: icon('curlybraces', 'data_object'), onPress: () => run('block', 'pre') },
              ]}
              renderTrigger={() => (
                <View style={styles.withCaret}>
                  <SymbolView name={icon('plus', 'add')} size={20} tintColor={ACTIVE_INK} />
                  <Text style={styles.insertText} maxFontSizeMultiplier={1.2}>
                    Insert
                  </Text>
                  <SymbolView name={icon('chevron.down', 'arrow_drop_down')} size={14} tintColor={ACTIVE_INK} />
                </View>
              )}
            />
            <MenuTrigger
              label="Line spacing"
              items={['1', '1.15', '1.5', '2'].map((h) => ({
                key: h,
                label: h === '1' ? 'Single' : h === '2' ? 'Double' : h,
                onPress: () => run('lineHeight', h),
              }))}
              renderTrigger={() => (
                <View style={styles.withCaret}>
                  <SymbolView name={icon('arrow.up.and.down.text.horizontal', 'format_line_spacing')} size={20} tintColor={INK} />
                  <SymbolView name={icon('chevron.down', 'arrow_drop_down')} size={14} tintColor={INK} />
                </View>
              )}
            />
            <MenuTrigger
              label="More formatting"
              align="right"
              items={[
                {
                  key: 'strike',
                  label: 'Strikethrough',
                  icon: icon('strikethrough', 'strikethrough_s'),
                  shortcut: 'Ctrl+Shift+S',
                  active: state.strike,
                  onPress: () => run('strikeThrough'),
                },
                { key: 'code', label: 'Inline code', icon: icon('chevron.left.forwardslash.chevron.right', 'code'), shortcut: 'Ctrl+E', onPress: () => run('code') },
                { key: 'quote', label: 'Quote', icon: icon('quote.opening', 'format_quote'), shortcut: 'Ctrl+Shift+B', onPress: () => run('block', 'blockquote') },
                { key: 'clear', label: 'Clear formatting', icon: icon('eraser', 'format_clear'), divider: true, onPress: () => run('clear') },
              ]}
              renderTrigger={(open) => (
                <View style={[styles.toolButton, open && styles.toolButtonActive]}>
                  <SymbolView name={icon('ellipsis', 'more_horiz')} size={20} tintColor={open ? ACTIVE_INK : INK} />
                </View>
              )}
            />
          </Group>
        </ScrollView>
        {canScrollLeft ? (
          <Pressable
            onPress={() => scrollTools(-1)}
            accessibilityRole="button"
            accessibilityLabel="Show earlier tools"
            style={[styles.scrollArrow, styles.scrollArrowLeft]}>
            <SymbolView name={icon('chevron.left', 'chevron_left')} size={22} tintColor={ACTIVE_INK} />
          </Pressable>
        ) : null}
        {canScrollRight ? (
          <Pressable
            onPress={() => scrollTools(1)}
            accessibilityRole="button"
            accessibilityLabel="Show more tools"
            style={[styles.scrollArrow, styles.scrollArrowRight]}>
            <SymbolView name={icon('chevron.right', 'chevron_right')} size={22} tintColor={ACTIVE_INK} />
          </Pressable>
        ) : null}
        </View>

        <Pressable
          onPress={() => Alert.alert('AI Assistant', 'AI Assistant is not available in the app yet.')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.aiButton, pressed && { opacity: 0.6 }]}>
          <SymbolView name={icon('sparkles', 'auto_awesome')} size={20} tintColor={AI_PURPLE} />
          <Text style={styles.aiText} maxFontSizeMultiplier={1.3}>
            AI Assistant
          </Text>
        </Pressable>
      </View>

      <EditorFrame
        ref={webRef}
        html={page}
        onMessage={onMessage}
        height={minHeight}
        accessibilityLabel={accessibilityLabel}
      />

      <View style={styles.footer}>
        <View style={styles.footerTip}>{footerTip}</View>
        <Text style={styles.wordCount} maxFontSizeMultiplier={1.3}>
          {words} {words === 1 ? 'word' : 'words'}
        </Text>
      </View>

      <LinkDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        onInsert={(url) => {
          setLinkOpen(false);
          run('link', /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { borderWidth: 1, borderColor: '#e8ecf3', borderRadius: 10, overflow: 'hidden', backgroundColor: '#fff' },
  toolbar: {
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 4,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e8ecf3',
  },
  toolStrip: { position: 'relative' },
  toolRow: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'center', paddingRight: 36, paddingBottom: 4 },
  scrollArrow: {
    position: 'absolute',
    top: 0,
    bottom: 4,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(248,250,252,0.95)',
  },
  scrollArrowLeft: { left: 0, borderRightWidth: 1, borderRightColor: '#e2e8f0' },
  scrollArrowRight: { right: 0, borderLeftWidth: 1, borderLeftColor: '#e2e8f0' },
  divider: { width: 1, height: 24, backgroundColor: '#dbe1ea', marginHorizontal: 6 },
  toolButton: { width: 36, height: 38, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  toolButtonActive: { backgroundColor: ACTIVE_BG },
  blockSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 132,
    height: 38,
    paddingLeft: 10,
    paddingRight: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  blockSelectText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#0f172a' },
  iconWithBar: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  colorA: { fontSize: 17, fontWeight: '700', color: INK, lineHeight: 20, textDecorationLine: 'underline' },
  colorBar: { width: 18, height: 4, borderRadius: 1, marginTop: 1 },
  withCaret: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 38, paddingHorizontal: 6 },
  insertText: { fontSize: 15, fontWeight: '700', color: ACTIVE_INK },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 12,
  },
  aiText: { fontSize: 15, fontWeight: '700', color: AI_PURPLE },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f8fafc',
    borderTopWidth: 1,
    borderTopColor: '#eef1f6',
  },
  footerTip: { flex: 1 },
  wordCount: { fontSize: 13, fontWeight: '700', color: '#64748b' },
});
