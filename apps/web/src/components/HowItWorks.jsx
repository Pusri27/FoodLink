import React from 'react';

export default function HowItWorks() {
  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
      <style>{`
        @keyframes pulse-upload {
          0% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
            transform: scale(1);
            border-color: rgba(16, 185, 129, 0.8);
          }
          10% {
            box-shadow: 0 0 30px 15px rgba(16, 185, 129, 0.5);
            transform: scale(1.06);
            border-color: rgba(16, 185, 129, 1);
          }
          20% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
            transform: scale(1);
            border-color: rgba(16, 185, 129, 0.2);
          }
          100% {
            box-shadow: none;
            transform: scale(1);
          }
        }
        @keyframes pulse-match {
          0%, 40% {
            box-shadow: none;
            transform: scale(1);
          }
          40.01% {
            box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.7);
            transform: scale(1);
            border-color: rgba(249, 115, 22, 0.8);
          }
          50% {
            box-shadow: 0 0 30px 15px rgba(249, 115, 22, 0.5);
            transform: scale(1.06);
            border-color: rgba(249, 115, 22, 1);
          }
          60% {
            box-shadow: 0 0 0 0 rgba(249, 115, 22, 0);
            transform: scale(1);
            border-color: rgba(249, 115, 22, 0.2);
          }
          100% {
            box-shadow: none;
            transform: scale(1);
          }
        }
        @keyframes pulse-receive {
          0%, 80% {
            box-shadow: none;
            transform: scale(1);
          }
          80.01% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
            transform: scale(1);
            border-color: rgba(16, 185, 129, 0.8);
          }
          90% {
            box-shadow: 0 0 30px 15px rgba(16, 185, 129, 0.5);
            transform: scale(1.06);
            border-color: rgba(16, 185, 129, 1);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
            transform: scale(1);
            border-color: rgba(16, 185, 129, 0.2);
          }
        }
        @keyframes line-1-travel {
          0%, 20% {
            transform: translateX(-100%);
          }
          40% {
            transform: translateX(100%);
          }
          40.01%, 100% {
            transform: translateX(-100%);
          }
        }
        @keyframes line-2-travel {
          0%, 60% {
            transform: translateX(-100%);
          }
          80% {
            transform: translateX(100%);
          }
          80.01%, 100% {
            transform: translateX(-100%);
          }
        }
        .animate-upload-circle {
          animation: pulse-upload 6s infinite ease-in-out;
        }
        .animate-match-circle {
          animation: pulse-match 6s infinite ease-in-out;
        }
        .animate-receive-circle {
          animation: pulse-receive 6s infinite ease-in-out;
        }
        .animate-line-1 {
          animation: line-1-travel 6s infinite linear;
        }
        .animate-line-2 {
          animation: line-2-travel 6s infinite linear;
        }
      `}</style>

      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Streamlined Logistics Lifecycle</h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Our intelligent platform manages the entire lifecycle of surplus food distribution with clinical precision and complete transparency.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative max-w-4xl mx-auto">
        {/* Connecting Line 1 (Desktop: Upload -> Match) */}
        <div className="hidden md:block absolute top-[48px] left-[16.66%] w-[33.33%] h-1 bg-outline-variant/30 z-0 overflow-hidden rounded-full">
          <div className="h-full w-full bg-gradient-to-r from-transparent via-primary to-transparent animate-line-1" />
        </div>

        {/* Connecting Line 2 (Desktop: Match -> Receive) */}
        <div className="hidden md:block absolute top-[48px] left-[50%] w-[33.33%] h-1 bg-outline-variant/30 z-0 overflow-hidden rounded-full">
          <div className="h-full w-full bg-gradient-to-r from-transparent via-secondary to-transparent animate-line-2" />
        </div>

        {/* Step 1 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card transition-all duration-500 animate-upload-circle">
            <span className="material-symbols-outlined text-[40px] text-primary">inventory_2</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Upload</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Enterprises log surplus inventory into our secure manifest system.</p>
        </div>
        {/* Step 2 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card transition-all duration-500 animate-match-circle">
            <span className="material-symbols-outlined text-[40px] text-secondary">model_training</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Match</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Algorithms instantly pair resources with localized community needs.</p>
        </div>
        {/* Step 3 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card transition-all duration-500 animate-receive-circle">
            <span className="material-symbols-outlined text-[40px] text-secondary">celebration</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Receive</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Verified delivery confirms resources reach designated recipients.</p>
        </div>
      </div>
    </section>
  );
}
