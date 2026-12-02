// StacklyUI — public API surface.

// Utilities
export { cn } from "./lib/cn";

// Hooks
export { useReducedMotion } from "./hooks/use-reduced-motion";
export { useInView, type UseInViewOptions } from "./hooks/use-in-view";
export {
  usePointerVars,
  type PointerVarsOptions,
} from "./hooks/use-pointer-vars";

// Components
export {
  AuroraBackground,
  type AuroraBackgroundProps,
} from "./components/aurora-background";
export {
  SpotlightCard,
  type SpotlightCardProps,
} from "./components/spotlight-card";
export { Card3D, type Card3DProps } from "./components/card-3d";
export { GradientText, type GradientTextProps } from "./components/gradient-text";
export { Reveal, type RevealProps } from "./components/reveal";
export {
  BentoGrid,
  BentoCard,
  type BentoGridProps,
  type BentoCardProps,
} from "./components/bento-grid";
export { AnimatedBeam, type AnimatedBeamProps } from "./components/animated-beam";
export { Marquee, type MarqueeProps } from "./components/marquee";
export {
  MagneticButton,
  type MagneticButtonProps,
} from "./components/magnetic-button";
export { AsyncButton, type AsyncButtonProps } from "./components/async-button";
export {
  ShortcutRecorder,
  type ShortcutRecorderProps,
  type Shortcut,
} from "./components/shortcut-recorder";
export { FileDropzone, type FileDropzoneProps } from "./components/file-dropzone";
export {
  DataTable,
  type DataTableProps,
  type DataTableColumn,
  type DataTableFilterType,
} from "./components/data-table";
export { JsonViewer, type JsonViewerProps, type JsonValue } from "./components/json-viewer";
export { CodeDiff, type CodeDiffProps } from "./components/code-diff";
export { ContrastChecker, type ContrastCheckerProps } from "./components/contrast-checker";
export { DiceRoller, type DiceRollerProps } from "./components/dice-roller";
export { ScratchCard, type ScratchCardProps } from "./components/scratch-card";
export { CoinFlip, type CoinFlipProps, type CoinSide } from "./components/coin-flip";
export { MemoryMatch, type MemoryMatchProps } from "./components/memory-match";
export {
  SyncStatus,
  type SyncStatusProps,
  type SyncState,
} from "./components/sync-status";
export {
  NumberTicker,
  type NumberTickerProps,
} from "./components/number-ticker";
export {
  ThemeProvider,
  ThemeScript,
  useTheme,
  type Theme,
  type ThemeProviderProps,
} from "./components/theme-provider";
export { ThemeToggle, type ThemeToggleProps } from "./components/theme-toggle";

// ---------------------------------------------------------------- Primitives
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from "./components/button";
export { Badge, type BadgeProps, type BadgeVariant } from "./components/badge";
export { Input, type InputProps } from "./components/input";
export { Textarea, type TextareaProps } from "./components/textarea";
export { Label, type LabelProps } from "./components/label";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/card";
export { Separator, type SeparatorProps } from "./components/separator";
export { Avatar, AvatarImage, AvatarFallback } from "./components/avatar";
export { Skeleton, type SkeletonProps } from "./components/skeleton";
export { Checkbox, type CheckboxProps } from "./components/checkbox";
export { Switch, type SwitchProps } from "./components/switch";
export { RadioGroup, RadioGroupItem } from "./components/radio-group";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
} from "./components/select";
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  type TabsProps,
} from "./components/tabs";
export {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "./components/tooltip";
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/accordion";
export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./components/dialog";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./components/dropdown-menu";
export {
  Alert,
  AlertTitle,
  AlertDescription,
  type AlertProps,
  type AlertVariant,
} from "./components/alert";
export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
} from "./components/alert-dialog";
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverContent,
} from "./components/popover";
export {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from "./components/hover-card";
export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./components/collapsible";
export { AspectRatio } from "./components/aspect-ratio";
export { Progress, type ProgressProps } from "./components/progress";
export { Slider, type SliderProps } from "./components/slider";
export {
  Calendar,
  type CalendarProps,
  type CalendarMode,
  type CalendarValue,
  type CalendarMarker,
  type CalendarPreset,
  type DateRange,
} from "./components/calendar";
export { Toggle, type ToggleProps } from "./components/toggle";
export { ToggleGroup, ToggleGroupItem } from "./components/toggle-group";
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./components/breadcrumb";
export { Kbd, type KbdProps } from "./components/kbd";
export { Spinner, type SpinnerProps } from "./components/spinner";
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "./components/sheet";
export {
  Combobox,
  useAnchorRect,
  type ComboboxOption,
  type ComboboxSize,
  type ComboboxProps,
} from "./components/combobox";
export {
  MultiSelect,
  type MultiSelectOption,
  type MultiSelectSize,
  type MultiSelectProps,
} from "./components/multi-select";
export {
  Pagination,
  paginationRange,
  type PaginationProps,
  type PaginationItem,
  type PaginationSize,
  type PaginationRangeOptions,
} from "./components/pagination";
export {
  DatePicker,
  type DatePickerProps,
  type DatePickerMode,
  type DatePickerSize,
  type DatePickerValue,
} from "./components/date-picker";
export {
  toast,
  Toaster,
  toastStore,
  type ToasterProps,
  type ToastType,
  type ToastPosition,
  type ToastAction,
  type ToastOptions,
  type ToastRecord,
  type PromiseMessages,
} from "./components/toast";
