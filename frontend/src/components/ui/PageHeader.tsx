import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
    title: string;
    description?: string;
    onBack?: () => void;
    action?: ReactNode;
}

export function PageHeader({ title, description, onBack, action }: PageHeaderProps) {
    return (
        <header className="mb-8 border-b border-line pb-5">
            <div className="flex min-h-11 flex-wrap items-center gap-3 sm:flex-nowrap">
                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label="Go back"
                        className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-gray-100"
                    >
                        <ArrowLeft aria-hidden="true" className="h-5 w-5" />
                    </button>
                )}
                <div className="min-w-0 flex-1 basis-48">
                    <h1 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">{title}</h1>
                    {description && <p className="mt-1 text-sm leading-6 text-muted">{description}</p>}
                </div>
                {action}
            </div>
        </header>
    );
}
