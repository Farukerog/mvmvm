export default function PromoVideo() {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Tanıtım Videomuz
          </h2>
          <p className="text-gray-300 text-lg">
            MVM Gayrimenkul'u tanıyın
          </p>
        </div>
        
        <div className="flex justify-center">
          <div className="relative w-80 h-96 md:w-96 md:h-[520px] bg-gray-900 rounded-lg overflow-hidden shadow-2xl">
            <video 
              className="w-full h-full object-cover"
              controls
              poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjUyMCIgdmlld0JveD0iMCAwIDQwMCA1MjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNTIwIiBmaWxsPSIjMTExMTExIi8+CjxjaXJjbGUgY3g9IjIwMCIgY3k9IjI2MCIgcj0iNDAiIGZpbGw9IiNlYWQ4MjUiLz4KPHN2ZyB4PSIxODAiIHk9IjI0MCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiPgo8cGF0aCBkPSJNOCAxMkwxNiA4VjE2TDggMTJaIiBmaWxsPSIjMDAwIi8+Cjwvc3ZnPgo8dGV4dCB4PSIyMDAiIHk9IjMzMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2VhZDgyNSIgZm9udC1zaXplPSIxOCIgZm9udC1mYW1pbHk9IkFyaWFsIj5UYW7EsXTEsW0gVmlkZW9zdTwvdGV4dD4KPHR5ZXh0IHg9IjIwMCIgeT0iMzUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iQXJpYWwiPkRpa2V5IEZvcm1hdDwvdGV4dD4KPC9zdmc+"
              onError={(e) => {
                // Video yüklenemezse placeholder göster
                const target = e.target as HTMLVideoElement;
                target.style.display = 'none';
                const placeholder = target.nextElementSibling as HTMLElement;
                if (placeholder) placeholder.style.display = 'flex';
              }}
            >
              <source src="/uploads/mvm-tanitim-video.mp4" type="video/mp4" />
              <source src="/uploads/mvm-tanitim-video.webm" type="video/webm" />
              Tarayıcınız video öğesini desteklemiyor.
            </video>
            
            {/* Fallback placeholder if video doesn't load */}
            <div className="absolute inset-0 flex-col items-center justify-center bg-gradient-to-br from-mvm-yellow to-yellow-600 text-black" style={{display: 'none'}}>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-black bg-opacity-20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="font-semibold text-lg">Tanıtım Videosu</p>
                <p className="text-sm opacity-80">Video yükleniyor...</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-8">
          <p className="text-gray-400 text-sm">
            Videoyu tam ekran izlemek için kontrolleri kullanabilirsiniz
          </p>
        </div>
      </div>
    </section>
  );
}