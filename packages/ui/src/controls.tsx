'use client';
import { useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Check, ChevronDown, LoaderCircle } from 'lucide-react';
import { motion } from 'motion/react';
import * as Select from '@radix-ui/react-select';
import * as Tooltip from '@radix-ui/react-tooltip';
import { transitions } from './tokens';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  tone?: 'glass' | 'primary' | 'quiet' | 'danger';
  busy?: boolean;
};
function buttonClass(tone: ButtonProps['tone'], className: string) {
  return ['ui-button', tone === 'glass' || tone === 'primary' ? 'ui-glass-control' : '', className]
    .filter(Boolean)
    .join(' ');
}

export function ButtonLink({
  tone = 'glass',
  className = '',
  ...props
}: ComponentPropsWithRef<'a'> & { href: string; tone?: 'glass' | 'primary' }) {
  return <a {...props} className={buttonClass(tone, className)} data-tone={tone} />;
}

export function Button({
  tone = 'glass',
  className = '',
  children,
  busy,
  type = 'button',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={buttonClass(tone, className)}
      type={type}
      disabled={disabled || busy}
      data-tone={tone}
      aria-busy={busy || undefined}
    >
      <span className="ui-button-label">{children}</span>
      {busy && <LoaderCircle className="ui-spinner" size={18} aria-hidden />}
    </button>
  );
}

export function Hint({ label, children }: { label: ReactNode; children: React.ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="ui-hint" sideOffset={8} collisionPadding={12}>
          {label}
          <Tooltip.Arrow className="ui-hint-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

type IconProps = Omit<ButtonProps, 'aria-label' | 'title'> & { label: string };
export function IconButton({ label, className = '', ...props }: IconProps) {
  return (
    <Hint label={label}>
      <Button {...props} aria-label={label} className={'ui-icon-button ' + className} />
    </Hint>
  );
}

type Option<T extends string> = { value: T; label: string; icon?: ReactNode; count?: number };
type ChoiceProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
  className?: string;
};

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
}: ChoiceProps<T>) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={'ui-segmented ' + className}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            type="button"
            key={option.value}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
          >
            {active && (
              <motion.span
                layoutId={id + '-thumb'}
                className="ui-thumb"
                transition={transitions.settle}
              />
            )}
            <span className="ui-segment-label">
              {option.icon}
              {option.label}
              {option.count !== undefined && <span className="ui-count">{option.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SelectMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
}: ChoiceProps<T>) {
  const selected = options.find((option) => option.value === value);
  return (
    <Select.Root
      value={value}
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next);
        if (option) onChange(option.value);
      }}
    >
      <Select.Trigger
        aria-label={label}
        className={'ui-select-button ui-glass-control ' + className}
      >
        {selected?.icon}
        <Select.Value>{selected?.label}</Select.Value>
        <Select.Icon asChild>
          <ChevronDown aria-hidden size={16} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="ui-menu ui-options"
          position="popper"
          sideOffset={8}
          collisionPadding={12}
        >
          <Select.Viewport className="ui-option-list">
            {options.map((o) => (
              <Select.Item className="ui-option" value={o.value} key={o.value}>
                {o.icon}
                <Select.ItemText>{o.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="ui-toggle"
      onClick={() => onChange(!checked)}
    >
      <span>{label}</span>
      <span className="ui-track">
        <span className="ui-knob">{checked && <Check size={12} aria-hidden />}</span>
      </span>
    </button>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="ui-field">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': hint || error ? id + '-help' : undefined,
      })}
      {(hint || error) && (
        <span id={id + '-help'} role={error ? 'alert' : undefined} className="ui-help">
          {error || hint}
        </span>
      )}
    </div>
  );
}
