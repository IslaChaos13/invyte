import { useState } from 'react';
import FormField from '../common/FormField';

export default function MultiSelectWithCustom({
    label,
    options,
    selected = [],
    onChange,
}) {
    const [customValue, setCustomValue] = useState('');

    function handleToggle(e) {
        const { value, checked } = e.target;
        const updated = checked
            ? [...selected, value]
            : selected.filter((item) => item !== value);
        onChange(updated);
    }

    function handleAddCustom() {
        const trimmed = customValue.trim();
        if (!trimmed || selected.includes(trimmed)) return;
        onChange([...selected, trimmed]);
        setCustomValue('');
    }

    function handleRemove(itemToRemove) {
        onChange(selected.filter((item) => item !== itemToRemove));
    }

    const customEntries = selected.filter((item) => !options.includes(item));

   return (
    <fieldset className="form-field">
        <legend>{label}</legend>
        <span className="field-hint">Select all that apply.</span>

        <div className="checkbox-grid">
            {options.map((option) => (
                <label key={option} htmlFor={`meal-${option}`} className="checkbox-option">
                    <input
                        id={`meal-${option}`}
                        type="checkbox"
                        value={option}
                        checked={selected.includes(option)}
                        onChange={handleToggle}
                    />
                    <span>{option}</span>
                </label>
            ))}
        </div>

        <div className="custom-input-row">
            <FormField
                id="customMealInput"
                label="Add a custom option"
                type="text"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustom();
                    }
                }}
            />
            <button
                type="button"
                onClick={handleAddCustom}
                className="btn-primary btn btn-sm"
            >
                Add
            </button>
        </div>

        <div className="custom-tag-grid">
            {customEntries.map((item) => (
                <span key={item} className="custom-meal-tag">
                    {item}
                    <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${item}`}
                        className="btn btn-icon"
                    >
                        ×
                    </button>
                </span>
            ))}
        </div>
    </fieldset>
);
}