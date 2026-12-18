
'use client';

import Image from 'next/image';
import Instagram from '@/components/ui/InstagramIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import { SITE } from '@/lib/config';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function InstagramGallery() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchInstagramPosts() {
      try {
        const response = await fetch(`${API_URL}/api/instagram/feed`);

        if (!response.ok) {
          throw new Error('Instagram feed request failed');
        }

        const data = await response.json();

        if (isMounted && data.success) {
          setPosts(data.posts || []);
        }
      } catch (error) {
        console.error('Instagram feed error:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchInstagramPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="section-y overflow-hidden bg-cream-50">
      <div className="container-x">

        {/* Section heading */}
        <div className="mb-9 text-center sm:mb-12">
          <SectionHeading
            eyebrow="FOLLOW OUR JOURNEY"
            title="A Little Love From Our Community"
            text="Little surprises, thoughtful gifts and happy moments. Follow along with us on Instagram."
          />
        </div>

        {/* Instagram gallery */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse rounded-2xl bg-cream-200"
              />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {posts.slice(0, 6).map((post) => {
              const mediaUrl = post.mediaUrl || post.thumbnailUrl;

              return (
                <a
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View Instagram post"
                  className="group relative block aspect-square overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Video */}
                  {post.mediaType === 'VIDEO' && mediaUrl ? (
                    <video
                      src={post.mediaUrl}
                      poster={post.thumbnailUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      controls={false}
                      className="absolute inset-0 h-full w-full object-contain"
                      onCanPlay={(e) => {
                        const video = e.currentTarget;
                        video.muted = true;

                        video.play().catch((error) => {
                          console.log('Autoplay prevented:', error);
                        });
                      }}
                    />
                  ) : (
                    /* Image */
                    mediaUrl && (
                      <Image
                        src={mediaUrl}
                        alt={
                          post.caption ||
                          'The Friends Store Instagram post'
                        }
                        fill
                        unoptimized
                        sizes="(min-width:1024px) 16vw, (min-width:640px) 33vw, 50vw"
                        className="object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                      />
                    )
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-all duration-300 group-hover:bg-ink/35">
                    <div className="flex h-11 w-11 scale-75 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-lg transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                      <Instagram className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Video indicator */}
                  {post.mediaType === 'VIDEO' && (
                    <div className="absolute right-2 top-2 rounded-full bg-black/45 p-1.5 text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-ink/10 bg-white px-5 py-12 text-center">
            <Instagram className="mx-auto mb-3 h-8 w-8 text-ink/60" />
            <p className="text-sm text-ink/60">
              Follow us on Instagram for our latest gifting inspiration.
            </p>
          </div>
        )}

        {/* Follow button */}
        <div className="mt-10 text-center sm:mt-12">
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline inline-flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Instagram className="h-4 w-4" />
            Follow us on Instagram
          </a>

          <p className="mt-3 text-xs tracking-wide text-ink/50">
            @the_friends.storee
          </p>
        </div>

      </div>
    </section>
  );
}
