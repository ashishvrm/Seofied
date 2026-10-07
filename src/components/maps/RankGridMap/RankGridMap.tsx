'use client';

import 'leaflet/dist/leaflet.css';
import type { LayerGroup, LeafletMouseEvent, Map as LeafletMap } from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import type { Coordinate } from '@/domain/local/localGridTracking';
import type { RankGridPoint } from '@/domain/local/RankGrid';
import { clientLogger } from '@/lib/logging/ClientLogger';
import styles from './RankGridMap.module.scss';

type Leaflet = typeof import('leaflet');

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '© OpenStreetMap contributors';
const MAX_ZOOM = 18;

type RankGridMapProps = {
  points: readonly RankGridPoint[];
  center: Coordinate & { label: string };
  /** Number of points per side; larger grids get smaller pins. */
  gridSize: number;
  /** When set, clicking the map picks a new grid centre. */
  onPickCenter?: (coordinate: Coordinate) => void;
  label: string;
};

/** OpenStreetMap with one pin per grid point, coloured and numbered by the client's map rank there. */
export function RankGridMap({ points, center, gridSize, onPickCenter, label }: RankGridMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leaflet, setLeaflet] = useState<{ library: Leaflet; map: LeafletMap; pins: LayerGroup; centre: LayerGroup } | null>(null);
  const pickCenterRef = useRef(onPickCenter);

  useEffect(() => {
    pickCenterRef.current = onPickCenter;
  }, [onPickCenter]);

  useEffect(() => {
    let map: LeafletMap | null = null;
    let isCancelled = false;
    import('leaflet')
      .then((library) => {
        if (isCancelled || !containerRef.current) return;
        map = library.map(containerRef.current, { scrollWheelZoom: false });
        library.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map);
        map.on('click', (event: LeafletMouseEvent) => pickCenterRef.current?.({ latitude: event.latlng.lat, longitude: event.latlng.lng }));
        setLeaflet({ library, map, pins: library.layerGroup().addTo(map), centre: library.layerGroup().addTo(map) });
      })
      .catch((error: unknown) => clientLogger.error('The map could not load', error));
    return () => {
      isCancelled = true;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!leaflet || points.length === 0) return;
    const { library, map, pins } = leaflet;
    pins.clearLayers();
    const pinSize = gridSize >= 13 ? 22 : gridSize >= 9 ? 26 : 30;
    for (const point of points) {
      library
        .marker([point.latitude, point.longitude], {
          icon: library.divIcon({ className: '', html: pinElement(point, pinSize), iconSize: [pinSize, pinSize], iconAnchor: [pinSize / 2, pinSize / 2] }),
          keyboard: false,
        })
        .bindTooltip(textElement(`${point.rank === null ? 'Not in top 20' : `Rank #${point.rank}`} · ${point.offsetLabel}`), {
          direction: 'top',
          offset: [0, -pinSize / 2],
        })
        .addTo(pins);
    }
    map.fitBounds(library.latLngBounds(points.map((point) => [point.latitude, point.longitude])).pad(0.1));
  }, [leaflet, points, gridSize]);

  const { latitude, longitude, label: centreLabel } = center;
  useEffect(() => {
    if (!leaflet) return;
    leaflet.centre.clearLayers();
    leaflet.library
      .circleMarker([latitude, longitude], { radius: 7, weight: 3, className: styles.centre, fillOpacity: 1 })
      .bindTooltip(textElement(centreLabel))
      .addTo(leaflet.centre);
  }, [leaflet, latitude, longitude, centreLabel]);

  return <div ref={containerRef} className={onPickCenter ? `${styles.map} ${styles.picking}` : styles.map} role="region" aria-label={label} />;
}

function pinElement(point: RankGridPoint, size: number): HTMLElement {
  const pin = document.createElement('div');
  pin.className = `${styles.pin} ${styles[point.band]}`;
  pin.style.setProperty('--pin-size', `${size}px`);
  pin.textContent = point.rank === null ? '20+' : String(point.rank);
  return pin;
}

/** Tooltips get plain text nodes so data never becomes markup. */
function textElement(text: string): HTMLElement {
  const element = document.createElement('span');
  element.textContent = text;
  return element;
}
