import React from 'react';

interface AuthSplitLayoutProps {
  image: string;
  imageAlt: string;
  eyebrow: string;
  panelHeading: string;
  panelCopy: string;
  panelMeta: string;
  children: React.ReactNode;
}

export const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({
  image,
  imageAlt,
  eyebrow,
  panelHeading,
  panelCopy,
  panelMeta,
  children,
}) => {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1440px] px-6 py-10 lg:py-14">
        <div className="grid border border-neutral-200 lg:grid-cols-2 lg:min-h-[700px]">
          {/* Full-color editorial photograph */}
          <aside className="relative hidden overflow-hidden bg-neutral-100 lg:flex lg:flex-col lg:justify-between p-8">
            <img
              src={image}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="relative z-10 self-start bg-white/95 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-black">
              {eyebrow}
            </span>

            <div className="relative z-10 max-w-sm bg-white p-6">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
                Est. 2026 — Edition 01
              </span>
              <p className="mt-3 text-2xl font-black uppercase tracking-tight leading-[1.05] text-black">
                {panelHeading}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500">{panelCopy}</p>
              <div className="mt-5 border-t border-neutral-200 pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-400">
                {panelMeta}
              </div>
            </div>
          </aside>

          {/* Form panel */}
          <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
