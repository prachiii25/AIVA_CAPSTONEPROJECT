import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HeaderGreeting from '../components/HeaderGreeting';
import ActionButtons from '../components/ActionButtons';
import MetricsSection from '../components/MetricsSection';
import StudioIntelligenceBanner from '../components/StudioIntelligenceBanner';
import WorkbenchFocus from '../components/WorkbenchFocus';
import FulfillmentQueue from '../components/FulfillmentQueue';
import BottomNav from '../components/BottomNav';
import NewCraftModal from '../components/NewCraftModal';
import VirtualStudioModal from '../components/VirtualStudioModal';
import AskAivaModal from '../components/AskAivaModal';
import StarredProductsModal from '../components/StarredProductsModal';
import CustomerInboxModal from '../components/CustomerInboxModal';
import EditProfileModal from '../components/EditProfileModal';
import TechSupportModal from '../components/TechSupportModal';
import SellerVerificationModal from '../components/SellerVerificationModal';
import SiteFooter from '../components/SiteFooter';
import { LANGUAGES, translations } from '../translations';

/**
 * Featured 4th product for Product Overview (appended only if not already present)
 */
const TERRACOTTA_VASE_PRODUCT = {
  id: 'featured-terracotta-vase',
  name: 'Handcrafted Terracotta Flower Vase',
  craftSpecs: 'Hand-thrown Terracotta • Home Decor',
  category: 'Home Decor',
  description:
    'A beautiful handmade terracotta vase featuring traditional artisan craftsmanship.',
  price: 550,
  stockCount: 10,
  isLowStock: false,
  soldCount: 0,
  imageUrl: '/images/terracotta-vase.jpg',
  images: ['/images/terracotta-vase.jpg'],
  hasSync: false,
  isStarred: false,
};

/**
 * DashboardPage Component
 * Main Seller Dashboard view (protected by JWT authentication).
 */
export default function DashboardPage({ user }) {
  const navigate = useNavigate();
  const isDemoMode = sessionStorage.getItem('aiva_demo_seller') === 'true';

  // Helper to safely read Demo Mode state from localStorage so refreshes don't reset changes
  const loadDemoData = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  // Navigation tab state (defaults to 'dashboard', can switch to 'settings')
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modal display states
  const [isNewCraftModalOpen, setIsNewCraftModalOpen] = useState(false);
  const [isVirtualStudioOpen, setIsVirtualStudioOpen] = useState(false);
  const [isAskAivaOpen, setIsAskAivaOpen] = useState(false);
  const [isStarredModalOpen, setIsStarredModalOpen] = useState(false);
  const [isCustomerInboxOpen, setIsCustomerInboxOpen] = useState(false);
  const [inboxSeen, setInboxSeen] = useState(() =>
    loadDemoData('aiva_demo_inbox_seen', false)
  );
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isTechSupportOpen, setIsTechSupportOpen] = useState(false);
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);

  // Seller Verification state (persisted in localStorage in Demo Mode)
  const [verificationData, setVerificationData] = useState(() =>
    loadDemoData('aiva_demo_verification', null)
  );

  useEffect(() => {
    if (isDemoMode && verificationData) {
      localStorage.setItem('aiva_demo_verification', JSON.stringify(verificationData));
    }
  }, [verificationData, isDemoMode]);

  // Seller Tech Support tickets state (persisted in localStorage in Demo Mode)
  const [supportTickets, setSupportTickets] = useState(() =>
    loadDemoData('aiva_demo_tickets', [])
  );

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_tickets', JSON.stringify(supportTickets));
    }
  }, [supportTickets, isDemoMode]);

  // Editable Profile & Studio Name state (persisted in localStorage in Demo Mode)
  const savedDemoProfile = isDemoMode ? loadDemoData('aiva_demo_profile', {}) : {};
  const [artisanName, setArtisanName] = useState(
    savedDemoProfile.artisanName || user?.fullName || 'Clara'
  );
  const [studioName, setStudioName] = useState(
    savedDemoProfile.studioName || user?.studioName || 'Kala Clay & Textiles'
  );
  const [studioNameDraft, setStudioNameDraft] = useState(
    savedDemoProfile.studioName || user?.studioName || 'Kala Clay & Textiles'
  );
  const [craftSpecialty, setCraftSpecialty] = useState(
    savedDemoProfile.craftSpecialty || user?.craftSpecialty || 'Pottery & Handloom Weaving'
  );
  const [profilePhoto, setProfilePhoto] = useState(
    savedDemoProfile.profilePhoto ||
      user?.profilePhoto ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
  );

  // Active UI language state (Demo Mode prefers localStorage; DB Mode uses user.language)
  const [language, setLanguage] = useState(() => {
    if (isDemoMode) {
      return loadDemoData('aiva_demo_language', 'en');
    }
    if (user?.language && translations[user.language]) return user.language;
    return loadDemoData('aiva_demo_language', 'en');
  });
  const t = translations[language] || translations.en;

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_language', JSON.stringify(language));
    }
  }, [language, isDemoMode]);

  useEffect(() => {
    if (!isDemoMode) {
      if (user?.fullName) setArtisanName(user.fullName);
      if (user?.studioName) {
        setStudioName(user.studioName);
        setStudioNameDraft(user.studioName);
      }
      if (user?.craftSpecialty) setCraftSpecialty(user.craftSpecialty);
      if (user?.profilePhoto) setProfilePhoto(user.profilePhoto);
      if (user?.language && translations[user.language]) {
        setLanguage(user.language);
      }
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem(
        'aiva_demo_profile',
        JSON.stringify({ artisanName, studioName, craftSpecialty, profilePhoto })
      );
    }
  }, [artisanName, studioName, craftSpecialty, profilePhoto, isDemoMode]);

  // Load real dashboard data from /api/dashboard/summary when authenticated with backend
  useEffect(() => {
    if (isDemoMode) return;
    let isMounted = true;

    async function loadDashboard() {
      try {
        const res = await fetch('/api/dashboard/summary', {
          method: 'GET',
          credentials: 'include',
        });
        if (!res.ok || !isMounted) return;
        const data = await res.json();

        if (Array.isArray(data.products) && data.products.length > 0) {
          const mappedProducts = data.products.map((p) => ({
            id: p._id,
            name: p.name,
            craftSpecs: p.craftSpecs,
            category: p.category || 'Ceramics',
            description: p.description || '',
            price: p.price,
            stockCount: p.stockCount,
            isLowStock: p.stockCount <= 2,
            soldCount: p.soldCount,
            imageUrl: p.images?.[0] || '/images/speckled-mug.jpg',
            images: p.images?.length ? p.images : ['/images/speckled-mug.jpg'],
            hasSync: false,
            isStarred: p.isStarred,
          }));

          const hasVase = mappedProducts.some(
            (p) => p.name?.toLowerCase() === TERRACOTTA_VASE_PRODUCT.name.toLowerCase()
          );
          setCrafts(hasVase ? mappedProducts : [...mappedProducts, TERRACOTTA_VASE_PRODUCT]);
        }

        if (Array.isArray(data.reviews)) {
          setReviews(
            data.reviews.map((r) => ({
              id: r._id,
              customer: r.customerName,
              product: r.productName,
              rating: r.rating || 5,
              date: 'Recent',
              comment: r.message,
              reply: r.reply || '',
            }))
          );
        }

        if (Array.isArray(data.queries)) {
          setQueries(
            data.queries.map((q) => ({
              id: q._id,
              customer: q.customerName,
              product: q.productName,
              time: 'Recent',
              question: q.message,
              reply: q.reply || '',
            }))
          );
        }

        const pendingOrder = data.orders?.find((o) => o.orderNumber === '1084');
        if (pendingOrder) {
          setPendingOrderId(pendingOrder._id);
          setIsLabelPrinted(Boolean(pendingOrder.isLabelPrinted));
        }

        // Also load seller's tech support tickets
        const supportRes = await fetch('/api/support', {
          method: 'GET',
          credentials: 'include',
        });
        if (supportRes.ok && isMounted) {
          const supportData = await supportRes.json();
          if (Array.isArray(supportData.tickets)) {
            setSupportTickets(supportData.tickets);
          }
        }

        // Load seller verification status
        const verRes = await fetch('/api/verification', {
          method: 'GET',
          credentials: 'include',
        });
        if (verRes.ok && isMounted) {
          const verData = await verRes.json();
          if (verData.verification) {
            setVerificationData(verData.verification);
          }
        }
      } catch {
        // Keep starter data if backend is unreachable
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, [isDemoMode]);

  // Live search query state
  const [searchQuery, setSearchQuery] = useState('');

  // Sample Customer Reviews & Queries (persisted in localStorage in Demo Mode)
  const [reviews, setReviews] = useState(() =>
    loadDemoData('aiva_demo_reviews', [
      {
        id: 'rev-1',
        customer: 'Elena Ward',
        product: 'Order #1082 • Speckled Terracotta Mug',
        rating: 5,
        date: 'Today',
        comment: 'The glaze on this piece is breathtaking in person.',
        reply: '',
      },
      {
        id: 'rev-2',
        customer: 'Marcus Chen',
        product: 'Order #1079 • Handwoven Harvest Basket',
        rating: 5,
        date: '2d ago',
        comment: 'Super sturdy weaving and smells like natural grass. Looks great in my living room!',
        reply: 'Thank you Marcus! Glad it fits your space so well.',
      },
    ])
  );

  const [queries, setQueries] = useState(() =>
    loadDemoData('aiva_demo_queries', [
      {
        id: 'q-1',
        customer: 'Priya Nair',
        product: 'Speckled Terracotta Mug',
        time: '1h ago',
        question: 'Hi! Can you make a set of 6 mugs with a matte olive glaze?',
        reply: '',
      },
      {
        id: 'q-2',
        customer: 'David Ross',
        product: 'Handwoven Harvest Basket',
        time: '4h ago',
        question: 'Do you offer wholesale pricing if I order 12 baskets for a boutique?',
        reply: '',
      },
    ])
  );

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_reviews', JSON.stringify(reviews));
    }
  }, [reviews, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_queries', JSON.stringify(queries));
    }
  }, [queries, isDemoMode]);

  const handleReplyReview = async (id, replyText) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply: replyText } : r)));
    showToast('Reply posted to customer review!');
    if (!isDemoMode) {
      fetch(`/api/dashboard/inbox/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reply: replyText }),
      }).catch(() => {});
    }
  };

  const handleReplyQuery = async (id, replyText) => {
    setQueries((prev) => prev.map((q) => (q.id === id ? { ...q, reply: replyText } : q)));
    showToast('Answer sent to customer!');
    if (!isDemoMode) {
      fetch(`/api/dashboard/inbox/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reply: replyText }),
      }).catch(() => {});
    }
  };

  // Toast feedback state for quick action confirmations
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Preloaded crafts (synced with Products page localStorage in Demo Mode)
  const [crafts, setCrafts] = useState(() => {
    const baseCrafts = loadDemoData('aiva_demo_crafts', [
      {
        id: 1,
        name: 'Speckled Terracotta Mug',
        craftSpecs: 'Oregon Red Clay • Kiln #2',
        category: 'Ceramics',
        price: 44.0,
        stockCount: 2,
        isLowStock: true,
        soldCount: 14,
        imageUrl: '/images/speckled-mug.jpg',
        images: ['/images/speckled-mug.jpg'],
        hasSync: false,
        isStarred: true,
      },
      {
        id: 2,
        name: 'Handwoven Harvest Basket',
        craftSpecs: 'Natural Grass • Hand-braided',
        category: 'Woven Goods',
        price: 96.0,
        stockCount: 8,
        isLowStock: false,
        soldCount: 4,
        imageUrl: '/images/harvest-basket.jpg',
        images: ['/images/harvest-basket.jpg'],
        hasSync: false,
        isStarred: false,
      },
      {
        id: 3,
        name: 'Embroidered Seagrass Tote',
        craftSpecs: 'Handwoven Seagrass • Floral Motif',
        category: 'Woven Goods',
        price: 78.0,
        stockCount: 6,
        isLowStock: false,
        soldCount: 9,
        imageUrl: '/images/seagrass-basket.jpg',
        images: ['/images/seagrass-basket.jpg'],
        hasSync: false,
        isStarred: false,
      },
      TERRACOTTA_VASE_PRODUCT,
    ]);

    const hasVaseInBase = baseCrafts.some(
      (c) => c.name?.toLowerCase() === TERRACOTTA_VASE_PRODUCT.name.toLowerCase()
    );
    const withVase = hasVaseInBase ? baseCrafts : [...baseCrafts, TERRACOTTA_VASE_PRODUCT];

    if (!isDemoMode) return withVase;

    // Sync starred status with Products page catalog ('aiva_artisan_products_v3')
    const catalogProducts = loadDemoData('aiva_artisan_products_v3', []);
    if (!Array.isArray(catalogProducts) || catalogProducts.length === 0) return withVase;
    return withVase.map((c) => {
      const match = catalogProducts.find(
        (p) => p.name?.toLowerCase() === c.name?.toLowerCase()
      );
      return match ? { ...c, isStarred: Boolean(match.favorite) } : c;
    });
  });

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_crafts', JSON.stringify(crafts));
    }
  }, [crafts, isDemoMode]);

  // Handler to add a newly created craft into state
  const handleAddCraft = (newCraft) => {
    setCrafts((prev) => [newCraft, ...prev]);
    showToast(`Craft "${newCraft.name}" added to your catalog!`);
  };

  // Add one or more photos to an existing product gallery
  const handleAddProductPhotos = (id, newUrls) => {
    setCrafts((prev) =>
      prev.map((craft) => {
        if (craft.id !== id) return craft;
        const existing = craft.images && craft.images.length > 0 ? craft.images : [craft.imageUrl];
        return {
          ...craft,
          images: [...existing, ...newUrls],
        };
      })
    );
    showToast(`Added ${newUrls.length} ${newUrls.length === 1 ? 'photo' : 'photos'} to product!`);
    if (!isDemoMode) {
      fetch(`/api/dashboard/products/${id}/photos`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ newImages: newUrls }),
      }).catch(() => {});
    }
  };

  // Toggle starred status on a craft product (and sync with Products page in Demo Mode)
  const handleToggleStar = (id) => {
    setCrafts((prev) => {
      const updated = prev.map((craft) =>
        craft.id === id ? { ...craft, isStarred: !craft.isStarred } : craft
      );

      if (isDemoMode) {
        const toggled = updated.find((c) => c.id === id);
        if (toggled) {
          try {
            const catalog = JSON.parse(localStorage.getItem('aiva_artisan_products_v3') || '[]');
            if (Array.isArray(catalog) && catalog.length > 0) {
              const syncedCatalog = catalog.map((p) =>
                p.name?.toLowerCase() === toggled.name?.toLowerCase()
                  ? { ...p, favorite: toggled.isStarred }
                  : p
              );
              localStorage.setItem('aiva_artisan_products_v3', JSON.stringify(syncedCatalog));
            }
          } catch {
            // Ignore storage errors
          }
        }
      }

      return updated;
    });

    if (!isDemoMode) {
      fetch(`/api/dashboard/products/${id}/star`, {
        method: 'PATCH',
        credentials: 'include',
      }).catch(() => {});
    }
  };

  // Handler for syncing inventory
  const handleSyncItem = (id) => {
    const item = crafts.find((c) => c.id === id);
    showToast(`Synced ${item?.name || 'item'} across online channels!`);
  };

  // Shipping label state kept in DashboardPage & persisted in Demo Mode
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [isLabelPrinted, setIsLabelPrinted] = useState(() =>
    loadDemoData('aiva_demo_label_printed', false)
  );

  useEffect(() => {
    if (isDemoMode) {
      localStorage.setItem('aiva_demo_label_printed', JSON.stringify(isLabelPrinted));
    }
  }, [isLabelPrinted, isDemoMode]);

  // Handler for printing shipping label
  const handlePrintLabel = (orderId) => {
    setIsLabelPrinted(true);
    showToast(`Shipping label for Order #${orderId} generated & sent to printer.`);
    if (!isDemoMode && pendingOrderId) {
      fetch(`/api/dashboard/orders/${pendingOrderId}/print-label`, {
        method: 'PATCH',
        credentials: 'include',
      }).catch(() => {});
    }
  };

  // Handler for forecasting raw materials via AIVA AI Assistant
  const handleForecastClick = () => setIsAskAivaOpen(true);

  // Filter crafts based on live search query (matches name or craftSpecs)
  const filteredCrafts = crafts.filter((craft) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      craft.name.toLowerCase().includes(q) ||
      craft.craftSpecs.toLowerCase().includes(q)
    );
  });

  // Handler for submitting a Tech Support ticket
  const handleSubmitSupportTicket = async ({ category, subject, description }) => {
    if (isDemoMode) {
      const demoTicket = {
        id: `ticket-${Date.now()}`,
        category,
        subject,
        description,
        status: 'Open',
      };
      setSupportTickets((prev) => [demoTicket, ...prev]);
      showToast('Support ticket submitted! Our team will reach out soon.');
      return;
    }

    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ category, subject, description }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ticket) {
          setSupportTickets((prev) => [data.ticket, ...prev]);
        }
        showToast('Support ticket submitted! Our team will reach out soon.');
      } else {
        showToast('Could not submit ticket. Please try again.');
      }
    } catch {
      showToast('Network error submitting support ticket.');
    }
  };

  // Handler for submitting Seller Verification KYC application
  const handleSubmitVerification = async (formData) => {
    const allChecksDone = Boolean(
      formData.mobileVerified && formData.emailVerified && formData.bankVerified
    );
    const nextStatus = allChecksDone ? 'Verified' : 'Under Review';

    if (isDemoMode) {
      setVerificationData({ ...formData, status: nextStatus });
      showToast(
        allChecksDone
          ? 'Congratulations! Your business is now Verified.'
          : 'Verification application submitted! Complete OTP & bank checks for instant badge.'
      );
      return;
    }

    try {
      const res = await fetch('/api/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.verification) setVerificationData(data.verification);
        showToast(
          data.isVerified
            ? 'Congratulations! Your business is now Verified.'
            : 'Verification application submitted! Status: Under Review.'
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || 'Could not submit verification.');
      }
    } catch {
      showToast('Network error submitting verification.');
    }
  };

  const isBusinessVerified = Boolean(
    user?.isVerified || verificationData?.status === 'Verified'
  );

  // Shared navigation handler
  const handleNavigate = (tabId) => {
    if (tabId === 'products') {
      navigate('/products');
      return;
    }
    if (tabId === 'assistant') {
      setIsAskAivaOpen(true);
      return;
    }
    setActiveTab(tabId);
  };

  // Logout handler calling backend /api/auth/logout and redirecting to /sign-in
  const handleLogout = async () => {
    sessionStorage.removeItem('aiva_demo_seller');
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Proceed to sign-in even if network fails
    }
    navigate('/sign-in', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#222326] flex flex-col font-sans">
      
      {/* 1. TOP HEADER & BRAND NAVIGATION */}
      <Navbar
        t={t}
        activeNav={activeTab}
        artisanName={artisanName}
        studioName={studioName}
        isVerified={isBusinessVerified}
        profilePhoto={profilePhoto}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={filteredCrafts}
        onSelectSearchResult={() => {
          setActiveTab('dashboard');
          setTimeout(() => {
            document.getElementById('workbench-focus')?.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
        starredCount={crafts.filter((c) => c.isStarred).length}
        onOpenStarred={() => setIsStarredModalOpen(true)}
        unreadInboxCount={inboxSeen ? 0 : queries.filter((q) => !q.reply).length}
        onOpenInbox={() => {
          setInboxSeen(true);
          localStorage.setItem('aiva_demo_inbox_seen', JSON.stringify(true));
          setIsCustomerInboxOpen(true);
        }}
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {/* 2. FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#142234] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-lg border border-white/10 flex items-center gap-2 animate-in fade-in slide-in-from-top duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 3. MAIN DASHBOARD CONTENT AREA */}
      <main className="relative flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-7">
        {/* Subtle left-margin botanical leaf watermark */}
        <svg
          width="90"
          height="150"
          viewBox="0 0 90 150"
          fill="none"
          aria-hidden="true"
          className="hidden xl:block fixed left-0 top-[360px] text-[#E6DCD0]/70 pointer-events-none"
        >
          <path
            d="M0 130C22 105 34 78 48 38M18 104C36 98 52 100 66 108M28 78C46 70 62 72 74 78M38 54C52 46 64 46 74 50"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Conditional rendering based on bottom navigation tab */}
        {activeTab === 'dashboard' && (
          <>
            {/* Editorial Hero Section with Greeting, Stacked CTAs & Right Ceramic Arch */}
            <div className="relative overflow-hidden rounded-3xl pt-2 pb-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-4 z-10 py-2">
                  <HeaderGreeting t={t} />
                  <ActionButtons
                    t={t}
                    onOpenVirtualStudio={() => setIsVirtualStudioOpen(true)}
                    onAskAiva={() => setIsAskAivaOpen(true)}
                  />
                </div>

                {/* Right Editorial Botanical + Ceramic Arch Accent (Desktop/Tablet) */}
                <div className="hidden md:flex items-end justify-end relative shrink-0 -mb-4">
                  {/* Soft warm oval backdrop */}
                  <div className="absolute right-24 bottom-0 w-56 h-36 rounded-full bg-[#F3ECE1]/70 blur-xl pointer-events-none" />

                  {/* Subtle botanical leaf silhouette */}
                  <svg
                    width="140"
                    height="150"
                    viewBox="0 0 140 150"
                    fill="none"
                    aria-hidden="true"
                    className="relative z-10 text-[#DFD3C3] -mr-10 pointer-events-none"
                  >
                    <path
                      d="M100 145C84 102 72 62 28 20M78 104C56 100 40 104 26 112M68 78C44 70 28 70 16 76M56 52C42 42 32 30 28 16M82 84C98 70 112 62 128 60"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Rounded arch ceramic mug photo */}
                  <div className="relative z-10 w-72 h-40 rounded-l-full rounded-r-2xl overflow-hidden border border-[#EAE1D4] shadow-sm bg-[#F3ECE1]">
                    <img
                      src="/images/speckled-mug.jpg"
                      alt="Handcrafted ceramic mug"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/55 via-transparent to-transparent" />
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-white/85 backdrop-blur-sm text-[#5C5852] border border-[#E8DFD0]">
                      {t.batchOpen || 'Batch #48 – Ongoing'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Studio Metrics Cards: Activity + 3-Col (Catalog, Orders to Ship, Low Stock Alert) */}
            <MetricsSection
              t={t}
              crafts={crafts}
              onShipNow={() => {
                document.getElementById('order-status')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* AI Studio Intelligence Banner */}
            <StudioIntelligenceBanner t={t} onForecastClick={handleForecastClick} />

            {/* Product Overview: Active Crafts Grid */}
            <div id="workbench-focus">
              <WorkbenchFocus
                t={t}
                items={filteredCrafts}
                onSyncItem={handleSyncItem}
                onToggleStar={handleToggleStar}
                onAddPhotos={handleAddProductPhotos}
                onOpenAllItems={() => navigate('/products')}
              />
            </div>

            {/* Order Status: Dispatch & Order Management */}
            <div id="order-status">
              <FulfillmentQueue
                t={t}
                isLabelPrinted={isLabelPrinted}
                onPrintLabel={handlePrintLabel}
                onViewReview={() => setIsCustomerInboxOpen(true)}
              />
            </div>
          </>
        )}

        {/* View when user clicks "Settings" tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6 pb-20">
            <div>
              <h2 className="text-2xl font-serif font-bold text-[#1F2429]">
                {t.studioSettings}
              </h2>
              <p className="text-sm text-[#7B776F]">
                {t.studioSettingsSubtitle}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#EFE9DE] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#FAF5EC]">
                <div>
                  <h4 className="font-semibold text-sm text-[#1F2429]">{t.studioNameLabel}</h4>
                  <p className="text-xs text-[#7B776F]">{t.studioNameDesc}</p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!studioNameDraft.trim()) return;
                    setStudioName(studioNameDraft.trim());
                    showToast(`Studio name updated to "${studioNameDraft.trim()}"`);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={studioNameDraft}
                    onChange={(e) => setStudioNameDraft(e.target.value)}
                    placeholder="Enter studio name..."
                    className="text-xs bg-[#FAF7F2] border border-[#EFE9DE] rounded-lg px-3 py-1.5 font-medium text-[#1F2429] outline-none focus:ring-2 focus:ring-[#A8422B]/30 w-44 sm:w-52"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#A8422B] hover:bg-[#8E341F] text-white transition-colors"
                  >
                    {t.save}
                  </button>
                </form>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-[#FAF5EC]">
                <div>
                  <h4 className="font-semibold text-sm text-[#1F2429]">{t.interfaceLanguage}</h4>
                  <p className="text-xs text-[#7B776F]">{t.interfaceLanguageDesc}</p>
                </div>
                <select
                  value={language}
                  onChange={(e) => {
                    const selectedCode = e.target.value;
                    setLanguage(selectedCode);
                    localStorage.setItem('aiva_demo_language', JSON.stringify(selectedCode));
                    if (!isDemoMode) {
                      fetch('/api/dashboard/profile', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ language: selectedCode }),
                      }).catch(() => {});
                    }
                    const langObj = LANGUAGES.find((l) => l.code === selectedCode);
                    showToast(`Language switched to ${langObj?.label || selectedCode}`);
                  }}
                  className="text-xs bg-[#FAF7F2] border border-[#EFE9DE] rounded-lg px-3 py-1.5 font-medium text-[#1F2429] outline-none cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-[#FAF5EC]">
                <div>
                  <h4 className="font-semibold text-sm text-[#1F2429]">
                    {t.applyVerification || 'Apply for Verification'}
                  </h4>
                  <p className="text-xs text-[#7B776F]">
                    {verificationData?.status
                      ? `Application status: ${verificationData.status}`
                      : t.applyVerificationDesc ||
                        'Complete KYC, business, and bank verification for Verified Maker badge'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVerificationOpen(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#A8422B] hover:bg-[#8E341F] text-white transition-colors shrink-0"
                >
                  {verificationData?.status
                    ? verificationData.status
                    : t.applyVerification || 'Apply for Verification'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <h4 className="font-semibold text-sm text-[#1F2429]">
                    {t.techSupport || 'Tech Support'}
                  </h4>
                  <p className="text-xs text-[#7B776F]">
                    {t.techSupportDesc || 'Facing a technical issue on the studio? Report it here'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTechSupportOpen(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#142234] hover:bg-[#1B2F49] text-white transition-colors shrink-0"
                >
                  {t.raiseTicket || 'Raise Ticket'}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* 4. SITE FOOTER */}
      <SiteFooter
        t={t}
        onOpenVirtualStudio={() => setIsVirtualStudioOpen(true)}
        onOpenVerification={() => setIsVerificationOpen(true)}
        onOpenTechSupport={() => setIsTechSupportOpen(true)}
        onOpenInbox={() => setIsCustomerInboxOpen(true)}
        onOpenSettings={() => setActiveTab('settings')}
        onOpenProducts={() => navigate('/products')}
      />

      {/* 5. MODALS */}
      <NewCraftModal
        isOpen={isNewCraftModalOpen}
        onClose={() => setIsNewCraftModalOpen(false)}
        onAddCraft={handleAddCraft}
      />

      <VirtualStudioModal
        isOpen={isVirtualStudioOpen}
        onClose={() => setIsVirtualStudioOpen(false)}
      />

      <AskAivaModal
        isOpen={isAskAivaOpen}
        onClose={() => setIsAskAivaOpen(false)}
        user={user}
      />

      <StarredProductsModal
        isOpen={isStarredModalOpen}
        onClose={() => setIsStarredModalOpen(false)}
        starredItems={crafts.filter((c) => c.isStarred)}
        onToggleStar={handleToggleStar}
      />

      <CustomerInboxModal
        isOpen={isCustomerInboxOpen}
        onClose={() => setIsCustomerInboxOpen(false)}
        reviews={reviews}
        queries={queries}
        onReplyReview={handleReplyReview}
        onReplyQuery={handleReplyQuery}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        artisanName={artisanName}
        studioName={studioName}
        craftSpecialty={craftSpecialty}
        profilePhoto={profilePhoto}
        verificationStatus={verificationData?.status}
        onOpenVerification={() => setIsVerificationOpen(true)}
        onSaveProfile={({
          artisanName: newName,
          studioName: newStudio,
          craftSpecialty: newSpecialty,
          profilePhoto: newPhoto,
        }) => {
          setArtisanName(newName);
          setStudioName(newStudio);
          setStudioNameDraft(newStudio);
          setCraftSpecialty(newSpecialty);
          if (newPhoto) setProfilePhoto(newPhoto);
          if (!isDemoMode) {
            fetch('/api/dashboard/profile', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                fullName: newName,
                studioName: newStudio,
                craftSpecialty: newSpecialty,
                profilePhoto: newPhoto,
              }),
            }).catch(() => {});
          }
          showToast('Profile updated!');
        }}
      />

      <TechSupportModal
        isOpen={isTechSupportOpen}
        onClose={() => setIsTechSupportOpen(false)}
        tickets={supportTickets}
        onSubmitTicket={handleSubmitSupportTicket}
      />

      <SellerVerificationModal
        isOpen={isVerificationOpen}
        onClose={() => setIsVerificationOpen(false)}
        existingVerification={verificationData}
        defaultName={artisanName}
        defaultEmail={user?.email || ''}
        defaultStudio={studioName}
        onSubmitVerification={handleSubmitVerification}
      />

      {/* 5. BOTTOM NAVIGATION BAR */}
      <BottomNav
        t={t}
        activeTab={activeTab}
        onSelectTab={handleNavigate}
      />

    </div>
  );
}

