import type { ReactNode } from "react";

export const K = ({ children }: { children: ReactNode }) => <span className="tk-key">{children}</span>;
export const T = ({ children }: { children: ReactNode }) => <span className="tk-type">{children}</span>;
export const S = ({ children }: { children: ReactNode }) => <span className="tk-str">{children}</span>;
export const N = ({ children }: { children: ReactNode }) => <span className="tk-num">{children}</span>;
export const F = ({ children }: { children: ReactNode }) => <span className="tk-fn">{children}</span>;
export const C = ({ children }: { children: ReactNode }) => <span className="tk-comment">{children}</span>;

export const Dollar = () => <span className="tk-dollar">$</span>;
export const Jabu = () => <span className="tk-jabu">jabu</span>;
export const Ok = ({ children }: { children: ReactNode }) => <span className="tk-ok">{children}</span>;
export const Err = ({ children }: { children: ReactNode }) => <span className="tk-err">{children}</span>;

export function Window({ title, icon, children, className }: { title: string; icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={`window ${className ?? ""}`}>
      <figcaption className="window-bar">
        <span className="window-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="window-title">{icon}{title}</span>
      </figcaption>
      <pre>{children}</pre>
    </figure>
  );
}
