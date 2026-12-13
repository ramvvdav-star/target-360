import { useState, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';

function CampusMarker({
  lat,
  lng,
  label,
  address,
}: {
  lat: number;
  lng: number;
  label: string;
  address: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(true);
  const status = useApiLoadingStatus();

  const handleClose = useCallback(() => setOpen(false), []);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return null;
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        title={label}
        onClick={() => setOpen(true)}
      >
        <Pin background="#1D4ED8" borderColor="#0B1528" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} onCloseClick={handleClose} maxWidth={260}>
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm">{label}</p>
            <p className="text-xs text-slate-600 mt-1">{address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function CampusMap({
  lat,
  lng,
  label,
  address,
}: {
  lat: number;
  lng: number;
  label: string;
  address: string;
}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const center = { lat: Number(lat) || 28.6139, lng: Number(lng) || 77.209 };

  if (!apiKey) {
    return (
      <div className="h-[360px] w-full rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-blue-700 mb-3" />
        <p className="font-display font-semibold text-slate-900">{label}</p>
        <p className="text-sm text-slate-600 mt-1 max-w-md">{address}</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${center.lat},${center.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
        >
          Open Coordinates in Google Maps <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="h-[360px] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="IN">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={center}
          defaultZoom={15}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '360px' }}
        >
          <CampusMarker lat={center.lat} lng={center.lng} label={label} address={address} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
