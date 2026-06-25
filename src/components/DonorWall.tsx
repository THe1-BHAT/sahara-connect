import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { Donation } from '../types';

interface DonorWallProps {
  donations: Donation[];
}

// Soft, deterministic gradient per donor so the same person always gets
// the same avatar color across renders (helps the wall feel personal).
const gradientForName = (name: string) => {
  const palettes = [
    'from-emerald-400 to-teal-500',
    'from-rose-400 to-pink-500',
    'from-amber-400 to-orange-500',
    'from-sky-400 to-indigo-500',
    'from-violet-400 to-fuchsia-500',
    'from-lime-400 to-emerald-500',
    'from-cyan-400 to-blue-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return palettes[Math.abs(hash) % palettes.length];
};

const formatRelativeTime = (iso: string): string => {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  const diffWk = Math.floor(diffDay / 7);
  if (diffWk < 5) return `${diffWk} week${diffWk > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString();
};

export default function DonorWall({ donations }: DonorWallProps) {
  const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);
  const donorCount = donations.length;

  return (
    <section className="py-16 bg-gradient-to-b from-white via-emerald-50/30 to-white" id="donor-wall">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center space-x-1.5 bg-rose-50 border border-rose-100 px-3 py-1 rounded-full">
            <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider">
              Wall of Kindness
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Thanks for the kindness, donors
          </h2>
          <p className="text-gray-500 text-sm sm:text-base">
            Every contribution — big or small — is changing a life today. Meet the people
            who chose to step up.
          </p>
          {donorCount > 0 && (
            <p className="text-xs font-mono text-emerald-700 font-semibold pt-1">
              {donorCount} {donorCount === 1 ? 'donor' : 'donors'} · ₹{totalAmount.toLocaleString('en-IN')} raised together
            </p>
          )}
        </div>

        {/* Empty state */}
        {donations.length === 0 && (
          <div className="max-w-md mx-auto text-center py-12 px-6 rounded-3xl border-2 border-dashed border-gray-200 bg-gray-50/50">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-700">No donations yet</p>
            <p className="text-xs text-gray-500 mt-1">
              Be the first to support a patient campaign — your name will appear here.
            </p>
          </div>
        )}

        {/* Donor grid */}
        {donations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {donations.map((d, i) => {
              const initial = d.donorName.trim().charAt(0).toUpperCase() || '?';
              return (
                <motion.article
                  key={d.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.04 }}
                  className="group relative bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all"
                  id={`donor-card-${d.id}`}
                >
                  {/* Subtle gradient accent on hover */}
                  <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="flex items-start space-x-3">
                    {/* Avatar */}
                    <div
                      className={`w-11 h-11 shrink-0 rounded-full bg-gradient-to-br ${gradientForName(
                        d.donorName
                      )} flex items-center justify-center text-white font-extrabold text-base shadow-sm`}
                      aria-hidden="true"
                    >
                      {initial}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {d.donorName}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Thanks for donating{' '}
                        <span className="font-extrabold text-emerald-700">
                          ₹{d.amount.toLocaleString('en-IN')}
                        </span>{' '}
                        <span aria-hidden="true">🙏</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                    <span className="truncate">
                      toward <span className="font-semibold text-gray-700">{d.patientName}</span>
                    </span>
                    <span className="font-mono text-gray-400 shrink-0 ml-2">
                      {formatRelativeTime(d.createdAt)}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
