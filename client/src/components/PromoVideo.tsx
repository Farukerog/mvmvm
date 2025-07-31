export default function PromoVideo() {
  return (
    <section className="py-16 bg-black">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            MVM Gayrimenkul Tanıtım Videosu
          </h2>
          <p className="text-gray-300 text-lg">
            Konya'nın öncü emlak firması ile tanışın
          </p>
        </div>
        
        <div className="flex justify-center">
          <div className="relative w-80 h-96 md:w-96 md:h-[520px] bg-gray-900 rounded-lg overflow-hidden shadow-2xl">
            {/* Video placeholder - replace with actual video */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-mvm-yellow to-yellow-600">
              <div className="text-center text-black">
                <div className="w-16 h-16 mx-auto mb-4 bg-black bg-opacity-20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="font-semibold text-lg">Tanıtım Videosu</p>
                <p className="text-sm opacity-80">Dikey Format</p>
              </div>
            </div>
            
            {/* Video element - uncomment and add video source when ready */}
            {/*
            <video 
              className="w-full h-full object-cover"
              controls
              poster="/path-to-video-poster.jpg"
            >
              <source src="/path-to-video.mp4" type="video/mp4" />
              Tarayıcınız video öğesini desteklemiyor.
            </video>
            */}
          </div>
        </div>
        
        <div className="text-center mt-8">
          <p className="text-gray-400 text-sm">
            * Video şu anda hazırlanmaktadır
          </p>
        </div>
      </div>
    </section>
  );
}