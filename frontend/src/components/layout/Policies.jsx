import { Shield, CheckCircle2, FileText } from 'lucide-react'
export default function Policies({ activeModal }) {
  return (
    <>
      {activeModal === 'privacy' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3.5 mb-2 border-b border-[#C5A880]/20 pb-4">
            <div className="p-2.5 bg-[#F5EFEB] rounded-xl border border-[#C5A880]/40 text-[#8C6D3B]">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-light text-[#1C1917]">
                Telemetry & Data Governance
              </h2>
              <p className="text-[10px] text-[#8C6D3B] font-roman uppercase tracking-[0.2em] mt-0.5 font-semibold">
                Sovereign Climate Analytics Protocols
              </p>
            </div>
          </div>

          <p className="text-sm text-[#2A2421] leading-relaxed font-sans">
            AtmosIQ enforces uncompromising security standards. We operate with strict query isolation
            and cryptographically verified telemetry transmission to maintain total confidentiality
            across your geographical queries and atmospheric consultations.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-5 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/25 shadow-sm">
              <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] flex items-center gap-2 mb-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#657953]" />
                End-to-End Encryption
              </h4>
              <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                All telemetry transactions, device state configurations, and live meteorological feeds
                are authenticated via TLS 1.3 and encrypted at rest with AES-256 standards.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/25 shadow-sm">
              <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] flex items-center gap-2 mb-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#657953]" />
                Zero Persistent Tracking
              </h4>
              <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                Coordinate lookups are evaluated strictly in-memory to synthesize microclimate readings.
                AtmosIQ does not maintain persistent location surveillance or profile archives.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/25 shadow-sm">
              <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] flex items-center gap-2 mb-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#657953]" />
                Anonymized Intelligence Core
              </h4>
              <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                Consultations processed through our multi-tier AI inference cascade are stripped of
                client signatures, executing with ephemeral privacy guarantees.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/25 shadow-sm">
              <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] flex items-center gap-2 mb-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#657953]" />
                Shielded API Gateways
              </h4>
              <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                All atmospheric and radar satellite feeds are brokered through dedicated proxies,
                ensuring your origin IP is never exposed to upstream meteorological registries.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#C5A880]/30 text-xs text-[#8C6D3B] leading-relaxed font-sans flex gap-3 mt-4 shadow-sm">
            <Shield className="w-5 h-5 text-[#8C6D3B] shrink-0 mt-0.5" />
            <span>
              <strong>Compliance Standards:</strong> AtmosIQ adheres to strict GDPR and CCPA privacy
              frameworks. We operate with an uncompromising zero-ad-tracker mandate.
            </span>
          </div>
        </div>
      )}

      {/* ⚖️ TERMS MODAL CONTENT */}
      {activeModal === 'terms' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3.5 mb-2 border-b border-[#C5A880]/20 pb-4">
            <div className="p-2.5 bg-[#F5EFEB] rounded-xl border border-[#C5A880]/40 text-[#8C6D3B]">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-light text-[#1C1917]">
                Terms of Operation
              </h2>
              <p className="text-[10px] text-[#8C6D3B] font-roman uppercase tracking-[0.2em] mt-0.5 font-semibold">
                Atmospheric Intelligence Charter
              </p>
            </div>
          </div>

          <p className="text-sm text-[#2A2421] leading-relaxed font-sans">
            By initializing or consulting AtmosIQ Climate Intelligence systems, you explicitly
            acknowledge the operational standards and advisory parameters outlined below.
          </p>

          <div className="space-y-4 mt-6">
            <div className="flex gap-4 p-4 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/20">
              <div className="w-7 h-7 rounded-xl bg-[#FAF8F5] border border-[#C5A880]/40 flex items-center justify-center shrink-0 font-roman font-semibold text-xs text-[#8C6D3B]">
                I
              </div>
              <div>
                <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] mb-1 font-semibold">
                  Autonomous Climate Intelligence Advisory
                </h4>
                <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                  Atmospheric assessments and conversational advisories formulated by the multi-tier AI
                  inference cascade are intended for precision intelligence and tactical planning. They
                  must not supersede official civil defense alerts or meteorological emergency orders.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/20">
              <div className="w-7 h-7 rounded-xl bg-[#FAF8F5] border border-[#C5A880]/40 flex items-center justify-center shrink-0 font-roman font-semibold text-xs text-[#8C6D3B]">
                II
              </div>
              <div>
                <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] mb-1 font-semibold">
                  Sensor Resolution & Microclimatic Variance
                </h4>
                <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                  Atmospheric data points, particulate readings, and solar radiation indices are
                  synthesized from sovereign radar constellations. Localized topographical anomalies and
                  microclimates may induce minor deviations from calibrated models.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/20">
              <div className="w-7 h-7 rounded-xl bg-[#FAF8F5] border border-[#C5A880]/40 flex items-center justify-center shrink-0 font-roman font-semibold text-xs text-[#8C6D3B]">
                III
              </div>
              <div>
                <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] mb-1 font-semibold">
                  Cartography & 3D Spatial Rendering
                </h4>
                <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                  Interactive 3D celestial globes, horological compass complications, and route
                  visualizers are computed in real-time via hardware-accelerated WebGL environments.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-2xl bg-[#F5EFEB]/70 border border-[#C5A880]/20">
              <div className="w-7 h-7 rounded-xl bg-[#FAF8F5] border border-[#C5A880]/40 flex items-center justify-center shrink-0 font-roman font-semibold text-xs text-[#8C6D3B]">
                IV
              </div>
              <div>
                <h4 className="text-xs font-roman uppercase tracking-wider text-[#1C1917] mb-1 font-semibold">
                  Tiered Request Governance
                </h4>
                <p className="text-xs text-[#786C62] leading-relaxed font-sans">
                  Public access is allocated at 100 authenticated queries per hour. Automated scraping or
                  malicious traffic patterns are neutralized at the reverse proxy boundary.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 📊 SYSTEM STATUS MODAL CONTENT */}
    </>
  )
}
