import type { LucideIcon } from 'lucide-react';

type IconButtonProps = {
  icon: LucideIcon;
  /** Read by screen readers and shown as a tooltip. */
  label: string;
  /** Keyboard shortcut, added to the tooltip. */
  shortcut?: string;
  onClick: () => void;
  disabled?: boolean;
  /** For on/off buttons. */
  pressed?: boolean;
};

export default function IconButton({ icon: Icon, label, shortcut, onClick, disabled, pressed }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={shortcut ? `${label} (${shortcut})` : label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-10 cursor-pointer place-items-center rounded-md text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 enabled:hover:bg-slate-100 disabled:cursor-default disabled:opacity-35 aria-pressed:bg-blue-50 aria-pressed:text-blue-700"
    >
      <Icon className="size-5" />
    </button>
  );
}
