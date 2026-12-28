import React, { useEffect, useState } from 'react';
import { X, Film, Star, Calendar, MapPin, Award, Clapperboard, User } from 'lucide-react';
import { PersonProfile } from '../types/movie';
import { fetchPersonProfile } from '../services/movieApi';

interface PersonProfileModalProps {
  personIdOrName: string | number | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectMovie: (movieId: string) => void;
}

export const PersonProfileModal: React.FC<PersonProfileModalProps> = ({
  personIdOrName,
  isOpen,
  onClose,
  onSelectMovie
}) => {
  const [profile, setProfile] = useState<PersonProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<'acting' | 'crew'>('acting');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !personIdOrName) return;
    let cancelled = false;
    setLoading(true);
    setImgError(false);

    fetchPersonProfile(personIdOrName).then((data) => {
      if (cancelled) return;
      setProfile(data);
      if (data) {
        if (data.crewCredits.length > 0 && data.castCredits.length === 0) {
          setActiveTab('crew');
        } else if (
          data.knownForDepartment?.toLowerCase().includes('direct') &&
          data.crewCredits.length > 0
        ) {
          setActiveTab('crew');
        } else {
          setActiveTab('acting');
        }
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, personIdOrName]);

  if (!isOpen || !personIdOrName) return null;

  const initials = (profile?.name || String(personIdOrName))
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  const creditsToDisplay =
    activeTab === 'acting' ? profile?.castCredits || [] : profile?.crewCredits || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filmmaker & Cast Profile"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#040208]/90 backdrop-blur-lg overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-gradient-to-b from-[#130924] via-[#0b0614] to-[#06040b] border border-purple-500/20 rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(136,19,55,0.28)] my-auto text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Ambient Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#881337] via-[#e11d48] to-purple-600" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 p-2.5 bg-black/60 hover:bg-[#881337]/80 text-white rounded-full border border-white/10 backdrop-blur-md transition-colors cursor-pointer"
          aria-label="Close person profile"
        >
          <X className="w-5 h-5" />
        </button>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="w-9 h-9 border-2 border-[#e11d48] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-mono text-purple-200/70">Loading artist filmography...</p>
          </div>
        ) : !profile ? (
          <div className="py-20 text-center text-sm text-zinc-400">
            Unable to load profile details at this moment.
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-8 max-h-[85vh] overflow-y-auto">
            {/* Profile Header */}
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {/* Portrait */}
              <div className="w-32 sm:w-40 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-[#271147] via-[#150826] to-[#3f0b1d] border border-purple-400/20 shadow-xl flex items-center justify-center relative">
                {profile.profileUrl && !imgError ? (
                  <img
                    src={profile.profileUrl}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 text-center p-4">
                    <div className="w-14 h-14 rounded-full bg-white/5 border border-purple-300/20 flex items-center justify-center font-cinematic font-bold text-xl text-rose-200">
                      {initials || <User className="w-6 h-6" />}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-purple-200/60">
                      {profile.knownForDepartment}
                    </span>
                  </div>
                )}
              </div>

              {/* Bio & Meta */}
              <div className="flex-1 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-300">
                  <Clapperboard className="w-3.5 h-3.5 text-[#e11d48]" />
                  <span>{profile.knownForDepartment}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black font-cinematic text-white tracking-tight">
                  {profile.name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-purple-200/75">
                  {profile.birthday && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-rose-400" />
                      Born {profile.birthday}
                    </span>
                  )}
                  {profile.placeOfBirth && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-purple-400" />
                      {profile.placeOfBirth}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-h-36 overflow-y-auto pr-1">
                  {profile.biography}
                </p>
              </div>
            </div>

            {/* Filmography Tabs */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#e11d48]" />
                  <h3 className="text-sm sm:text-base font-bold font-cinematic text-white tracking-wide">
                    Notable Filmography
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 p-1 bg-black/50 border border-white/10 rounded-xl">
                  <button
                    onClick={() => setActiveTab('acting')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'acting'
                        ? 'bg-[#881337] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Acting ({profile.castCredits.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('crew')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'crew'
                        ? 'bg-[#881337] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Directing & Crew ({profile.crewCredits.length})
                  </button>
                </div>
              </div>

              {creditsToDisplay.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  No credits listed under this category. Try switching tabs above.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {creditsToDisplay.map((credit, idx) => (
                    <button
                      key={`${credit.id}-${idx}`}
                      onClick={() => {
                        onClose();
                        onSelectMovie(credit.id);
                      }}
                      className="group text-left bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-rose-500/40 rounded-xl overflow-hidden transition-all duration-200 flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-[2/3] w-full bg-[#120822] overflow-hidden">
                        {credit.poster ? (
                          <img
                            src={credit.poster}
                            alt={credit.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-b from-[#1e0f38] to-[#08040f]">
                            <Film className="w-6 h-6 text-rose-400/70 mb-2" />
                            <span className="text-xs font-cinematic font-bold text-white line-clamp-2">
                              {credit.title}
                            </span>
                          </div>
                        )}
                        {credit.rating && credit.rating > 0 && (
                          <span className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-mono text-amber-300 tabular-nums">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            {credit.rating}
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 space-y-0.5">
                        <div className="text-xs font-bold text-white group-hover:text-rose-300 transition-colors line-clamp-1">
                          {credit.title}
                        </div>
                        <div className="text-[11px] text-purple-200/70 line-clamp-1">
                          {credit.role}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500">{credit.year}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
