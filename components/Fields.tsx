import { Input } from '@/lib/fields';
import { field } from './ui';

export default function Fields({ fields, values = {} }: { fields: Input[]; values?: Record<string, string> }) {
  return <>{fields.map(([key, label, type = 'text', optional]) => <label key={key} className="grid gap-1">{label}
    {Array.isArray(type) ? <select name={key} required className={field} defaultValue={values[key] ?? ''}>
        <option value="" disabled>Choose…</option>{type.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      : type === 'textarea' ? <textarea name={key} rows={3} maxLength={1000} className={field} defaultValue={values[key]} />
      : <input name={key} type={type} required={!optional} className={field} defaultValue={values[key]} minLength={type === 'password' ? 8 : undefined} />}
  </label>)}</>;
}
