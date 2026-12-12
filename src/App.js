import React, { useState, useEffect, useRef, useCallback } from "react";
import { PROMOS } from "./promos";
import "./styles.css";

const WHATSAPP_NUMBER = "393276696739";

const buildWhatsAppUrl = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const imageContext = require.context(
  "./assets/images",
  false,
  /\.(png|jpe?g|webp)$/i
);

const GYM_GALLERY = imageContext
  .keys()
  .sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  )
  .map(imageContext);

const formatCountdown = (endDateString, nowMs) => {
  const diff = new Date(endDateString).getTime() - nowMs;
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
};

const isPromoActive = (promo, nowMs) => {
  const startMs = promo.startDate ? new Date(promo.startDate).getTime() : 0;
  const endMs = promo.endDate ? new Date(promo.endDate).getTime() : Infinity;
  return nowMs >= startMs && nowMs < endMs;
};

export default function GymLandingPage() {
  const benefits = [
    {
      title: "Forza reale",
      text: "Allenamenti pensati per migliorare potenza, resistenza e performance.",
    },
    {
      title: "Risultati prima di tutto",
      text: "Qui non si viene per passare il tempo: ogni dettaglio è orientato a forza, ipertrofia e miglioramento reale.",
    },
    {
      title: "Accesso H24 riservato",
      text: "Allenati con i tuoi tempi, senza vincoli e senza compromessi. Libertà totale, ogni giorno della settimana.",
    },
  ];

  const plans = [
    {
      name: "1 MESE",
      price: "€60",
      note: "/ mese",
      features: ["Accesso illimitato", "H24", "Disdetta libera"],
      featured: false,
      whatsappText:
        "Ciao, vorrei informazioni per attivare l'abbonamento 1 MESE (€60).",
    },
    {
      name: "2 MESI",
      price: "€115",
      note: "€57,50 / mese",
      features: ["Accesso illimitato", "H24"],
      featured: false,
      whatsappText:
        "Ciao, vorrei informazioni per attivare l'abbonamento 2 MESI (€115).",
    },
    {
      name: "3 MESI",
      price: "€160",
      note: "€53,33 / mese",
      saving: "Risparmi €20",
      features: ["Accesso illimitato", "H24"],
      featured: false,
      whatsappText:
        "Ciao, vorrei informazioni per attivare l'abbonamento 3 MESI (€160).",
    },
    {
      name: "6 MESI",
      price: "€270",
      note: "€45 / mese",
      saving: "Risparmi €90",
      features: ["Accesso illimitato", "H24"],
      featured: false,
      whatsappText:
        "Ciao, vorrei informazioni per attivare l'abbonamento 6 MESI (€270).",
    },
    {
      name: "12 MESI",
      price: "€500",
      note: "€41,67 / mese",
      saving: "Risparmi €220",
      features: ["Accesso illimitato", "H24"],
      featured: true,
      whatsappText:
        "Ciao, vorrei informazioni per attivare l'abbonamento 12 MESI (€500).",
    },
  ];

  const testimonials = [
    {
      name: "Vuoi risultati veri",
      text: "Niente perdite di tempo. Allenamento concreto, progressi visibili.",
    },
    {
      name: "Vuoi spingere al massimo",
      text: "Ambiente che ti motiva e ti porta oltre i tuoi limiti.",
    },
    {
      name: "Vuoi essere seguito",
      text: "Supporto reale, non sei lasciato da solo.",
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [cookieAccepted, setCookieAccepted] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("cookie_consent") === "true";
  });

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const autoplayRef = useRef(null);
  const fadeTimeoutRef = useRef(null);
  const audioRef = useRef(null);
  const heroVideoRef = useRef(null);
  const fadeIntervalRef = useRef(null);

  const TARGET_VOLUME = 0.35;
  const FADE_DURATION = 900;
  const FADE_STEP_MS = 60;

  // Garantisce autoplay affidabile del video drone anche su Safari/iOS
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsVideoPlaying(true))
        .catch(() => setIsVideoPlaying(false));
    }
  }, []);

  const toggleHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;

    if (video.paused) {
      video.muted = true;
      video
        .play()
        .then(() => setIsVideoPlaying(true))
        .catch(() => setIsVideoPlaying(false));
    } else {
      video.pause();
      setIsVideoPlaying(false);
    }
  };

  // Aggiorna ogni secondo per countdown live e sparizione automatica promo scadute
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activePromos = PROMOS.filter((promo) => isPromoActive(promo, nowMs));
  const hasActivePromos = activePromos.length > 0;

  const clearFadeInterval = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const fadeAudio = useCallback(
    (from, to, onComplete) => {
      const audio = audioRef.current;
      if (!audio) return;

      clearFadeInterval();

      const steps = Math.max(1, Math.floor(FADE_DURATION / FADE_STEP_MS));
      const delta = (to - from) / steps;
      let currentStep = 0;

      audio.volume = Math.max(0, Math.min(1, from));

      fadeIntervalRef.current = setInterval(() => {
        currentStep += 1;

        const nextVolume = currentStep >= steps ? to : audio.volume + delta;
        audio.volume = Math.max(0, Math.min(1, nextVolume));

        if (currentStep >= steps) {
          clearFadeInterval();
          if (onComplete) onComplete();
        }
      }, FADE_STEP_MS);
    },
    [clearFadeInterval]
  );

  const changeSlide = useCallback((getNextIndex) => {
    if (!GYM_GALLERY.length) return;

    setIsFading(true);
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
    }

    fadeTimeoutRef.current = setTimeout(() => {
      setCurrentSlide((prev) => {
        const next =
          typeof getNextIndex === "function" ? getNextIndex(prev) : getNextIndex;
        return (next + GYM_GALLERY.length) % GYM_GALLERY.length;
      });
      setIsFading(false);
    }, 280);
  }, []);

  const startAutoplay = useCallback(() => {
    if (!GYM_GALLERY.length) return;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
    }

    autoplayRef.current = setInterval(() => {
      changeSlide((prev) => (prev + 1) % GYM_GALLERY.length);
    }, 4500);
  }, [changeSlide]);

  const nextSlide = () => {
    changeSlide((prev) => (prev + 1) % GYM_GALLERY.length);
    startAutoplay();
  };

  const prevSlide = () => {
    changeSlide((prev) => (prev - 1 + GYM_GALLERY.length) % GYM_GALLERY.length);
    startAutoplay();
  };

  const goToSlide = (index) => {
    if (index === currentSlide) return;
    changeSlide(index);
    startAutoplay();
  };

  const acceptCookies = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cookie_consent", "true");
    }
    setCookieAccepted(true);
  };

  // Preload immagini galleria
  useEffect(() => {
    if (!GYM_GALLERY.length) return;
    GYM_GALLERY.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Autoplay galleria
  useEffect(() => {
    startAutoplay();
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
    };
  }, [startAutoplay]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].clientX;
    touchEndX.current = e.changedTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isMusicPlaying) {
        fadeAudio(audio.volume, 0, () => {
          audio.pause();
          audio.currentTime = 0;
          setIsMusicPlaying(false);
        });
      } else {
        clearFadeInterval();
        audio.volume = 0;
        await audio.play();
        setIsMusicPlaying(true);
        fadeAudio(0, TARGET_VOLUME);
      }
    } catch (error) {
      console.error("Errore riproduzione audio:", error);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => setIsMusicPlaying(false);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      clearFadeInterval();
    };
  }, [clearFadeInterval]);

  const storyHighlights = [
    ...(hasActivePromos
      ? [{ id: "promo", label: "PROMO", href: "#promo", accent: "red" }]
      : []),
    { id: "training", label: "TRAINING", href: "#galleria", accent: "green" },
    { id: "prezzi", label: "PREZZI", href: "#piani", accent: "green" },
    { id: "crew", label: "CREW", href: "#benefici", accent: "green" },
    { id: "mappa", label: "H24 & MAPPA", href: "#dove-siamo", accent: "green" },
  ];

  const renderStoryIcon = (id) => {
    switch (id) {
      case "promo":
        return (
          <svg viewBox="0 0 24 24" className="story-svg" aria-hidden="true">
            <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
          </svg>
        );
      case "training":
        return (
          <svg viewBox="0 0 24 24" className="story-svg" aria-hidden="true">
            <path d="M2 9h3v6H2V9zm17 0h3v6h-3V9zM6 7h2v10H6V7zm10 0h2v10h-2V7zM8 11h8v2H8v-2z" />
          </svg>
        );
      case "prezzi":
        return (
          <svg viewBox="0 0 24 24" className="story-svg" aria-hidden="true">
            <path d="M15.5 16.5c-1.1.8-2.3 1.2-3.7 1.2-2.6 0-4.7-1.6-5.3-4H4.5v-1.5h1.8c0-.2-.1-.5-.1-.7s0-.5.1-.7H4.5V9.3h2c.6-2.4 2.7-4 5.3-4 1.4 0 2.6.4 3.7 1.2l-1 1.6c-.8-.5-1.6-.8-2.6-.8-1.6 0-2.9.8-3.4 2h5.1v1.5H8.2c0 .2-.1.5-.1.7s0 .5.1.7h5.3v1.5H8.5c.5 1.2 1.8 2 3.4 2 1 0 1.9-.3 2.7-.8l.9 1.6z" />
          </svg>
        );
      case "crew":
        return (
          <svg viewBox="0 0 24 24" className="story-svg" aria-hidden="true">
            <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 8a7 7 0 0 1 14 0H5zm13.5-8.5a2.5 2.5 0 1 0-2.5-2.5 2.5 2.5 0 0 0 2.5 2.5zm3.5 6.5a5 5 0 0 0-3.5-4.7 8.4 8.4 0 0 1 1.7 4.7H22z" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 24 24" className="story-svg" aria-hidden="true">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z" />
          </svg>
        );
    }
  };

  return (
    <div className="page">
      {hasActivePromos && (
        <div className="promo-topbar">
          <div className="container promo-topbar-inner">
            <span className="promo-topbar-pill">PROMO LIVE</span>
            <span className="promo-topbar-text">
              {activePromos.length > 1
                ? "2 promozioni attive: 8 mesi a €299 (cambio palestra) e Annuale Fedeltà a €420"
                : `${activePromos[0].badge}: ${activePromos[0].title}`}
            </span>
            <a href="#promo" className="promo-topbar-cta">
              Scopri le offerte →
            </a>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand">
            <img
              src="/logo-singym_v3.png"
              alt="SIN GYM logo"
              className="logo"
            />
            <span className="brand-wordmark">
              <span className="brand-wordmark-sin">SIN</span>
              <span className="brand-wordmark-box">GYM</span>
            </span>
          </a>

          <nav className="nav">
            {hasActivePromos && (
              <a href="#promo" className="nav-link nav-link-promo">
                Promo
              </a>
            )}
            <a href="#galleria" className="nav-link">
              Sale
            </a>
            <a href="#benefici" className="nav-link">
              Benefici
            </a>
            <a href="#piani" className="nav-link">
              Piani
            </a>
            <a href="#contatti" className="nav-link">
              Contatti
            </a>
          </nav>

          <a href="#contatti" className="button button-primary button-small">
            Inizia oggi
          </a>
        </div>
      </header>

      <main id="top">
        <audio ref={audioRef} loop preload="auto">
          <source src="/audio/gym-theme.mp3" type="audio/mpeg" />
          Il tuo browser non supporta l'audio HTML5.
        </audio>

        {/* HERO CON VIDEO DRONE A TUTTO SCHERMO */}
        <section className="hero-section">
          <video
            ref={heroVideoRef}
            className="hero-video-bg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/hero.jpeg"
          >
            <source src="/drone.mp4" type="video/mp4" />
          </video>

          <div className="hero-video-overlay" />
          <div className="hero-glow" />

          <div className="container hero-grid">
            <div className="hero-column">
              <div className="hero-badges-row">
                <div className="hero-badge">Spingi. Mangia. Ripeti.</div>
                <div className="hero-badge hero-badge-record">
                  ★ La più grande sala pesi del Bellunese
                </div>
              </div>

              <h1 className="hero-title">
                Trasforma il tuo corpo.{" "}
                <span className="accent">Spingi oggi.</span>
              </h1>

              <p className="hero-text">
                <strong>SIN GYM</strong> è la{" "}
                <span className="accent-inline">
                  più grande sala pesi del Bellunese
                </span>{" "}
                a Seren del Grappa, vicino Feltre — <strong>APERTA H24</strong>.
                <br />
                Allenati in un ambiente vero, diretto e costruito per ottenere
                risultati.
              </p>

              <div className="hero-actions">
                <a href="#contatti" className="button button-primary">
                  Inizia oggi
                </a>
                <a
                  href={hasActivePromos ? "#promo" : "#piani"}
                  className="button button-secondary"
                >
                  {hasActivePromos ? "Vedi le Promo" : "Abbonati"}
                </a>

                <button
                  type="button"
                  className={`sound-button ${
                    isMusicPlaying ? "sound-button-active" : ""
                  }`}
                  onClick={toggleMusic}
                  aria-label={
                    isMusicPlaying ? "Disattiva musica" : "Attiva musica"
                  }
                >
                  <span className="sound-button-dot" />
                  <span className="sound-button-text">
                    {isMusicPlaying ? "Sound OFF" : "Sound Experience"}
                  </span>
                </button>
              </div>

              <div className="hero-socials">
                <span className="hero-socials-label">Seguici su</span>
                <a
                  href="https://www.instagram.com/palestrasingym/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-link"
                >
                  @palestrasingym
                </a>
                <span className="hero-socials-sep">•</span>
                <a
                  href="https://www.facebook.com/FusSpak/?locale=it_IT"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-link"
                >
                  Facebook
                </a>
              </div>
            </div>

            <div className="hero-column hero-column-right">
              <div className="hero-glass-panel">
                <div className="hero-glass-top">
                  <div className="hero-top-tag">
                    <span>H24 / 7 GIORNI</span>
                    <span className="hero-top-tag-dot" />
                    <span>SEREN DEL GRAPPA (BL)</span>
                  </div>

                  <button
                    type="button"
                    className="hero-video-toggle"
                    onClick={toggleHeroVideo}
                    aria-label={
                      isVideoPlaying
                        ? "Metti in pausa il video di sfondo"
                        : "Avvia il video di sfondo"
                    }
                  >
                    {isVideoPlaying ? "❚❚ Pausa" : "▶ Play"}
                  </button>
                </div>

                <div>
                  <div className="section-kicker">SIN GYM</div>
                  <div className="hero-overlay-title">
                    No excuses. Just results.
                  </div>
                </div>

                <div className="hero-stats">
                  <div className="stat-card">
                    <div className="stat-label">Focus</div>
                    <div className="stat-value">
                      Forza • Definizione • Energia
                    </div>
                  </div>

                  <div className="stat-card stat-card-highlight">
                    <div className="stat-label stat-label-highlight">
                      Coaching su richiesta
                    </div>
                    <div className="stat-value stat-value-highlight">
                      Un coach. Solo per te.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BARRA STORIE IN EVIDENZA STILE INSTAGRAM */}
        <section className="stories-strip" aria-label="Collegamenti rapidi">
          <div className="container">
            <div className="stories-row">
              {storyHighlights.map((story) => (
                <a
                  key={story.id}
                  href={story.href}
                  className={`story-item ${
                    story.accent === "red" ? "story-item-urgent" : ""
                  }`}
                >
                  <div className="story-ring">
                    <div className="story-inner">{renderStoryIcon(story.id)}</div>
                  </div>
                  <span className="story-label">{story.label}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* SEZIONE PROMOZIONI A TEMPO LIMITATO */}
        {hasActivePromos && (
          <section id="promo" className="section section-promo">
            <div className="container">
              <div className="section-header">
                <p className="section-kicker section-kicker-red">
                  Offerte a tempo limitato
                </p>
                <h2 className="section-title">
                  Promozioni <span className="accent">in corso</span>.
                </h2>
                <p className="section-text">
                  Blocca ora la tua promo direttamente su WhatsApp prima che
                  scada il timer: allo scadere del tempo l'offerta non sarà più
                  disponibile.
                </p>
              </div>

              <div
                className={`promo-grid ${
                  activePromos.length === 1 ? "promo-grid-single" : ""
                }`}
              >
                {activePromos.map((promo) => {
                  const countdown = promo.endDate
                    ? formatCountdown(promo.endDate, nowMs)
                    : null;

                  return (
                    <article
                      key={promo.id}
                      className={`promo-card ${
                        promo.urgent ? "promo-card-urgent" : "promo-card-loyalty"
                      }`}
                    >
                      <div className="promo-card-top">
                        <span
                          className={`promo-pill ${
                            promo.urgent
                              ? "promo-pill-red"
                              : "promo-pill-green"
                          }`}
                        >
                          {promo.badge}
                        </span>
                        <span className="promo-expiry-tag">
                          {promo.expiryLabel}
                        </span>
                      </div>

                      <p className="promo-audience">{promo.audience}</p>
                      <h3 className="promo-title">{promo.title}</h3>

                      <div className="promo-price-box">
                        {promo.oldPrice && (
                          <span className="promo-old-price">
                            {promo.oldPrice}
                          </span>
                        )}
                        <span className="promo-price">{promo.price}</span>
                        {promo.priceSuffix && (
                          <span className="promo-price-suffix">
                            {promo.priceSuffix}
                          </span>
                        )}
                      </div>

                      {promo.highlightNote && (
                        <div className="promo-highlight-bar">
                          {promo.highlightNote}
                        </div>
                      )}

                      <p className="promo-description">{promo.description}</p>

                      <ul className="plan-features promo-perks">
                        {promo.perks.map((perk) => (
                          <li key={perk} className="plan-feature">
                            <span className="plan-dot" />
                            {perk}
                          </li>
                        ))}
                      </ul>

                      {countdown && (
                        <div
                          className="countdown-box"
                          aria-label="Tempo rimanente per la promozione"
                        >
                          <div className="countdown-label">Scade tra</div>
                          <div className="countdown-grid">
                            <div className="countdown-unit">
                              <span className="countdown-num">
                                {countdown.days}
                              </span>
                              <span className="countdown-txt">GG</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-unit">
                              <span className="countdown-num">
                                {countdown.hours}
                              </span>
                              <span className="countdown-txt">ORE</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-unit">
                              <span className="countdown-num">
                                {countdown.minutes}
                              </span>
                              <span className="countdown-txt">MIN</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-unit">
                              <span className="countdown-num">
                                {countdown.seconds}
                              </span>
                              <span className="countdown-txt">SEC</span>
                            </div>
                          </div>
                        </div>
                      )}

                      <a
                        href={buildWhatsAppUrl(promo.whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button button-primary promo-cta"
                      >
                        Blocca la promo su WhatsApp
                      </a>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* GALLERIA DINAMICA */}
        <section id="galleria" className="section container">
          <div className="section-header">
            <p className="section-kicker">
              Le nostre sale • La più grande sala pesi del Bellunese
            </p>
            <h2 className="section-title">
              La tua sala pesi. Una foto alla volta.
            </h2>
            <p className="section-text">
              Spazi veri, attrezzatura vera, atmosfera giusta. La sala pesi più
              grande della provincia di Belluno, pensata per chi viene ad
              allenarsi davvero.
            </p>
          </div>

          {GYM_GALLERY.length > 0 && (
            <div
              className="gallery-showcase"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="gallery-counter">
                {currentSlide + 1} / {GYM_GALLERY.length}
              </div>

              <img
                key={currentSlide}
                src={GYM_GALLERY[currentSlide]}
                alt={`Sala pesi SIN GYM ${currentSlide + 1}`}
                className={`gallery-showcase-image ${
                  isFading ? "gallery-showcase-image-fade" : ""
                }`}
                draggable="false"
              />

              <button
                type="button"
                className="gallery-arrow gallery-arrow-left"
                onClick={prevSlide}
                aria-label="Foto precedente"
              >
                ‹
              </button>

              <button
                type="button"
                className="gallery-arrow gallery-arrow-right"
                onClick={nextSlide}
                aria-label="Foto successiva"
              >
                ›
              </button>

              <div className="gallery-dots">
                {GYM_GALLERY.map((_, index) => (
                  <button
                    key={index}
                    className={`gallery-dot ${
                      index === currentSlide ? "gallery-dot-active" : ""
                    }`}
                    onClick={() => goToSlide(index)}
                    aria-label={`Vai alla slide ${index + 1}`}
                    type="button"
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* FASCIA MOTIVAZIONALE INSTAGRAM WIN THE DAY */}
        <section className="manifesto-band" aria-label="Motto SIN GYM">
          <div className="container manifesto-inner">
            <span className="manifesto-kicker">SIN GYM MENTALITY</span>
            <div className="manifesto-title">WIN THE DAY</div>
            <p className="manifesto-sub">
              LA PIÙ GRANDE SALA PESI DEL BELLUNESE • H24 • SEREN DEL GRAPPA
            </p>
          </div>
        </section>

        {/* BENEFICI */}
        <section id="benefici" className="section container">
          <div className="section-header">
            <p className="section-kicker">Perché scegliere SIN GYM</p>
            <h2 className="section-title">
              Un ambiente premium per chi prende sul serio i risultati.
            </h2>
            <p className="section-text">
              SIN GYM è pensata per chi cerca qualcosa di più di una palestra:
              la sala pesi più grande del Bellunese, accesso H24, atmosfera
              esclusiva, allenamento senza caos e un’identità forte costruita
              intorno alla performance.
            </p>
          </div>

          <div className="card-grid">
            {benefits.map((item, idx) => (
              <div key={item.title} className="feature-card">
                <div className="feature-top">
                  <div className="feature-line" />
                  <span className="feature-index">0{idx + 1}</span>
                </div>
                <h3 className="card-title">{item.title}</h3>
                <p className="card-text">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* APPROCCIO */}
        <section className="section section-muted section-bordered">
          <div className="container approach-grid">
            <div>
              <p className="section-kicker">Il nostro approccio</p>
              <h2 className="section-title">
                Allenati in un ambiente pulito, potente e motivante.
              </h2>
              <p className="section-text">
                Niente fronzoli inutili. Solo un’identità forte, attrezzatura di
                qualità, supporto concreto e una direzione chiara: aiutarti a
                migliorare davvero.
              </p>
            </div>

            <div className="approach-list">
              {[
                "La più grande sala pesi del Bellunese",
                "Coaching orientato ai risultati",
                "Spazi essenziali ma d’impatto",
                "Esperienza premium senza caos",
              ].map((point) => (
                <div key={point} className="approach-item">
                  <span className="approach-slash">{"//"}</span>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PER CHI È SIN GYM */}
        <section className="section container">
          <div className="section-header section-header-row">
            <div>
              <p className="section-kicker">PER CHI È SIN GYM</p>
              <h2 className="section-title">
                Se vuoi cambiare davvero, sei nel posto giusto.
              </h2>
            </div>
          </div>

          <div className="card-grid">
            {testimonials.map((item) => (
              <div key={item.name} className="feature-card feature-card-crew">
                <p className="card-text">{item.text}</p>
                <div className="testimonial-name">{item.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ABBONAMENTI STILE PASS METALLICO */}
        <section id="piani" className="section section-muted section-bordered">
          <div className="container">
            <div className="section-header">
              <p className="section-kicker">Abbonamenti</p>
              <h2 className="section-title">
                Scegli il piano giusto per il tuo ritmo.
              </h2>
              {hasActivePromos && (
                <p className="section-text">
                  Listino standard SIN GYM — guarda anche le{" "}
                  <a href="#promo" className="inline-promo-link">
                    promozioni attive a tempo limitato
                  </a>
                  .
                </p>
              )}
            </div>

            <div className="plans-grid">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className={`plan-card ${
                    plan.featured ? "plan-card-featured" : "plan-card-default"
                  }`}
                >
                  <div className="plan-pass-slot" aria-hidden="true" />

                  <div className="plan-header">
                    <h3 className="card-title">{plan.name}</h3>
                    {plan.saving && (
                      <span
                        className={`plan-badge ${
                          plan.featured ? "plan-badge-strong" : "plan-badge-soft"
                        }`}
                      >
                        {plan.saving}
                      </span>
                    )}
                  </div>

                  <div className="plan-price-row">
                    <span className="plan-price">{plan.price}</span>
                    <span className="plan-note">{plan.note}</span>
                  </div>

                  <ul className="plan-features">
                    {plan.features.map((feature) => (
                      <li key={feature} className="plan-feature">
                        <span className="plan-dot" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={buildWhatsAppUrl(plan.whatsappText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`plan-button button ${
                      plan.featured ? "button-primary" : "button-secondary"
                    }`}
                  >
                    Abbonati
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTATTI */}
        <section id="contatti" className="section container">
          <div className="contact-card contact-card-split">
            <div className="contact-brand-col">
              <img
                src="/logo-singym_v3.png"
                alt="SIN GYM emblema"
                className="contact-emblem"
              />
              <div>
                <p className="section-kicker">INIZIA ORA</p>
                <h2 className="section-title">Spingi con NOI!</h2>
                <p className="section-text">
                  Scrivici direttamente su WhatsApp per informazioni,
                  abbonamenti, promozioni attive o per venire a vedere la sala
                  pesi.
                </p>
              </div>
            </div>

            <div className="form-grid contact-cta-col">
              <a
                href={buildWhatsAppUrl(
                  "Ciao, vorrei informazioni per iscrivermi a SIN GYM"
                )}
                className="button button-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Scrivici su WhatsApp
              </a>
              <p className="cta-note">
                Nessun impegno. Ti rispondiamo al più presto.
              </p>
            </div>
          </div>
        </section>

        {/* DOVE SIAMO */}
        <section id="dove-siamo" className="section container">
          <div className="section-header">
            <p className="section-kicker">Dove siamo</p>
            <h2 className="section-title">Vieni a trovarci</h2>
            <p className="section-text">
              SIN GYM si trova in <span className="accent">Via Industrie 16</span>, a{" "}
              <span className="accent">Rasai di Seren del Grappa</span>.
            </p>

            <p className="section-text">
              È la <strong>più grande sala pesi del Bellunese</strong>: la
              soluzione ideale per chi cerca una palestra vicino Feltre aperta
              24 ore su 24, 7 giorni su 7, con accesso libero e un ambiente
              pensato per forza, ipertrofia e allenamento concreto.
            </p>
          </div>

          <div className="map-frame-wrap">
            <iframe
              title="Mappa SIN GYM Seren del Grappa"
              src="https://www.google.com/maps?q=46.00339650773597,11.868644171165121&z=15&output=embed"
              width="100%"
              height="340"
              style={{ border: 0, borderRadius: "14px", display: "block" }}
              loading="lazy"
            />
          </div>

          <div style={{ marginTop: "20px" }}>
            <a
              href="https://maps.app.goo.gl/BjW6AbrBnJLWS4KGA"
              target="_blank"
              rel="noopener noreferrer"
              className="button button-primary"
            >
              Apri su Google Maps
            </a>
          </div>
        </section>
      </main>

      {!cookieAccepted && (
        <div className="cookie-banner">
          <div className="container cookie-banner-inner">
            <p className="cookie-banner-text">
              Questo sito utilizza cookie tecnici e strumenti collegati a
              servizi di terze parti per migliorare l’esperienza di navigazione.
              Continuando, accetti l’uso dei cookie. Leggi la nostra{" "}
              <a href="/privacy.html">Privacy Policy</a> e la{" "}
              <a href="/cookie.html">Cookie Policy</a>.
            </p>

            <button
              type="button"
              className="button button-primary cookie-banner-button"
              onClick={acceptCookies}
            >
              Accetta
            </button>
          </div>
        </div>
      )}

      <footer
        className={`site-footer ${
          !cookieAccepted ? "site-footer-with-cookie-banner" : ""
        }`}
      >
        <div className="container footer-inner">
          <div className="footer-brand">
            <img
              src="/logo-singym_v3.png"
              alt="SIN GYM"
              className="footer-logo"
            />
            <span>
              SIN GYM — La più grande sala pesi del Bellunese · Via Industrie
              16, Seren del Grappa (BL)
            </span>
          </div>

          <div className="footer-links">
            <a
              href="https://www.instagram.com/palestrasingym/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <a
              href="https://www.facebook.com/FusSpak/?locale=it_IT"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook
            </a>
            <a
              href={buildWhatsAppUrl(
                "Ciao, vorrei informazioni per iscrivermi a SIN GYM"
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            <a href="/privacy.html">Privacy Policy</a>
            <a href="/cookie.html">Cookie Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
