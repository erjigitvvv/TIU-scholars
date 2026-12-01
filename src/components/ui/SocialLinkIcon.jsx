'use client';

import { Mail, Globe, Send } from 'lucide-react';

export function detectSocialPlatform(rawValue = '') {
  const str = String(rawValue || '').trim();
  const lower = str.toLowerCase();

  if (!str) return { id: 'website', label: 'Veb-sayt', href: '#' };

  if (lower.startsWith('mailto:') || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str))) {
    const email = str.replace(/^mailto:/i, '');
    return { id: 'email', label: 'Email', href: `mailto:${email}` };
  }

  const normalizedHref = /^https?:\/\//i.test(str) ? str : `https://${str}`;

  if (lower.includes('linkedin.com')) {
    return { id: 'linkedin', label: 'LinkedIn', href: normalizedHref };
  }
  if (lower.includes('github.com')) {
    return { id: 'github', label: 'GitHub', href: normalizedHref };
  }
  if (lower.includes('facebook.com') || lower.includes('fb.com')) {
    return { id: 'facebook', label: 'Facebook', href: normalizedHref };
  }
  if (lower.includes('instagram.com')) {
    return { id: 'instagram', label: 'Instagram', href: normalizedHref };
  }
  if (lower.includes('t.me/') || lower.includes('telegram.me') || lower.startsWith('@')) {
    const handle = str.startsWith('@') ? `https://t.me/${str.slice(1)}` : normalizedHref;
    return { id: 'telegram', label: 'Telegram', href: handle };
  }
  if (lower.includes('x.com/') || lower.includes('twitter.com')) {
    return { id: 'twitter', label: 'X (Twitter)', href: normalizedHref };
  }
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return { id: 'youtube', label: 'YouTube', href: normalizedHref };
  }

  return { id: 'website', label: 'Veb-sayt', href: normalizedHref };
}

export default function SocialLinkIcon({ url, className = 'w-4 h-4' }) {
  const { id } = detectSocialPlatform(url);

  switch (id) {
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#0A66C2]`}>
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-slate-900 dark:text-white`}>
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#1877F2]`}>
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#E4405F]`}>
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      );
    case 'telegram':
      return <Send className={`${className} text-[#229ED9]`} />;
    case 'email':
      return <Mail className={`${className} text-slate-700 dark:text-slate-200`} />;
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-slate-900 dark:text-white`}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#FF0000]`}>
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      );
    default:
      return <Globe className={`${className} text-blue-600 dark:text-sky-400`} />;
  }
}
