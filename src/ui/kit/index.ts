/**
 * Voltage Academy UI kit.
 *
 * Build new screens from these pieces and from `UnitTheme` / `useUnit`.
 * Accent text uses `--accent-ink`. Legacy class names (`.btn`, `.kicker`,
 * `.practice`, `.feedback`) stay valid; don't rename them.
 *
 * Example for a new chapter screen:
 *
 * ```tsx
 * <UnitTheme chapterId={chapter.id}>
 *   <Card accent kicker={<Kicker n="01">Practice</Kicker>} title="Find the current">
 *     <Steps items={[{ lead: "Write Ohm's law.", text: "Then isolate I." }]} />
 *     <Feedback tone="hint">The first hint is how to think about it.</Feedback>
 *   </Card>
 * </UnitTheme>
 * ```
 *
 * Diagram labels use `ArtCallout` from `src/ui/art.tsx`.
 */
export { Icon, ICON_NAMES, type IconName } from "./Icons";
export {
  Block,
  Button,
  Card,
  Chip,
  ChoiceList,
  Dialog,
  Dot,
  Feats,
  Feedback,
  Field,
  Frost,
  IconButton,
  Instrument,
  Kicker,
  Level,
  Meter,
  ProgressSegments,
  Rail,
  RailCard,
  SectionHead,
  Seg,
  Sheet,
  Steps,
  Tiles,
  Tip,
  Toast,
  Toggle,
  Toolbar,
  UnitTheme,
  useUnit,
} from "./kit";
