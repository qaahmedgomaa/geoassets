// C-10 ReadOnlyField: label + value that cannot be changed (e.g. own role, BR-17); not a disabled control.
export function ReadOnlyField({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <>
      <div className="label" id={`${id}-label`}>
        {label}
      </div>
      <div className="ro" id={id} aria-labelledby={`${id}-label`} role="textbox" aria-readonly="true">
        {value}
      </div>
    </>
  );
}
