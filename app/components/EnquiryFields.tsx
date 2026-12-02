const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", maxLength: 100, icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254, icon: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M3 7l9 7 9-7" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", maxLength: 30, icon: "M6 3 4 4a2 2 0 0 0-1 2c1 7 8 14 15 15a2 2 0 0 0 2-1l1-2a1 1 0 0 0-.4-1.3l-4.1-2.5a1 1 0 0 0-1.2.1L14 15.6a13 13 0 0 1-5.6-5.6l1.3-1.3a1 1 0 0 0 .1-1.2L7.3 3.4A1 1 0 0 0 6 3Z" },
] as const;

function FieldIcon({ path }: { path: string }) {
  return (
    <span className="floor-plan-dialog__field-icon" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  );
}

export function EnquiryFields({ showMessage = false }: { showMessage?: boolean }) {
  return (
    <>
      {fields.map(({ label, icon, ...input }) => (
        <div key={input.name} className="floor-plan-dialog__field">
          <FieldIcon path={icon} />
          <input {...input} aria-label={label} placeholder={label} required />
        </div>
      ))}
      {showMessage && (
        <div className="floor-plan-dialog__field">
          <FieldIcon path="M21 11a7 7 0 0 1-7 7H9l-5 3v-5a7 7 0 0 1-1-4v-1a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7Z" />
          <textarea name="message" aria-label="Message (optional)" placeholder="Message (optional)" rows={2} maxLength={1000} />
        </div>
      )}
    </>
  );
}

export function EnquirySubmit({ label, sending }: { label: string; sending: boolean }) {
  return (
    <button className="floor-plan-dialog__submit" type="submit" disabled={sending}>
      {sending ? "Sending..." : label}
      <span aria-hidden="true">&rarr;</span>
    </button>
  );
}
