import { Brain, Code2, PenLine, Terminal } from "lucide-react";
import SolanaLogo from "./SolanaLogo.jsx";

const suggestions = [
  {
    icon: Brain,
    title: "Jelaskan konsep RAG",
    prompt: "Jelaskan konsep RAG (Retrieval-Augmented Generation) dengan analogi sederhana dan contoh implementasinya.",
  },
  {
    icon: Code2,
    title: "Buat REST API Express",
    prompt: "Buatkan REST API sederhana dengan Express.js dan autentikasi JWT, lengkap dengan struktur folder dan penjelasan tiap file.",
  },
  {
    icon: Terminal,
    title: "Debug error React",
    prompt: "Saya punya error 'Too many re-renders' di React. Jelaskan penyebab umumnya dan cara memperbaikinya dengan contoh kode.",
  },
  {
    icon: PenLine,
    title: "Rencana konten 7 hari",
    prompt: "Buat rencana konten media sosial 7 hari untuk produk aplikasi AI, lengkap dengan hook, caption, dan call-to-action.",
  },
];

export default function EmptyState({ onPick, disabled, config }) {
  const expectedKey = config?.keyEnv || "AI_API_KEY";
  return (
    <div className="empty">
      <div className="empty__orb">
        <SolanaLogo size={34} />
      </div>
      <span className="empty__tagline">
        SolanaDash - Aplikasi yang menerima request berformat OpenAI dengan banyak API key dan base
        URL dalam satu Console
      </span>
      <h2>Ada yang bisa saya bantu?</h2>
      <p className="empty__lead">
        Tanyakan apa saja, minta bantuan menulis kode, atau mulai dari ide di bawah ini.
      </p>

      <div className="suggestions">
        {suggestions.map(({ icon: Icon, title, prompt }) => (
          <button
            key={title}
            type="button"
            className="suggestion"
            onClick={() => onPick(prompt)}
            disabled={disabled}
          >
            <span className="suggestion__icon">
              <Icon size={16} />
            </span>
            <span>{title}</span>
          </button>
        ))}
      </div>

      {disabled && (
        <p className="empty__warning">
          API key belum dikonfigurasi. Salin <code>.env.example</code> menjadi <code>.env</code>,
          isi <code>{expectedKey}</code> (atau <code>AI_API_KEY</code>), lalu restart server.
        </p>
      )}
    </div>
  );
}
