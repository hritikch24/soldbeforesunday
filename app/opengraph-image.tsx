import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Sold Before Sunday — Five demo directions. One custom page.';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: '#f5f5f2',
          color: '#27262c',
        }}
      >
        <div style={{ fontSize: 34, color: '#8774b5', letterSpacing: 6, textTransform: 'uppercase' }}>Sold Before Sunday</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>Your business idea.</div>
        <div style={{ fontSize: 84, fontWeight: 700, color: '#8774b5', lineHeight: 1.05 }}>Beautifully online.</div>
        <div style={{ fontSize: 30, marginTop: 36, color: '#64636b' }}>Custom homepages & landing pages · Five live demos</div>
      </div>
    ),
    size
  );
}
