import React, { useCallback, useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId, ClubLocation } from '../data/clubData';

interface ResolvedPlace {
  id?: string;
  displayName?: string;
  formattedAddress?: string;
  location?: { lat: number; lng: number };
  googleMapsUri?: string;
  directionsUri?: string;
}

interface MapsConfigState {
  loaded: boolean;
  apiKey: string;
}

let cachedConfig: MapsConfigState | null = null;
let configPromise: Promise<MapsConfigState> | null = null;
const placeResultCache: Record<string, ResolvedPlace | null> = {};

async function loadMapsConfig(): Promise<MapsConfigState> {
  if (cachedConfig) return cachedConfig;
  if (configPromise) return configPromise;

  const envKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  if (envKey && envKey !== 'MY_GOOGLE_MAPS_API_KEY') {
    cachedConfig = { loaded: true, apiKey: envKey };
    return cachedConfig;
  }

  configPromise = fetch('/api/maps/config')
    .then(async (res) => {
      if (!res.ok) return { loaded: true, apiKey: '' };
      const data = (await res.json()) as { apiKey?: string };
      return { loaded: true, apiKey: (data.apiKey || '').trim() };
    })
    .catch(() => ({ loaded: true, apiKey: '' }))
    .then((state) => {
      cachedConfig = state;
      return state;
    });

  return configPromise;
}

interface ClubMarkerProps {
  club: ClubLocation;
  isSelected: boolean;
  position: { lat: number; lng: number };
  mapsUri: string;
  formattedAddress: string;
  onSelect: (id: ClubId) => void;
}

const ClubMarker: React.FC<ClubMarkerProps> = ({
  club,
  isSelected,
  position,
  mapsUri,
  formattedAddress,
  onSelect,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(isSelected);

  useEffect(() => {
    setInfoOpen(isSelected);
  }, [isSelected]);

  const handleMarkerClick = useCallback(() => {
    onSelect(club.id);
    setInfoOpen(true);
  }, [club.id, onSelect]);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={handleMarkerClick}
        title={`${club.name} — Tap to view or open in Google Maps`}
      >
        <Pin
          background={isSelected ? '#14291E' : '#FAF8F4'}
          borderColor="#14291E"
          glyphColor={isSelected ? '#F4EFE6' : '#14291E'}
          scale={isSelected ? 1.2 : 1}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={250}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#1A1D19] space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-[#6A655C] font-semibold">
              Aura Athletics · Delhi
            </p>
            <p className="font-serif text-base font-semibold text-[#14291E] leading-tight">
              {club.name}
            </p>
            <p className="text-[11px] text-[#5C584F] leading-snug">{formattedAddress}</p>
            <a
              href={mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-1.5 rounded-md bg-[#14291E] text-[#F4EFE6] text-[11px] font-medium hover:bg-[#1E3B2C]"
            >
              <Navigation className="w-3 h-3" />
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface ClubGoogleMapProps {
  selectedClubId: ClubId;
  onSelectClub: (id: ClubId) => void;
  heightClassName?: string;
  compact?: boolean;
  onFooterNavigateLocations?: () => void;
}

export const ClubGoogleMap: React.FC<ClubGoogleMapProps> = ({
  selectedClubId,
  onSelectClub,
  heightClassName = 'h-64 sm:h-72',
  compact = false,
  onFooterNavigateLocations,
}) => {
  const [config, setConfig] = useState<MapsConfigState>(() =>
    cachedConfig || { loaded: false, apiKey: '' }
  );
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [resolvedPlaces, setResolvedPlaces] = useState<Record<string, ResolvedPlace>>({});

  const activeClub =
    CLUB_LOCATIONS.find((c) => c.id === selectedClubId) || CLUB_LOCATIONS[0];

  useEffect(() => {
    let mounted = true;
    void loadMapsConfig().then((cfg) => {
      if (mounted) setConfig(cfg);
    });
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => {
      mounted = false;
      window.removeEventListener('gmp-quota-exceeded', onQuota);
    };
  }, []);

  // Fetch real place coordinates + verified Google Maps URL via server Places API (New) proxy
  useEffect(() => {
    let cancelled = false;
    const queryKey = activeClub.mapsQuery;

    if (queryKey in placeResultCache) {
      const cached = placeResultCache[queryKey];
      if (cached) {
        setResolvedPlaces((prev) => ({ ...prev, [activeClub.id]: cached }));
      }
      return;
    }

    fetch(`/api/maps/place?q=${encodeURIComponent(queryKey)}`)
      .then(async (res) => {
        if (res.status === 429) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          return null;
        }
        if (!res.ok) return null;
        const data = (await res.json()) as {
          quotaExceeded?: boolean;
          place?: ResolvedPlace | null;
        };
        if (data.quotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          return null;
        }
        return data.place || null;
      })
      .then((place) => {
        if (cancelled) return;
        placeResultCache[queryKey] = place;
        if (place) {
          setResolvedPlaces((prev) => ({ ...prev, [activeClub.id]: place }));
        }
      })
      .catch(() => {
        // Keep static verified Sarojini Nagar Market fallback URL & coordinates
      });

    return () => {
      cancelled = true;
    };
  }, [activeClub.id, activeClub.mapsQuery]);

  const activeResolved = resolvedPlaces[activeClub.id];
  const activeCenter = activeResolved?.location || activeClub.latLng;
  const activeAddress = activeResolved?.formattedAddress || `${activeClub.address} ${activeClub.postcode}`;
  const activeMapsUri = activeResolved?.googleMapsUri || activeClub.googleMapsUri;

  const canRenderInteractiveMap = config.loaded && Boolean(config.apiKey) && !quotaExceeded;

  return (
    <div
      className={`relative ${heightClassName} w-full rounded-xl overflow-hidden border border-[#D8D0C0] bg-[#E5DEC9]`}
    >
      {canRenderInteractiveMap ? (
        <APIProvider
          apiKey={config.apiKey}
          language="en"
          region="IN"
          libraries={['marker']}
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            center={activeCenter}
            defaultZoom={15}
            zoom={15}
            gestureHandling="greedy"
            disableDefaultUI={compact}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            {CLUB_LOCATIONS.map((club) => {
              const place = resolvedPlaces[club.id];
              return (
                <ClubMarker
                  key={club.id}
                  club={club}
                  isSelected={club.id === activeClub.id}
                  position={place?.location || club.latLng}
                  mapsUri={place?.googleMapsUri || club.googleMapsUri}
                  formattedAddress={
                    place?.formattedAddress || `${club.address} ${club.postcode}`
                  }
                  onSelect={onSelectClub}
                />
              );
            })}
          </GoogleMap>
        </APIProvider>
      ) : (
        /* Graceful Interactive Delhi Location Fallback that always opens real Google Maps on tap */
        <a
          href={activeMapsUri}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${activeClub.name} in Google Maps`}
          className="block w-full h-full relative group cursor-pointer"
        >
          <svg
            viewBox="0 0 480 280"
            className="w-full h-full object-cover"
            aria-hidden="true"
          >
            <rect width="480" height="280" fill="#EAE4D5" />
            <path d="M40,40 Q120,20 165,65 L145,120 Q70,125 40,90 Z" fill="#D5DEC8" />
            <path d="M295,150 Q370,135 425,180 L405,245 Q310,255 290,205 Z" fill="#D5DEC8" />
            <g stroke="#F7F3EA" strokeWidth="4" fill="none">
              <path d="M15,145 L465,122" />
              <path d="M40,210 L450,175" />
              <path d="M175,10 L215,270" />
              <path d="M285,15 L265,265" />
              <path d="M95,25 L130,260" />
            </g>
            <g stroke="#DFD8C8" strokeWidth="1.5" fill="none">
              <path d="M150,75 L355,62" />
              <path d="M160,160 L345,148" />
            </g>
            <text x="165" y="106" fill="#6A655C" fontSize="10" fontFamily="Plus Jakarta Sans" fontWeight="600" letterSpacing="1.6">
              SAROJINI NAGAR MARKET
            </text>
            <text x="305" y="92" fill="#8C867A" fontSize="9" fontFamily="Plus Jakarta Sans" letterSpacing="1.4">
              KHAN MARKET
            </text>
            <text x="275" y="54" fill="#8C867A" fontSize="9" fontFamily="Plus Jakarta Sans" letterSpacing="1.4">
              CONNAUGHT PLACE
            </text>
            <text x="328" y="218" fill="#6A655C" fontSize="20" fontFamily="Cormorant Garamond" fontWeight="500">
              New Delhi
            </text>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14291E] text-[#F4EFE6] text-xs font-medium shadow-lg group-hover:scale-105 transition-transform">
              <MapPin className="w-3.5 h-3.5" />
              <span>{activeClub.shortName} · Open Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </a>
      )}

      {/* Top-Right Direct Google Maps Launch Action */}
      <a
        href={activeMapsUri}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14291E] text-[#F4EFE6] text-[11px] font-medium shadow-md hover:bg-[#1E3B2C] transition-colors"
      >
        <Navigation className="w-3 h-3 shrink-0" />
        <span>Open in Google Maps</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>

      {/* Bottom-Left Clickable Location Card */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-[270px] z-20 bg-[#FAF8F4]/95 backdrop-blur-sm border border-[#DDD5C5] rounded-lg px-3.5 py-2.5 shadow-sm">
        <a
          href={activeMapsUri}
          target="_blank"
          rel="noopener noreferrer"
          className="block group"
          title="Tap to open real location in Google Maps"
        >
          <p className="text-xs font-semibold text-[#14291E] flex items-center justify-between gap-2 group-hover:underline">
            <span>Aura · {activeClub.shortName}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </p>
          <p className="text-[11px] text-[#5C584F] leading-snug mt-0.5">
            {activeAddress}
          </p>
        </a>
        {onFooterNavigateLocations && (
          <button
            type="button"
            onClick={onFooterNavigateLocations}
            className="mt-1 text-[11px] font-medium text-[#14291E] underline underline-offset-2 cursor-pointer"
          >
            View all 3 New Delhi sanctuaries
          </button>
        )}
      </div>
    </div>
  );
};
