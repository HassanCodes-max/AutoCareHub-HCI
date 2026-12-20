import { useMemo, useState } from 'react';

/**
 * A small reusable form hook so every form behaves the same way (consistency).
 *
 * - Errors are calculated from the current values with the given validate function.
 * - An error is only SHOWN after the user leaves the field (blur) or presses submit,
 *   so people are not shouted at while they are still typing.
 * - On submit with errors, focus moves to the first invalid field (error recovery).
 */
export function useForm(initialValues, validate, idPrefix = 'form') {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => validate(values), [values, validate]);
  const errorCount = Object.keys(errors).length;

  const visibleError = (name) => (touched[name] || submitted ? errors[name] : undefined);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  /** Props for a text/select/textarea field: <FormField {...field('email')} /> */
  function field(name) {
    return {
      id: `${idPrefix}-${name}`,
      name,
      value: values[name] ?? '',
      onChange: handleChange,
      onBlur: handleBlur,
      error: visibleError(name),
    };
  }

  function handleSubmit(onValid) {
    return (event) => {
      event.preventDefault();
      setSubmitted(true);
      if (errorCount > 0) {
        const firstInvalid = Object.keys(errors)[0];
        document.getElementById(`${idPrefix}-${firstInvalid}`)?.focus();
        return;
      }
      onValid(values);
    };
  }

  function reset(nextValues = initialValues) {
    setValues(nextValues);
    setTouched({});
    setSubmitted(false);
  }

  return {
    values,
    setValues,
    errors,
    field,
    visibleError,
    handleChange,
    handleSubmit,
    reset,
    // Message for the summary alert shown at the top of a form after a failed submit.
    formAlert: submitted && errorCount > 0
      ? `Please correct the ${errorCount} highlighted field${errorCount > 1 ? 's' : ''}.`
      : '',
  };
}
