// src/components/ui/ContactTab.tsx
import { useEffect, useState, type FormEvent } from 'react';
import {
  Bug,
  CheckCircle2,
  Clock,
  Coffee,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { APP_VERSION } from '../../data/changelog';
import { FEATURE_FLAGS } from '../../lib/featureFlags';
import { useSolarStore } from '../../store/solarStore';

type ContactTopic = 'feedback' | 'bug' | 'feature' | 'other';

const COOLDOWN_STORAGE_KEY = 'solar_system_3d_contact_cooldown_until';
const COOLDOWN_DURATION_MS = 60_000;
const MIN_HUMAN_SUBMIT_MS = 3_500;
const GITHUB_ISSUES_URL = 'https://github.com/knowarkh/solar-system-3d/issues/new/choose';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPIC_OPTIONS: { value: ContactTopic; label: string }[] = [
  { value: 'feedback', label: 'Retour général / Avis' },
  { value: 'bug', label: 'Signaler un bug' },
  { value: 'feature', label: 'Suggérer une fonctionnalité' },
  { value: 'other', label: 'Autre question' },
];

function readRemainingCooldownSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const until = parseInt(raw, 10);
    if (Number.isNaN(until)) return 0;
    const remaining = Math.ceil((until - Date.now()) / 1000);
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}

/**
 * Onglet Contact & Support (calqué sur le standard StageCleared) :
 * - Canal public : GitHub Issues
 * - Canal privé sans serveur : Web3Forms avec protection anti-spam triple niveau
 *   (honeypot + time-trap 3,5 s + rate-limit sessionStorage 60 s).
 */
export function ContactTab() {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const web3FormsKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '').trim();
  const isRelayConfigured = web3FormsKey.length > 0;

  const [mountedAt] = useState<number>(() => Date.now());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('feedback');
  const [message, setMessage] = useState('');
  // Champ Honeypot (piège à robots) : doit rester vide pour tout utilisateur humain
  const [honeypot, setHoneypot] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(readRemainingCooldownSeconds);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const activateCooldown = () => {
    const until = Date.now() + COOLDOWN_DURATION_MS;
    try {
      window.sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(until));
    } catch {
      // Ignore si sessionStorage indisponible
    }
    setCooldownSeconds(Math.ceil(COOLDOWN_DURATION_MS / 1000));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSentSuccess(false);

    // 1. Honeypot : interruption silencieuse avant tout appel réseau
    if (honeypot.trim().length > 0) {
      setSentSuccess(true);
      setMessage('');
      return;
    }

    // 2. Time-trap (anti-soumission instantanée par bot)
    if (Date.now() - mountedAt < MIN_HUMAN_SUBMIT_MS) {
      setErrorMessage('Merci de patienter quelques secondes avant d’envoyer votre message.');
      return;
    }

    // 3. Double vérification du cooldown
    const remaining = readRemainingCooldownSeconds();
    if (remaining > 0) {
      setCooldownSeconds(remaining);
      setErrorMessage(`Veuillez patienter ${remaining} s avant un nouvel envoi.`);
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedEmail.length > 0 && !EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Veuillez saisir une adresse e-mail valide (ou laisser le champ vide).');
      return;
    }

    if (trimmedMessage.length < 10) {
      setErrorMessage('Votre message doit contenir au moins 10 caractères.');
      return;
    }

    if (!isRelayConfigured) {
      setErrorMessage(
        'Le formulaire privé n’est pas encore configuré sur cet environnement. Utilisez GitHub Issues ci-dessous.'
      );
      return;
    }

    setIsSending(true);
    try {
      const topicLabel = TOPIC_OPTIONS.find((opt) => opt.value === topic)?.label ?? topic;
      const viewport =
        typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : 'inconnu';
      const isPwa =
        typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;

      const payload = {
        access_key: web3FormsKey,
        subject: `[Système Solaire 3D v${APP_VERSION}] ${topicLabel}`,
        from_name: name.trim() || 'Explorateur anonyme',
        email: trimmedEmail || 'no-reply@solar-system-3d.app',
        message: `${trimmedMessage}\n\n---\nContexte technique automatique :\n• Version : v${APP_VERSION}\n• Échelle : ${scaleMode}\n• Viewport : ${viewport} (${isPwa ? 'PWA' : 'Navigateur'})`,
      };

      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Erreur lors de l’envoi du message.');
      }

      setSentSuccess(true);
      setMessage('');
      activateCooldown();
    } catch {
      setErrorMessage(
        'Impossible d’envoyer le message pour le moment. Vérifiez votre connexion ou passez par GitHub Issues.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Canal 1 : Formulaire privé Web3Forms */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-950/55 border border-slate-800/90 rounded-xl p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Mail size={13} className="text-sky-400" />
            Message privé
          </span>
          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
            <ShieldCheck size={11} className="text-emerald-400" />
            Anti-spam sans captcha
          </span>
        </div>

        {/* Honeypot caché (invisible aux humains) */}
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Votre nom (optionnel)"
            maxLength={80}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 focus:border-sky-500/60 focus:outline-none text-xs text-white placeholder:text-slate-500 select-text"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail pour réponse (optionnel)"
            maxLength={120}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 focus:border-sky-500/60 focus:outline-none text-xs text-white placeholder:text-slate-500 select-text"
          />
        </div>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value as ContactTopic)}
          aria-label="Sujet du message"
          className="w-full px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 focus:border-sky-500/60 focus:outline-none text-xs text-slate-200 cursor-pointer"
        >
          {TOPIC_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre retour, bug constaté ou suggestion (min. 10 caractères)..."
          rows={3}
          maxLength={1500}
          required
          className="w-full px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 focus:border-sky-500/60 focus:outline-none text-xs text-white placeholder:text-slate-500 resize-none select-text"
        />

        {errorMessage && (
          <p className="text-[11px] text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
            {errorMessage}
          </p>
        )}

        {sentSuccess && (
          <p className="text-[11px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
            <CheckCircle2 size={13} className="shrink-0" />
            <span>Merci ! Votre message a bien été transmis.</span>
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[10px] font-mono text-slate-500">
            Contexte v{APP_VERSION} joint auto.
          </span>

          <button
            type="submit"
            disabled={isSending || cooldownSeconds > 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/25 hover:bg-sky-500/35 disabled:opacity-50 text-sky-200 border border-sky-400/50 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            {isSending ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Envoi…</span>
              </>
            ) : cooldownSeconds > 0 ? (
              <>
                <Clock size={13} />
                <span>{cooldownSeconds} s</span>
              </>
            ) : (
              <>
                <Send size={13} />
                <span>Envoyer</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Canal 2 : GitHub Issues (piloté par FEATURE_FLAGS.publicRepoLinks) */}
      {FEATURE_FLAGS.publicRepoLinks && (
        <a
          href={GITHUB_ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/40 transition-all group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
              <Bug size={15} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white block">
                Signaler un bug ou proposer une idée
              </span>
              <span className="text-[11px] text-slate-400 block truncate">
                Suivi public sur GitHub Issues (knowarkh/solar-system-3d)
              </span>
            </div>
          </div>
          <ExternalLink
            size={14}
            className="text-slate-500 group-hover:text-sky-300 shrink-0 transition-colors"
          />
        </a>
      )}

      {/* Soutien Ko-fi (masqué par défaut via FEATURE_FLAGS.kofiEnabled) */}
      {FEATURE_FLAGS.kofiEnabled && FEATURE_FLAGS.kofiUrl.length > 0 && (
        <a
          href={FEATURE_FLAGS.kofiUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-rose-400/40 transition-all group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 shrink-0">
              <Coffee size={15} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white block">
                Soutenir le projet sur Ko-fi
              </span>
              <span className="text-[11px] text-slate-400 block truncate">
                100 % gratuit et sans pub — un café aide à faire tourner les projets ArkhWorks
              </span>
            </div>
          </div>
          <ExternalLink
            size={14}
            className="text-slate-500 group-hover:text-rose-300 shrink-0 transition-colors"
          />
        </a>
      )}
    </div>
  );
}
