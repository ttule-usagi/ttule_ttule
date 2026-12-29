'use client';

interface Props {
  id: string;
  label: string;
  value: string; // 'YYYY-MM-DD'
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  required?: boolean;
}

export default function FormTypeCalendar({ id, label, value, onChange, min, max, required = false }: Props) {
  return (
    <div className='flex flex-col gap-3 w-full'>
      <label
        htmlFor={id}
        className='text-typo-base text-brand-gray-100'
      >
        {label}
        {required && <span className='text-orange-500 ml-0.5'>*</span>}
      </label>
      <div className='relative w-full min-w-0'>
        <input
          id={id}
          type='date'
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          className={`block w-full min-w-0 max-w-full appearance-none max-h-11 rounded-lg border border-brand-gray-200 
        px-3 py-2 text-typo-base text-brand-gray-700 font-light bg-brand-gray-50 
        focus:outline-none focus:bg-brand-gray-0 focus:border-brand-blue-400 shadow-xs ${!value ? 'touch:text-transparent' : ''}`}
        />
        {!value && (
          <span className='hidden touch:flex pointer-events-none absolute inset-y-0 left-3 h-11 items-center text-typo-base text-brand-gray-300'>
            연도-월-일
          </span>
        )}
      </div>
    </div>
  );
}
