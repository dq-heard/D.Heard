// Port of EmailPreviewModal using the native <dialog>: focus trap, Escape, inert background and
// focus return all come from showModal(), so no portal and no hand-rolled focus handling.
import { useEffect, useRef, useState } from "react";
import { BsXLg, BsDisplay, BsPhone } from "react-icons/bs";
import "@/styles/email.css";

type Template = { label: string; fileName: string };

type Props = {
  title: string;
  slug: string; // folder under public/email-templates/
  templates: Template[];
  onClose: () => void;
};

const EmailPreview = ({ title, slug, templates, onClose }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [fileName, setFileName] = useState(templates[0]?.fileName ?? "");
  const [view, setView] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  // Closing through the dialog (rather than just unmounting) lets the browser return focus
  // to the button that opened it. Escape does this natively; both paths fire "close".
  const close = () => dialogRef.current?.close();

  const current =
    templates.find((t) => t.fileName === fileName) ?? templates[0];
  if (!current) return null;

  return (
    <dialog
      ref={dialogRef}
      className="email-dialog"
      aria-labelledby="email-preview-title"
      onClose={onClose}
      onClick={(e) => {
        // Clicking the dark area around the frame closes it
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="email-modal-container glass-inner-card">
        <div className="email-modal-header">
          <h2 id="email-preview-title" className="modal-title">
            {title} E-mail Preview
          </h2>

          <button
            type="button"
            className="email-close button-surface"
            onClick={close}
            aria-label="Close preview"
          >
            <BsXLg aria-hidden="true" focusable="false" />
          </button>
        </div>

        <div className="email-modal-toolbar">
          <div
            className="email-toolbar-group"
            role="group"
            aria-label="E-mail templates"
          >
            {templates.map((tpl) => (
              <button
                key={tpl.fileName}
                type="button"
                className="chip button-surface"
                aria-pressed={tpl.fileName === current.fileName}
                onClick={() => setFileName(tpl.fileName)}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div
            className="email-toolbar-group"
            role="group"
            aria-label="Preview size"
          >
            <button
              type="button"
              className="chip button-surface"
              aria-pressed={view === "desktop"}
              onClick={() => setView("desktop")}
            >
              <BsDisplay aria-hidden="true" focusable="false" />
              <span className="btn-text">Desktop</span>
              <span className="sr-only btn-text-sr"> view</span>
            </button>
            <button
              type="button"
              className="chip button-surface"
              aria-pressed={view === "mobile"}
              onClick={() => setView("mobile")}
            >
              <BsPhone aria-hidden="true" focusable="false" />
              <span className="btn-text">Mobile</span>
              <span className="sr-only btn-text-sr"> view</span>
            </button>
          </div>
        </div>

        <div className="email-modal-body">
          <div className={`iframe-wrapper ${view}`}>
            <iframe
              key={current.fileName}
              src={`/email-templates/${slug}/${current.fileName}`}
              title={`Preview of ${current.label}`}
              className="preview-iframe"
              sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default EmailPreview;
