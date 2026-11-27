import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Store, UserRound } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { LoginResponse } from '../types';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { getApiErrorMessage } from '../utils/api-error';

interface LocationState {
    from?: { pathname: string };
    message?: string;
}

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { token, currentUser, login } = useAuth();
    const state = location.state as LocationState | null;
    const from = state?.from?.pathname ?? '/';

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [setupRequired, setSetupRequired] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.get<{ setupRequired: boolean }>('/auth/setup-status')
            .then(({ data }) => setSetupRequired(data.setupRequired))
            .catch(() => setSetupRequired(false));
    }, []);

    if (token && currentUser) return <Navigate to={from} replace />;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSubmitting) return;

        if (!username.trim() || !password) {
            setError('Enter your username and password.');
            return;
        }

        setError(null);
        setIsSubmitting(true);

        try {
            const { data } = await api.post<LoginResponse>('/auth/login', {
                username: username.trim(),
                password,
            });
            login(data.token, data.user);
            navigate(from, { replace: true });
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, 'Incorrect username or password.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="grid min-h-screen grid-rows-[auto_1fr] bg-canvas lg:grid-cols-[minmax(24rem,0.8fr)_minmax(30rem,1fr)] lg:grid-rows-1">
            <section className="flex min-h-44 flex-col justify-between border-r border-brand-800 bg-brand-700 px-5 py-6 text-white lg:px-12 lg:py-10">
                <div className="flex items-center gap-3 text-lg font-semibold">
                    <span className="grid h-11 w-11 place-items-center rounded-lg bg-white text-brand-700">
                        <Store aria-hidden="true" className="h-6 w-6" />
                    </span>
                    e-SpazaSethu
                </div>
                <p className="mt-5 max-w-xs text-xl font-medium leading-snug lg:hidden">Scan. Sell. Keep stock in step.</p>
                <div className="hidden max-w-xl lg:block">
                    <p className="mb-4 text-sm font-medium text-brand-100">Made for the shop counter</p>
                    <h1 className="text-5xl font-medium leading-[1.08] tracking-tight">Scan. Sell. Keep stock in step.</h1>
                    <p className="mt-6 max-w-lg text-lg leading-8 text-brand-50">A straightforward workspace for the pace of a neighbourhood spaza shop.</p>
                    <ol className="mt-12 max-w-sm border-b border-white/30 text-sm">
                        <li className="flex gap-6 border-t border-white/30 py-3"><span className="text-brand-100">01</span> Scan a product</li>
                        <li className="flex gap-6 border-t border-white/30 py-3"><span className="text-brand-100">02</span> Complete the sale</li>
                        <li className="flex gap-6 border-t border-white/30 py-3"><span className="text-brand-100">03</span> Keep stock up to date</li>
                    </ol>
                </div>
                <p className="hidden text-sm text-brand-100 lg:block">Secure access for owners and cashiers</p>
            </section>

            <section className="flex items-center justify-center bg-white px-5 py-10 sm:px-10">
                <div className="w-full max-w-md">
                    <div className="mb-8">
                        <p className="text-sm font-medium text-brand-700">Store access</p>
                        <h2 className="mt-2 text-3xl font-medium tracking-tight text-ink">Sign in to your store</h2>
                        <p className="mt-2 text-base text-muted">Use the account provided by your store administrator.</p>
                    </div>

                    {state?.message && (
                        <div role="status" className="mb-5 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
                            {state.message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                        <TextField
                            id="username"
                            label="Username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            disabled={isSubmitting}
                            leadingIcon={<UserRound aria-hidden="true" className="h-5 w-5" />}
                        />
                        <TextField
                            id="password"
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            disabled={isSubmitting}
                            leadingIcon={<LockKeyhole aria-hidden="true" className="h-5 w-5" />}
                            trailingAction={(
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="grid h-11 w-11 place-items-center rounded-lg text-muted hover:text-ink"
                                >
                                    {showPassword ? <EyeOff aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
                                </button>
                            )}
                        />

                        {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

                        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
                            {isSubmitting ? 'Signing in' : 'Sign in'}
                        </Button>
                    </form>

                    {setupRequired && (
                        <p className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">
                            Setting up a new store?{' '}
                            <Link to="/setup-owner" className="font-semibold text-brand-700 hover:text-brand-800">Create the owner account</Link>
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
