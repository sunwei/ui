export { MdfUI, Portal, getMdfUIContext, setMdfUIContext } from './root/index.js';
export type { MdfTheme, MdfUIContext } from './root/index.js';

export { Button, buttonVariants } from './primitives/button/index.js';
export type { ButtonProps, ButtonSize, ButtonVariant } from './primitives/button/index.js';

export {
	ButtonGroup,
	ButtonGroupSeparator,
	buttonGroupVariants
} from './primitives/button-group/index.js';
export type { ButtonGroupOrientation } from './primitives/button-group/index.js';

export {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	CardAction
} from './primitives/card/index.js';

export { Input } from './primitives/input/index.js';

export { Badge, badgeVariants } from './primitives/badge/index.js';
export type { BadgeVariant } from './primitives/badge/index.js';

export {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogOverlay,
	DialogPortal,
	DialogTitle,
	DialogTrigger
} from './primitives/dialog/index.js';

export {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetOverlay,
	SheetPortal,
	SheetTitle,
	SheetTrigger
} from './primitives/sheet/index.js';

export {
	Avatar,
	AvatarImage,
	AvatarFallback,
	AvatarBadge,
	AvatarGroup,
	AvatarGroupCount
} from './primitives/avatar/index.js';

export {
	DropdownMenu,
	DropdownMenuPortal,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuGroupHeading,
	DropdownMenuItem,
	DropdownMenuCheckboxGroup,
	DropdownMenuCheckboxItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger
} from './primitives/dropdown-menu/index.js';

export { AppCard } from './patterns/app-card/index.js';

export { Skeleton } from './primitives/skeleton/index.js';

export { SetupSteps } from './patterns/setup-steps/index.js';
export type { SetupStep } from './patterns/setup-steps/index.js';

export { NameserverList } from './patterns/nameserver-list/index.js';

export { DomainTable } from './patterns/domain-table/index.js';
export type { DomainRow } from './patterns/domain-table/index.js';

export { Textarea } from './primitives/textarea/index.js';

export { SegmentedControl } from './patterns/segmented-control/index.js';
export type { SegmentOption } from './patterns/segmented-control/index.js';

export { DroppedFilesStatus } from './patterns/dropped-files-status/index.js';
export { LiveSiteCard } from './patterns/live-site-card/index.js';
export { NextStepCallout } from './patterns/next-step-callout/index.js';
export { AgentPromptComposer } from './patterns/agent-prompt-composer/index.js';
export { DeployPreviewPanel } from './patterns/deploy-preview-panel/index.js';

export { StudioTopbar } from './patterns/studio-topbar/index.js';
export type { StudioTopbarNav, StudioTopbarTheme } from './patterns/studio-topbar/index.js';

export { WorkspaceSplit } from './patterns/workspace-split/index.js';

export {
	DEFAULT_NAMESERVERS,
	SETUP_STEPS
} from './patterns/domains-shared/index.js';
export type {
	DomainItem,
	DomainSetupPhase,
	DomainType
} from './patterns/domains-shared/index.js';
