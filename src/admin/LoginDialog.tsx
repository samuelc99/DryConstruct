import { useState, type FormEvent } from 'react';
import { LoaderCircle, Lock } from 'lucide-react';
import { buttonClasses } from '../components/Button/buttonStyles';
import { login, type Session } from './api';
import { Modal } from './Modal';

const inputCls =
  'h-12 w-full rounded-md border border-borda bg-gesso/50 px-4 text-base text-tinta outline-none transition-colors focus:border-verde-500 focus:bg-white focus:ring-3 focus:ring-verde-500/25';

interface LoginDialogProps {
  onSuccess: (session: Session) => void;
  onClose: () => void;
}

export function LoginDialog({ onSuccess, onClose }: LoginDialogProps) {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user.trim() || !password) {
      setError('Informe o usuário e a senha.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onSuccess(await login(user, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
      setBusy(false);
    }
  }

  return (
    <Modal title="Área do administrador" onClose={onClose} locked={busy}>
      <p className="flex items-start gap-2 text-sm text-tinta-suave">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Acesso restrito à equipe Dry Construct, para adicionar ou remover fotos.
      </p>
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="painel-usuario" className="mb-1.5 block text-sm font-semibold text-marinho-900">
            Usuário
          </label>
          <input
            id="painel-usuario"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className={inputCls}
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="painel-senha" className="mb-1.5 block text-sm font-semibold text-marinho-900">
            Senha
          </label>
          <input
            id="painel-senha"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
          />
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={buttonClasses('secondary', 'w-full disabled:opacity-70')}>
          {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </Modal>
  );
}
