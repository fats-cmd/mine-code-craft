import type { ReactNode } from "react"

/** Hands a puzzle's answer to the server. */
export type Check = (answer: unknown) => void

export function CheckButton({ onClick, disabled, children = "Check" }: { onClick: () => void; disabled: boolean; children?: ReactNode }) {
    return (
        <button onClick={onClick} disabled={disabled} className="rounded-md bg-teal-400 px-5 py-2 font-bold text-slate-950 hover:bg-teal-300 disabled:opacity-40">
            {children}
        </button>
    )
}

export function SmallButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
    return (
        <button onClick={onClick} disabled={disabled} className="rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20 disabled:opacity-40">
            {children}
        </button>
    )
}
