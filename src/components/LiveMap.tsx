import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useHeading } from '../hooks/useHeading';
import { isStale, type LatLng } from '../lib/geo';
import { t } from '../i18n';
import { useTheme } from '../state/SettingsContext';
import { colors, themed, type ColorScheme } from '../theme';
import type { Member, Place } from '../types/Group';
import { Icon } from './primitives/Icon';
import { Spinner } from './primitives/Spinner';

export interface LiveMapProps {
  me: LatLng & { accuracy: number | null };
  members: Member[];
  places: Place[];
  onSelectMember: (member: Member) => void;
}

const EXTERNAL_LINK = /^https?:\/\/((www\.)?openstreetmap\.org|leafletjs\.com)/;

function openOutsideMap({ url }: { url: string }): boolean {
  if (!EXTERNAL_LINK.test(url)) return true;
  Linking.openURL(url).catch(() => {});
  return false;
}

function MapHeading({ webView, ready }: { webView: RefObject<WebView<object> | null>; ready: boolean }) {
  const heading = useHeading();
  const rounded = heading === null ? null : (Math.round(heading / 3) * 3) % 360;

  useEffect(() => {
    if (ready && rounded !== null) webView.current?.injectJavaScript(`window.wbjHeading(${rounded});true;`);
  }, [webView, ready, rounded]);

  return null;
}

export function LiveMap({ me, members, places, onSelectMember }: LiveMapProps) {
  const webView = useRef<WebView<object>>(null);
  const [ready, setReady] = useState(false);
  const { scheme } = useTheme();
  const html = useMemo(() => mapHtml(scheme), [scheme]);

  const payload = JSON.stringify({
    me,
    places: places.map((p) => ({ lat: p.lat, lng: p.lng, name: p.name })),
    members: members
      .filter((m) => m.location !== null)
      .map((m) => ({
        id: m.id,
        name: m.name,
        color: m.color,
        lat: m.location!.lat,
        lng: m.location!.lng,
        accuracy: m.location!.accuracy,
        stale: isStale(m.location!.updatedAt),
      })),
  });

  useEffect(() => {
    if (ready) webView.current?.injectJavaScript(`window.wbjUpdate(${payload});true;`);
  }, [ready, payload]);

  const onMessage = (event: WebViewMessageEvent) => {
    const message = JSON.parse(event.nativeEvent.data) as { type: string; id?: string };
    if (message.type === 'ready') setReady(true);
    if (message.type === 'select') {
      const member = members.find((m) => m.id === message.id);
      if (member !== undefined) onSelectMember(member);
    }
  };

  return (
    <View style={styles.wrap}>
      <WebView<object>
        key={scheme}
        ref={webView}
        source={{ html, baseUrl: 'https://friend-finder-app-53z9.vercel.app' }}
        originWhitelist={['*']}
        onMessage={onMessage}
        onShouldStartLoadWithRequest={openOutsideMap}
        onLoadStart={() => setReady(false)}
        onLoadEnd={() => setReady(true)}
        style={styles.map}
        containerStyle={styles.map}
        accessibilityLabel={t('mapA11y')}
        setSupportMultipleWindows={false}
        testID="live-map"
      />
      <MapHeading webView={webView} ready={ready} />
      {!ready && (
        <View style={styles.loading} pointerEvents="none">
          <Spinner size="large" />
        </View>
      )}
      <Pressable
        onPress={() => webView.current?.injectJavaScript('window.wbjFit();true;')}
        accessibilityRole="button"
        accessibilityLabel={t('fitAll')}
        style={({ pressed }) => [styles.fit, pressed && { backgroundColor: colors.surfaceRaised }]}
        testID="fit-map"
      >
        <Icon name="scan-outline" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}

const mapHtml = (scheme: ColorScheme) => `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
.leaflet-container { background: ${colors.background}; font-family: Inter, system-ui, sans-serif; }
${scheme === 'dark' ? '.leaflet-tile-pane { filter: invert(1) hue-rotate(180deg) brightness(0.85) contrast(0.9) saturate(0.6); }' : ''}
.wbj-marker { background: none; border: none; }
.wbj-pin { width: 38px; height: 38px; margin: 0 auto; border-radius: 50%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font: 700 13px system-ui, sans-serif; }
.wbj-name { margin: 4px auto 0; width: max-content; max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 2px 8px; border-radius: 999px; background: ${colors.background}; color: ${colors.text}; font: 600 12px system-ui, sans-serif; }
.wbj-me { width: 22px; height: 22px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 5px solid ${colors.accentText}; box-shadow: 0 0 0 10px ${colors.meHalo}; }
.wbj-arrow { position: absolute; left: 50%; top: 50%; width: 0; height: 0; display: none; }
.wbj-arrow::before { content: ''; position: absolute; left: -10px; top: -34px; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 18px solid ${colors.accentText}; }
.wbj-place { background: transparent; border: none; box-shadow: none; color: ${colors.placeholder}; font: 600 11px system-ui, sans-serif; letter-spacing: .04em; }
.wbj-place::before { display: none; }
.leaflet-control-attribution { background: ${colors.surface} !important; color: ${colors.textMuted}; font-size: 10px; }
.leaflet-control-attribution a { color: ${colors.textMuted}; }
.leaflet-bar a { background: ${colors.surface}; color: ${colors.text}; border-color: ${colors.border}; }
</style>
</head>
<body>
<div id="map"></div>
<script>
var C = ${JSON.stringify({ background: colors.background, onAccent: colors.onAccent, borderStrong: colors.borderStrong, surfaceRaised: colors.surfaceRaised, accentText: colors.accentText })};
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var send = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
var map = L.map('map', { zoomControl: false, attributionControl: true }).setView([50.85, 4.35], 15);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
L.control.zoom({ position: 'bottomright' }).addTo(map);
var layer = L.layerGroup().addTo(map);
var last = null;
var fitted = false;
var heading = null;
window.wbjHeading = function (degrees) {
  heading = degrees;
  var arrow = document.querySelector('.wbj-arrow');
  if (arrow === null || heading === null) return;
  arrow.style.display = 'block';
  arrow.style.transform = 'rotate(' + heading + 'deg)';
};
window.wbjFit = function () {
  if (last === null) return;
  var points = [[last.me.lat, last.me.lng]].concat(last.members.map(function (m) { return [m.lat, m.lng]; }));
  if (points.length === 1) map.setView(points[0], 17);
  else map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 18 });
};
window.wbjUpdate = function (data) {
  var key = JSON.stringify(data);
  if (last !== null && JSON.stringify(last) === key) return;
  last = data;
  layer.clearLayers();
  data.places.forEach(function (p) {
    L.circle([p.lat, p.lng], { radius: 10, color: C.borderStrong, weight: 1, fillColor: C.surfaceRaised, fillOpacity: 0.8 })
      .bindTooltip(esc(p.name.toUpperCase()), { permanent: true, direction: 'top', className: 'wbj-place', offset: [0, -8] })
      .addTo(layer);
  });
  data.members.forEach(function (m) {
    if (!m.stale && m.accuracy !== null) {
      L.circle([m.lat, m.lng], { radius: m.accuracy, color: m.color, weight: 1, opacity: 0.5, fillOpacity: 0.12 }).addTo(layer);
    }
    var style = m.stale
      ? 'border:3px dashed ' + m.color + ';color:' + m.color + ';background:' + C.background + ';opacity:.6'
      : 'border:3px solid ' + C.background + ';color:' + C.onAccent + ';background:' + m.color;
    var icon = L.divIcon({
      className: 'wbj-marker',
      html: '<div class="wbj-pin" style="' + style + '">' + esc(m.name.slice(0, 2).toUpperCase()) + '</div><div class="wbj-name">' + esc(m.name) + '</div>',
      iconSize: [100, 60],
      iconAnchor: [50, 19]
    });
    L.marker([m.lat, m.lng], { icon: icon }).on('click', function () { send({ type: 'select', id: m.id }); }).addTo(layer);
  });
  if (data.me.accuracy !== null) {
    L.circle([data.me.lat, data.me.lng], { radius: data.me.accuracy, color: C.accentText, weight: 1, opacity: 0.5, fillOpacity: 0.1 }).addTo(layer);
  }
  L.marker([data.me.lat, data.me.lng], {
    icon: L.divIcon({ className: 'wbj-marker', html: '<div class="wbj-arrow"></div><div class="wbj-me"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }),
    interactive: false,
    zIndexOffset: 1000
  }).addTo(layer);
  window.wbjHeading(heading);
  if (!fitted) { fitted = true; window.wbjFit(); }
};
send({ type: 'ready' });
</script>
</body>
</html>`;

const styles = themed(() => StyleSheet.create({
  wrap: { flex: 1, alignSelf: 'stretch', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  map: { flex: 1, backgroundColor: colors.background },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  fit: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1000,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
