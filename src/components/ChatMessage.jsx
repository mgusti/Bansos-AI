import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Check,
  Copy,
  Download,
  FileText,
  Info,
  RefreshCw,
  Square,
  UserRound,
  X,
} from "lucide-react";
import { formatTime } from "../lib/format";
import { formatFileSize } from "../lib/files.js";
import SolanaLogo from "./SolanaLogo.jsx";
import ToolActivity from "./ToolActivity.jsx";

function CodeBlock({ children }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);

  const child = Array.isArray(children) ? children[0] : children;
  const className = child?.props?.className || "";
  const language = className.replace(/^language-/, "") || "code";

  const copy = async () => {
    const text = ref.current?.innerText || "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard bisa diblokir browser; abaikan.
    }
  };

  return (
    <div className="code-block">
      <div className="code-block__bar">
        <span>{language}</span>
        <button type="button" onClick={copy} className="code-block__copy">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
      <pre ref={ref}>{children}</pre>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="typing" aria-label="AI sedang mengetik">
      <span />
      <span />
      <span />
    </span>
  );
}

function AttachmentList({ attachments, onPreview }) {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="message__attachments" aria-label="Lampiran">
      {attachments.map((file) => {
        if (file.kind === "image" && file.dataUrl) {
          return (
            <button
              key={file.id}
              type="button"
              className="message-attachment message-attachment--image"
              onClick={() => onPreview?.(file)}
              title={`${file.name} (${formatFileSize(file.size)}) — klik untuk memperbesar`}
            >
              <img src={file.dataUrl} alt={file.name} />
              <span className="message-attachment__caption">{file.name}</span>
            </button>
          );
        }

        return (
          <div
            key={file.id}
            className="message-attachment message-attachment--file"
            title={file.name}
          >
            <span className="message-attachment__file-icon">
              <FileText size={15} />
            </span>
            <span className="message-attachment__file-meta">
              <span className="message-attachment__name">{file.name}</span>
              <span className="message-attachment__size">
                {formatFileSize(file.size)}
                {file.truncated ? " · dipotong" : ""}
                {file.kind === "image" && !file.dataUrl ? " · pratinjau tidak tersimpan" : ""}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function ChatMessage({ message, isLast, onRegenerate, onStop }) {
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(null);
  const isAssistant = message.role === "assistant";
  const pending = Boolean(message.pending);

  useEffect(() => {
    if (!preview) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview]);

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // abaikan
    }
  };

  return (
    <article className={`message message--${message.role}`}>
      <div className={`avatar avatar--${message.role}`}>
        {isAssistant ? <SolanaLogo size={16} /> : <UserRound size={16} />}
      </div>

      <div className="message__body">
        <div className="message__meta">
          <span className="message__author">{isAssistant ? "Bansos AI" : "Kamu"}</span>
          {message.model && <span className="message__model">{message.model}</span>}
          <span className="message__time">{formatTime(message.createdAt)}</span>
        </div>

        {isAssistant && message.tools?.length > 0 && <ToolActivity tools={message.tools} />}

        {message.attachments?.length > 0 && (
          <AttachmentList attachments={message.attachments} onPreview={setPreview} />
        )}

        <div className="message__content">
          {isAssistant ? (
            message.content ? (
              <div className="markdown">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                    a: ({ node, children, ...props }) => (
                      <a {...props} target="_blank" rel="noreferrer noopener">
                        {children}
                      </a>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
                {pending && <span className="stream-cursor" />}
              </div>
            ) : pending ? (
              <TypingDots />
            ) : message.error || message.stopped ? null : (
              <p className="message__empty">Tidak ada balasan.</p>
            )
          ) : (
            message.content ? <p className="user-text">{message.content}</p> : null
          )}
        </div>

        {message.error && (
          <p className="message__error">
            <span className="dot dot--danger" /> {message.error}
          </p>
        )}

        {message.stopped && !pending && (
          <p className="message__note">
            <Square size={11} /> Dihentikan oleh pengguna
          </p>
        )}

        {message.notice && (
          <p className="message__notice">
            <Info size={12} /> {message.notice}
          </p>
        )}

        {message.usage?.total_tokens ? (
          <p className="message__note">{message.usage.total_tokens} token</p>
        ) : null}

        {!pending && message.content && (
          <div className="message__actions">
            <button type="button" className="ghost-btn" onClick={copyMessage}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Tersalin" : "Salin"}
            </button>
            {isAssistant && isLast && onRegenerate && (
              <button type="button" className="ghost-btn" onClick={onRegenerate}>
                <RefreshCw size={13} /> Ulangi
              </button>
            )}
            {isAssistant && pending && onStop && (
              <button type="button" className="ghost-btn" onClick={onStop}>
                <Square size={13} /> Stop
              </button>
            )}
          </div>
        )}
      </div>

      {preview && (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${preview.name}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreview(null);
          }}
        >
          <div className="image-lightbox__panel">
            <div className="image-lightbox__bar">
              <span className="image-lightbox__name">{preview.name}</span>
              <span className="image-lightbox__size">{formatFileSize(preview.size)}</span>
              <span className="image-lightbox__spacer" />
              <a className="ghost-btn" href={preview.dataUrl} download={preview.name}>
                <Download size={13} /> Unduh
              </a>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setPreview(null)}
                aria-label="Tutup pratinjau"
              >
                <X size={13} /> Tutup
              </button>
            </div>
            <img src={preview.dataUrl} alt={preview.name} />
          </div>
        </div>
      )}
    </article>
  );
}
