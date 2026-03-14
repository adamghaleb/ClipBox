interface TextInputProps {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
}

export function TextInput({
  id,
  label,
  type = "text",
  autoComplete,
  required,
  value,
  onChange,
  placeholder,
  error,
}: TextInputProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-text-secondary"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
      />
      {error && <p className="mt-1 text-xs text-status-red">{error}</p>}
    </div>
  );
}
