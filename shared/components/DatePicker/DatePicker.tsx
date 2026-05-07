"use client";

import React, { useState, useCallback, useEffect } from "react";
import { DatePicker as AntDatePicker } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { CalendarOutlined } from "@ant-design/icons";

const { RangePicker } = AntDatePicker;

export type DatePickerMode = "single" | "range";

export type DatePickerProps = {
  mode: DatePickerMode;
  value?: Dayjs | [Dayjs, Dayjs] | null;
  defaultValue?: Dayjs | [Dayjs, Dayjs];
  onChange?: (value: string | { from: string; to: string }) => void;
  trigger?: "icon" | "input" | React.ReactNode;
  placeholder?: string | [string, string];
  allowClear?: boolean;
  disabled?: boolean;
  size?: "small" | "middle" | "large";
  className?: string;
  confirmText?: string;
  cancelText?: string;
  format?: string;
  disabledDate?: (current: Dayjs) => boolean;
};

const defaultRangeValue: [Dayjs, Dayjs] = [
  dayjs().startOf("month"),
  dayjs().endOf("month"),
];

export function DatePicker({
  mode,
  value: controlledValue,
  defaultValue,
  onChange,
  trigger = "icon",
  placeholder,
  allowClear = false,
  disabled = false,
  size = "small",
  className,
  confirmText = "Confirm",
  cancelText = "Cancel",
  format = "YYYY-MM-DD",
  disabledDate,
}: DatePickerProps) {
  const isControlled = controlledValue !== undefined;
  const defaultVal =
    mode === "range"
      ? (defaultValue ?? defaultRangeValue)
      : (defaultValue ?? null);

  const [internalValue, setInternalValue] = useState<Dayjs | [Dayjs, Dayjs] | null>(
    isControlled ? (controlledValue ?? null) : defaultVal
  );
  const [pendingValue, setPendingValue] = useState<
    Dayjs | [Dayjs, Dayjs] | null
  >(internalValue);
  const [open, setOpen] = useState(false);

  const committedValue = isControlled ? controlledValue : internalValue;

  useEffect(() => {
    if (isControlled && controlledValue !== undefined) {
      setInternalValue(controlledValue ?? null);
      setPendingValue(controlledValue ?? null);
    }
  }, [isControlled, controlledValue]);

  useEffect(() => {
    if (open) {
      setPendingValue(committedValue ?? null);
    }
  }, [open, committedValue]);

  const handlePickerChange = useCallback(
    (
      val: Dayjs | null | [Dayjs | null, Dayjs | null]
    ) => {
      if (mode === "single") {
        setPendingValue(val as Dayjs | null);
      } else {
        const arr = val as [Dayjs | null, Dayjs | null] | null;
        if (arr && arr[0] && arr[1]) {
          setPendingValue([arr[0], arr[1]]);
        }
      }
    },
    [mode]
  );

  const handleConfirm = useCallback(() => {
    if (mode === "single") {
      const single = pendingValue as Dayjs | null;
      if (single) {
        const formatted = single.format(format);
        onChange?.(formatted);
        if (!isControlled) {
          setInternalValue(single);
        }
      }
    } else {
      const range = pendingValue as [Dayjs, Dayjs] | null;
      if (range && range[0] && range[1]) {
        const from = range[0].format(format);
        const to = range[1].format(format);
        onChange?.({ from, to });
        if (!isControlled) {
          setInternalValue(range);
        }
      }
    }
    setOpen(false);
  }, [mode, pendingValue, onChange, format, isControlled]);

  const handleCancel = useCallback(() => {
    setPendingValue(committedValue ?? null);
    setOpen(false);
  }, [committedValue]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setOpen(true);
        setPendingValue(committedValue ?? null);
      }
      // Ignore close requests from picker - only close via Cancel/Confirm buttons
    },
    [committedValue]
  );

  const renderFooter = () => (
    <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-700 mt-2">
      <button
        type="button"
        onClick={handleCancel}
        className="px-3 py-1.5 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors dark:text-neutral-300 dark:bg-neutral-700 dark:hover:bg-neutral-600"
      >
        {cancelText}
      </button>
      <button
        type="button"
        onClick={handleConfirm}
        disabled={
          mode === "single"
            ? !(pendingValue as Dayjs | null)
            : !(
                pendingValue as [Dayjs, Dayjs] | null
              )?.[0] ||
              !(pendingValue as [Dayjs, Dayjs] | null)?.[1]
        }
        className="px-3 py-1.5 text-sm font-semibold text-[#1A1714] bg-[#EBCC8E] hover:bg-[#C49A20] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
      >
        {confirmText}
      </button>
    </div>
  );

  const pickerValue = open ? pendingValue : committedValue;

  const commonPickerProps = {
    size,
    format,
    allowClear,
    disabled,
    open,
    onOpenChange: handleOpenChange,
    value: pickerValue ?? undefined,
    onChange: handlePickerChange,
    renderExtraFooter: renderFooter,
    disabledDate,
  };

  const iconButtonClass =
    "flex items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 p-2 transition-colors hover:bg-neutral-200 dark:border-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700";

  if (mode === "range") {
    const rangePicker = (
      <RangePicker
        {...commonPickerProps}
        value={
          Array.isArray(pickerValue) ? (pickerValue as [Dayjs, Dayjs]) : undefined
        }
        onChange={(dates) => handlePickerChange(dates)}
        placeholder={placeholder as [string, string] | undefined}
        className={trigger === "icon" ? "absolute inset-0 opacity-0 pointer-events-none" : undefined}
      />
    );

    if (trigger === "icon") {
      return (
        <div className={`relative flex items-center ${className ?? ""}`}>
          {rangePicker}
          <button
            type="button"
            aria-label="Select date range"
            onClick={() => setOpen((o) => !o)}
            disabled={disabled}
            className={iconButtonClass}
          >
            <CalendarOutlined className="text-lg text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>
      );
    }

    if (trigger === "input") {
      return (
        <div className={className}>
          <RangePicker
            {...commonPickerProps}
            value={
              Array.isArray(pickerValue)
                ? (pickerValue as [Dayjs, Dayjs])
                : undefined
            }
            onChange={(dates) => handlePickerChange(dates)}
            placeholder={placeholder as [string, string] | undefined}
          />
        </div>
      );
    }

    return (
      <div className={`relative flex items-center ${className ?? ""}`}>
        {rangePicker}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((o) => !o);
            }
          }}
          className="cursor-pointer"
        >
          {trigger}
        </div>
      </div>
    );
  }

  const singlePicker = (
    <AntDatePicker
      {...commonPickerProps}
      value={pickerValue as Dayjs | null}
      onChange={(date) => handlePickerChange(date)}
      placeholder={typeof placeholder === "string" ? placeholder : undefined}
      className={trigger === "icon" ? "absolute inset-0 opacity-0 pointer-events-none" : undefined}
    />
  );

  if (trigger === "icon") {
    return (
      <div className={`relative flex items-center ${className ?? ""}`}>
        {singlePicker}
        <button
          type="button"
          aria-label="Select date"
          onClick={() => setOpen((o) => !o)}
          disabled={disabled}
          className={iconButtonClass}
        >
          <CalendarOutlined className="text-lg text-neutral-600 dark:text-neutral-300" />
        </button>
      </div>
    );
  }

  if (trigger === "input") {
    return (
      <div className={className}>
        <AntDatePicker
          {...commonPickerProps}
          value={pickerValue as Dayjs | null}
          onChange={(date) => handlePickerChange(date)}
          placeholder={typeof placeholder === "string" ? placeholder : undefined}
        />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center ${className ?? ""}`}>
      {singlePicker}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
        className="cursor-pointer"
      >
        {trigger}
      </div>
    </div>
  );
}
