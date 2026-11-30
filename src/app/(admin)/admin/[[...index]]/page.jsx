'use client';
import { NextStudio } from 'next-sanity/studio';
import config from '../../../../../sanity.config';

export default function AdminPage() {
  return (
    <div style={{ height: '100vh', width: '100%' }}>
      <NextStudio config={config} />
    </div>
  );
}
