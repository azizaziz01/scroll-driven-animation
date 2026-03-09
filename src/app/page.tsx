'use client';

import dynamic from 'next/dynamic';
import styles from './page.module.css';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollToPlugin);
}

const destinations = [
  { id: 'entrance', title: 'The Entrance', description: 'Step into a world where digital boundaries vanish.' },
  { id: 'hallway', title: 'The Corridor', description: 'Moving through the architectural veins of the house.' },
  { id: 'gallery', title: 'Gallery View', description: 'A moment of stillness amidst the structure.' },
  { id: 'living', title: 'Living Space', description: 'Where geometry meets comfort and light.' },
  { id: 'study', title: 'The Study', description: 'Focused perspectives on modern living.' },
  { id: 'exit', title: 'The Outlook', description: 'A final look at the harmony of space.' },
];

export default function Home() {
  const scrollTo = (index: number) => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const targetScroll = (index / (destinations.length - 1)) * totalHeight;
    gsap.to(window, { scrollTo: targetScroll, duration: 2, ease: 'power2.inOut' });
  };

  return (
    <main className={styles.main}>
      <Scene />
      
      {/* Navigation Menu */}
      <nav className={styles.nav}>
        {destinations.map((dest, i) => (
          <button key={dest.id} onClick={() => scrollTo(i)} className={styles.navButton}>
            <span className={styles.navDot}></span>
            <span className={styles.navLabel}>{dest.title}</span>
          </button>
        ))}
      </nav>

      {/* Scroll sections */}
      <div id="scroll-container" className={styles.scrollContainer}>
        {destinations.map((dest, i) => (
          <section key={dest.id} className={styles.section}>
            <div className={styles.card} style={{ 
              marginLeft: i % 2 === 0 ? '0' : 'auto',
              marginRight: i % 2 === 0 ? 'auto' : '0'
            }}>
              <h1>{dest.title}</h1>
              <p>{dest.description}</p>
              {i < destinations.length - 1 && (
                <div className={styles.exploreBtn} onClick={() => scrollTo(i + 1)}>
                  Explore Next →
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
