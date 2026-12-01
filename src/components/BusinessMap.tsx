import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { Business } from '../types/portal';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

function BusinessMarkerWithInfo({ business }: { business: Business }) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  if (typeof business.lat !== 'number' || typeof business.lng !== 'number') {
    return null;
  }

  const pos = { lat: business.lat, lng: business.lng };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={pos}
        title={business.name}
        onClick={() => setInfoOpen((v) => !v)}
      >
        <Pin background="#2563EB" borderColor="#14213D" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={240}>
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm">{business.name}</p>
            <p className="text-xs text-slate-600 mt-0.5">{business.address}</p>
            <p className="text-xs text-slate-500 mt-1">{business.city}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function BusinessLocationMap({
  business,
  quotaExceeded,
}: {
  business: Business;
  quotaExceeded: boolean;
}) {
  const hasCoords = typeof business.lat === 'number' && typeof business.lng === 'number';
  const center = hasCoords
    ? { lat: business.lat as number, lng: business.lng as number }
    : { lat: 12.9716, lng: 77.5946 };

  if (!MAPS_API_KEY || quotaExceeded) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between min-h-[240px]">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#14213D] mb-2">
            <MapPin className="w-4 h-4 text-[#2563EB]" />
            <span>Storefront Coordinates</span>
          </div>
          <p className="text-sm font-medium text-[#1E293B]">{business.address}</p>
          <p className="text-xs text-slate-500 mt-1">
            {business.locality ? `${business.locality}, ` : ''}
            {business.city}
          </p>
          {hasCoords && (
            <p className="font-mono text-xs text-slate-500 mt-3 tabular-nums">
              {business.lat?.toFixed(4)}° N, {business.lng?.toFixed(4)}° E
            </p>
          )}
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${business.name}, ${business.address}, ${business.city}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-[280px] w-full">
      <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN" libraries={['marker']}>
        <GoogleMap
          defaultCenter={center}
          defaultZoom={15}
          mapId="DEMO_MAP_ID"
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <BusinessMarkerWithInfo business={business} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}

export function MultiBusinessMap({
  businesses,
  onSelectBusiness,
  quotaExceeded,
}: {
  businesses: Business[];
  onSelectBusiness: (id: string) => void;
  quotaExceeded: boolean;
}) {
  const mappable = businesses.filter(
    (b) => typeof b.lat === 'number' && typeof b.lng === 'number'
  );
  const [activeBizId, setActiveBizId] = useState<string | null>(null);

  if (!MAPS_API_KEY || quotaExceeded || mappable.length === 0) {
    return null;
  }

  const center = {
    lat: mappable[0].lat as number,
    lng: mappable[0].lng as number,
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white h-[360px] w-full mb-8">
      <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN" libraries={['marker']}>
        <GoogleMap
          defaultCenter={center}
          defaultZoom={5}
          mapId="DEMO_MAP_ID"
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {mappable.map((biz) => (
            <DirectoryMarker
              key={biz.id}
              business={biz}
              isOpen={activeBizId === biz.id}
              onToggle={() => setActiveBizId((cur) => (cur === biz.id ? null : biz.id))}
              onOpenDetails={() => onSelectBusiness(biz.id)}
            />
          ))}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}

function DirectoryMarker({
  business,
  isOpen,
  onToggle,
  onOpenDetails,
}: {
  business: Business;
  isOpen: boolean;
  onToggle: () => void;
  onOpenDetails: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  if (typeof business.lat !== 'number' || typeof business.lng !== 'number') return null;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: business.lat, lng: business.lng }}
        title={business.name}
        onClick={onToggle}
      >
        <Pin
          background={business.isFeatured ? '#FCA311' : '#2563EB'}
          borderColor="#14213D"
          glyphColor={business.isFeatured ? '#14213D' : '#FFFFFF'}
        />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onToggle} maxWidth={230}>
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm">{business.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {business.categoryName} · {business.city}
            </p>
            <button
              type="button"
              onClick={onOpenDetails}
              className="mt-2 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View Storefront →
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}
