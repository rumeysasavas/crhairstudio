'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Scissors, Sparkles, Eye, CheckCircle2 } from 'lucide-react';

export default function GalleryDetail() {
  const params = useParams();
  const router = useRouter();
  const category = params.category; // 'hair' | 'nail' | 'makeup'

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryDetails = {
    hair: {
      title: 'Saç Bakım & Renklendirme Stüdyosu',
      subtitle: 'Renk katalogları, profesyonel boya hazırlığı, ombre ve lüks kesim uygulamalarımız.',
      icon: Scissors
    },
    nail: {
      title: 'Protez Tırnak & Nail Art Koleksiyonu',
      subtitle: 'Ombre French, Mermer Desen, Leopar Art, Manikür ve Spa Pedikür uygulamalarımız.',
      icon: Sparkles
    },
    makeup: {
      title: 'Profesyonel Makyaj Stüdyosu',
      subtitle: 'Kusursuz ten makyajı, göz tasarımı paletleri ve lüks gelin makyajı uygulamaları.',
      icon: Eye
    }
  };

  const currentInfo = categoryDetails[category] || {
    title: 'Stüdyo Koleksiyonu',
    subtitle: 'Özel çalışmalarımız.',
    icon: Scissors
  };

  const IconComponent = currentInfo.icon;

  function getDefaultItems(type) {
    const img = (folder, file) => encodeURI(`/services/${folder}/${file}`);

    if (type === 'hair') {
      const files = [
        'WhatsApp Image 2026-11-11 at 13.04.38.jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.39.jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.39 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.39 (2).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.39 (3).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.39 (4).jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.08.jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.08 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.09.jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.09 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.09 (2).jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.09 (3).jpeg',
        'WhatsApp Image 2026-11-11 at 13.12.09 (4).jpeg',
      ];
      return files.map((file, index) => ({
        id: index + 1,
        title: `Saç Tasarım & Uygulama ${index + 1}`,
        subtitle: 'C & R Studio saç bakım, renklendirme ve kesim çalışması.',
        image: img('sac.jpg', file),
        badge: 'Saç Stüdyosu',
      }));
    } else if (type === 'nail') {
      const files = [
        'WhatsApp Image 2026-11-11 at 13.04.38 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.38 (3).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.38 (4).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.38 (5).jpeg',
        'WhatsApp Image 2026-11-11 at 13.04.38 (6).jpeg',
        'WhatsApp Image 2026-11-11 at 13.06.27.jpeg',
        'WhatsApp Image 2026-11-11 at 13.06.28.jpeg',
        'WhatsApp Image 2026-11-11 at 13.06.28 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.06.28 (2).jpeg',
        'WhatsApp Image 2026-12-15 at 12.31.57.jpeg',
        'WhatsApp Image 2026-12-15 at 12.31.57 (1).jpeg',
      ];
      return files.map((file, index) => ({
        id: index + 1,
        title: `Protez Tırnak & Nail Art ${index + 1}`,
        subtitle: 'C & R Studio protez tırnak, kalıcı oje ve nail art çalışması.',
        image: img('tirnak.jpg', file),
        badge: 'Nail Art',
      }));
    } else {
      const files = [
        'WhatsApp Image 2026-11-11 at 13.08.51.jpeg',
        'WhatsApp Image 2026-11-11 at 13.08.51 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.08.51 (2).jpeg',
        'WhatsApp Image 2026-11-11 at 13.08.52.jpeg',
        'WhatsApp Image 2026-11-11 at 13.08.52 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.20.58.jpeg',
        'WhatsApp Image 2026-11-11 at 13.31.41.jpeg',
        'WhatsApp Image 2026-11-11 at 13.31.42.jpeg',
        'WhatsApp Image 2026-11-11 at 13.31.42 (1).jpeg',
        'WhatsApp Image 2026-11-11 at 13.31.42 (4).jpeg',
      ];
      return files.map((file, index) => ({
        id: index + 1,
        title: `Profesyonel Makyaj ${index + 1}`,
        subtitle: 'C & R Studio gelin, davet ve profesyonel makyaj çalışması.',
        image: img('makyaj.jpg', file),
        badge: 'Makyaj Stüdyosu',
      }));
    }
  }

  useEffect(() => {
    async function fetchGalleryData() {
      try {
        const { data, error } = await supabase
          .from('gallery_items')
          .select('*')
          .eq('category', category);

        if (error || !data || data.length === 0) {
          setItems(getDefaultItems(category));
        } else {
          setItems(data);
        }
      } catch {
        setItems(getDefaultItems(category));
      } finally {
        setLoading(false);
      }
    }

    fetchGalleryData();
  }, [category]);

  return (
    <main className="bg-black min-h-screen text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        <button
          type="button"
          onClick={() => router.push('/#dukkanimiz')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-amber-400 hover:border-amber-500/50 transition-all cursor-pointer mb-8 text-xs font-semibold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Dükkanımıza Geri Dön
        </button>

        <div className="border-b border-neutral-800 pb-8 mb-12 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500">
            <IconComponent className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">{currentInfo.title}</h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1">{currentInfo.subtitle}</p>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-neutral-500 py-12 text-xs">Yükleniyor...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <div 
                key={item.id}
                className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-xl space-y-4 pb-6"
              >
                <div className="relative h-80 overflow-hidden">
                  <img 
                    src={item.image_url || item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md border border-neutral-700 px-3 py-1 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                    {item.badge}
                  </div>
                </div>

                <div className="px-6 space-y-2">
                  <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-500" /> {item.title}
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}