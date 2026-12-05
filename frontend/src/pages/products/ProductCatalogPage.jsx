import React, { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, Sparkles } from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import SearchBar from '../../components/products/SearchBar';
import CategoryChips from '../../components/products/CategoryChips';
import StatsStrip from '../../components/products/StatsStrip';
import ProductGrid from '../../components/products/ProductGrid';
import StudioNote from '../../components/products/StudioNote';
import AddProductModal from '../../components/products/AddProductModal';
import Toast from '../../components/products/Toast';
import BottomNav from '../../components/BottomNav';
import Navbar from '../../components/Navbar';
import StarredProductsModal from '../../components/StarredProductsModal';
import AskAivaModal from '../../components/AskAivaModal';
import SiteFooter from '../../components/SiteFooter';
import { translations } from '../../translations';

import {
  getProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  toggleFavorite,
  resetMockData
} from '../../services/productApi';

export default function ProductCatalogPage({ user }) {
  const navigate = useNavigate();
  const [isStarredModalOpen, setIsStarredModalOpen] = useState(false);
  const [isAskAivaOpen, setIsAskAivaOpen] = useState(false);

  const savedLang = (() => {
    try {
      const val = JSON.parse(localStorage.getItem('aiva_demo_language') || 'null');
      return val || user?.language || 'en';
    } catch {
      return user?.language || 'en';
    }
  })();
  const t = translations[savedLang] || translations.en;

  const savedProfile = (() => {
    try {
      return JSON.parse(localStorage.getItem('aiva_demo_profile') || '{}');
    } catch {
      return {};
    }
  })();
  // State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [batchView, setBatchView] = useState('ACTIVE');
  const [batchYear, setBatchYear] = useState('all');
  const [batchMonth, setBatchMonth] = useState('all');

  // Modals & Navigation
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const batchYears = [...new Set(products.map(product =>
    new Date(product.launchedAt || product.createdAt).getFullYear()
  ))].sort((a, b) => b - a);
  const batchMonths = [...new Set(products
    .filter(product => batchYear === 'all' ||
      new Date(product.launchedAt || product.createdAt).getFullYear() === Number(batchYear))
    .map(product => new Date(product.launchedAt || product.createdAt).getMonth())
  )].sort((a, b) => a - b);
  const visibleProducts = batchView === 'FINISHED'
    ? products.filter(product => {
        const launchedAt = new Date(product.launchedAt || product.createdAt);
        return (batchYear === 'all' || launchedAt.getFullYear() === Number(batchYear)) &&
          (batchMonth === 'all' || launchedAt.getMonth() === Number(batchMonth));
      })
    : products;

  useEffect(() => {
    if (batchView !== 'FINISHED') return;
    if (batchYear !== 'all' && !batchYears.includes(Number(batchYear))) {
      setBatchYear('all');
      setBatchMonth('all');
    } else if (batchMonth !== 'all' && !batchMonths.includes(Number(batchMonth))) {
      setBatchMonth('all');
    }
  }, [batchView, batchYear, batchMonth, products]);

  // Fetch products from the service layer
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts({
        search: searchQuery,
        category: activeCategory,
        sort: sortBy,
        batch: batchView,
      });
      setProducts(data);
    } catch (err) {
      console.error("Error fetching inventory:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activeCategory, sortBy, batchView]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Inline Stock Update with Optimistic UI
  const handleStockChange = async (productId, newStock) => {
    // 1. Optimistic local update
    const previousProducts = [...products];
    const targetProduct = products.find(p => p.id === productId);
    const targetName = targetProduct?.name || 'Product';

    setProducts(prev =>
      prev.map(p => {
        if (p.id === productId) {
          const threshold = p.lowStockThreshold || 4;
          let status = 'IN_STOCK';
          if (newStock <= 0) status = 'OUT_OF_STOCK';
          else if (newStock <= threshold) status = 'LOW_STOCK';
          return { ...p, stock: newStock, status };
        }
        return p;
      })
    );

    setToast({
      message: `Stock for "${targetName}" updated to ${newStock}`,
      type: 'success'
    });

    // 2. Service layer sync
    try {
      await updateProductStock(productId, newStock);
    } catch (err) {
      console.error("Stock update failed, rolling back:", err);
      setProducts(previousProducts);
      setToast({
        message: 'Could not update stock on server. Reverted changes.',
        type: 'error'
      });
    }
  };

  // Toggle favorite
  const handleToggleFavorite = async (productId) => {
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, favorite: !p.favorite } : p))
    );
    try {
      await toggleFavorite(productId);
    } catch (e) {
      console.error(e);
    }
  };

  // Save (Create or Update) Product
  const handleSaveProduct = async (productData) => {
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, productData);
        setProducts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
        setToast({
          message: `"${updated.name}" updated successfully`,
          type: 'success'
        });
      } else {
        const created = await createProduct(productData);
        setProducts(prev => [created, ...prev]);
        setToast({
          message: `"${created.name}" added to your catalog`,
          type: 'success'
        });
      }
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Error saving product.', type: 'error' });
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId) => {
    const confirm = window.confirm("Are you sure you want to remove this craft from your catalog?");
    if (!confirm) return;

    const previousProducts = [...products];
    setProducts(prev => prev.filter(p => p.id !== productId));
    setToast({ message: 'Product removed from catalog', type: 'success' });

    try {
      await deleteProduct(productId);
    } catch (err) {
      console.error(err);
      setProducts(previousProducts);
      setToast({ message: 'Failed to delete product', type: 'error' });
    }
  };

  // Open Edit Modal
  const handleEditClick = (product) => {
    setEditingProduct(product);
    setIsAddModalOpen(true);
  };

  // Open Add Modal
  const handleAddClick = () => {
    setEditingProduct(null);
    setIsAddModalOpen(true);
  };

  // Reset to initial mock dataset
  const handleResetData = () => {
    resetMockData();
    fetchProducts();
    setToast({ message: 'Catalog restored to 6 default artisan masterpieces.', type: 'success' });
  };

  // Logout handler matching Dashboard
  const handleLogout = async () => {
    sessionStorage.removeItem('aiva_demo_seller');
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore network error on demo logout
    }
    navigate('/sign-in', { replace: true });
  };

  return (
    <div className="min-h-screen bg-artisan-bg text-neutral flex flex-col font-sans selection:bg-secondary-100 selection:text-secondary-dark">
      
      {/* Shared Top Bar matching Dashboard */}
      <Navbar
        t={t}
        activeNav="products"
        artisanName={savedProfile.artisanName || user?.fullName || 'Clara'}
        studioName={savedProfile.studioName || user?.studioName || 'Kala Clay & Textiles'}
        isVerified={Boolean(
          user?.isVerified ||
            (() => {
              try {
                const v = JSON.parse(localStorage.getItem('aiva_demo_verification') || 'null');
                return v?.status === 'Verified';
              } catch {
                return false;
              }
            })()
        )}
        profilePhoto={
          savedProfile.profilePhoto ||
          user?.profilePhoto ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={products}
        onSelectSearchResult={(item) => setSearchQuery(item.name)}
        starredCount={products.filter((p) => p.favorite).length}
        onOpenStarred={() => setIsStarredModalOpen(true)}
        onOpenInbox={() => navigate('/seller/dashboard')}
        onOpenEditProfile={() => navigate('/seller/dashboard')}
        onNavigate={(tabId) => {
          if (tabId === 'dashboard' || tabId === 'settings') {
            navigate('/seller/dashboard');
          } else if (tabId === 'assistant') {
            setIsAskAivaOpen(true);
          }
        }}
        onLogout={handleLogout}
      />

      {/* Main Container: Responsive up to 5xl matching Dashboard */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        
        {/* 2. Page Header: Editorial Title, Subtitle, and Action Pills */}
        <section aria-label="Catalog Title and Action" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif font-medium text-3xl sm:text-4xl text-[#1F2429] tracking-tight">
                Products
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#E8F4EA] text-[#2D6A4F] border border-[#CDE6D1]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]" />
                Live Inventory
              </span>
            </div>
            <p className="text-sm text-[#6F6B63] mt-1">
              Manage your handcrafted catalog, pricing, and batch inventory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Ask AIVA quick pill */}
            <button
              type="button"
              onClick={() => setIsAskAivaOpen(true)}
              className="min-h-touch px-3.5 py-2 rounded-full bg-[#F7F1E8] hover:bg-[#EFE6D9] text-[#2B2623] border border-[#E5DCCF] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B54624]" />
              <span>Ask AIVA</span>
            </button>

            {/* Quick refresh button */}
            <button
              type="button"
              onClick={handleResetData}
              title="Refresh product catalog"
              className="min-h-touch px-3.5 py-2 rounded-full bg-white hover:bg-[#FAF7F2] text-[#7B776F] border border-[#EFE9DE] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Refresh</span>
            </button>

            {/* "+ Add Product" CTA */}
            <button
              type="button"
              onClick={handleAddClick}
              className="flex-1 sm:flex-none min-h-touch px-5 py-2.5 rounded-full bg-[#B54624] hover:bg-[#9C3A1C] text-white font-semibold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all hover:-translate-y-0.5 hover:shadow-md"
              aria-label="Add new craft product"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Product</span>
            </button>
          </div>
        </section>

        {/* 3. Search Bar with Voice Input */}
        <section aria-label="Search Catalog">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onVoiceResult={(recognizedText) => {
              setSearchQuery(recognizedText);
            }}
          />
        </section>

        {/* 4. Category Filter Chips (Horizontally Scrollable) */}
        <section aria-label="Categories">
          <CategoryChips
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
        </section>

        <section aria-label="Product batch" className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-neutral">Product batches</h2>
          <div className="inline-flex w-fit rounded-full border border-[#EFE9DE] bg-white p-1 shadow-sm" role="group" aria-label="Choose product batch">
            {[
              { value: 'ACTIVE', label: 'Current Batch' },
              { value: 'FINISHED', label: 'Old Batches' },
            ].map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setBatchView(value);
                  setBatchYear('all');
                  setBatchMonth('all');
                }}
                aria-pressed={batchView === value}
                className={`min-h-[38px] rounded-full px-5 text-xs sm:text-sm font-semibold transition-colors ${
                  batchView === value
                    ? 'bg-[#142234] text-white shadow-sm'
                    : 'text-[#7B776F] hover:text-[#1F2429] hover:bg-[#FAF7F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {batchView === 'FINISHED' && (
          <section aria-label="Filter old batches by launch date" className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-neutral">View old batches by launch date</h2>
            <div className="flex flex-wrap gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-neutral-muted">
                Year
                <select
                  value={batchYear}
                  onChange={event => {
                    setBatchYear(event.target.value);
                    setBatchMonth('all');
                  }}
                  className="min-h-[40px] min-w-36 rounded-xl border border-artisan-border bg-white px-3 text-sm text-neutral"
                >
                  <option value="all">All years</option>
                  {batchYears.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-neutral-muted">
                Month
                <select
                  value={batchMonth}
                  onChange={event => setBatchMonth(event.target.value)}
                  className="min-h-[40px] min-w-36 rounded-xl border border-artisan-border bg-white px-3 text-sm text-neutral"
                >
                  <option value="all">All months</option>
                  {batchMonths.map(month => (
                    <option key={month} value={month}>
                      {new Date(2000, month).toLocaleDateString('en-IN', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        )}

        {/* 5. Stats Strip (3 tiles) */}
        <section aria-label="Inventory Overview">
          <StatsStrip products={visibleProducts} />
        </section>

        {/* 6. Product List / Responsive Grid */}
        <section aria-label="Product Grid">
          <ProductGrid
            products={visibleProducts}
            loading={loading}
            error={error}
            batchView={batchView}
            sort={sortBy}
            onSortChange={setSortBy}
            onStockChange={handleStockChange}
            onEdit={handleEditClick}
            onDelete={handleDeleteProduct}
            onToggleFavorite={handleToggleFavorite}
            onAddProductClick={handleAddClick}
            onRetry={fetchProducts}
          />
        </section>

        {/* 7. Studio Note Quote Card at Bottom */}
        <section aria-label="Studio Reflection" className="pt-4">
          <StudioNote />
        </section>

      </main>

      {/* Modals & Popovers */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
      />

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Starred Products Modal */}
      <StarredProductsModal
        isOpen={isStarredModalOpen}
        onClose={() => setIsStarredModalOpen(false)}
        starredItems={products
          .filter((p) => p.favorite)
          .map((p) => ({
            id: p.id,
            name: p.name,
            craftSpecs: p.craftMeta || p.category,
            price: p.price,
            stockCount: p.stock,
            isLowStock: p.stock <= (p.lowStockThreshold || 4),
            imageUrl: p.imageUrl,
          }))}
        onToggleStar={handleToggleFavorite}
      />

      <AskAivaModal
        isOpen={isAskAivaOpen}
        onClose={() => setIsAskAivaOpen(false)}
        user={user}
      />

      {/* Site Footer */}
      <SiteFooter
        t={t}
        onOpenVirtualStudio={() => navigate('/seller/dashboard')}
        onOpenVerification={() => navigate('/seller/dashboard')}
        onOpenTechSupport={() => navigate('/seller/dashboard')}
        onOpenInbox={() => navigate('/seller/dashboard')}
        onOpenSettings={() => navigate('/seller/dashboard')}
        onOpenProducts={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Shared Bottom Navigation Bar */}
      <BottomNav
        t={t}
        activeTab="products"
        onSelectTab={(tabId) => {
          if (tabId === 'dashboard' || tabId === 'settings') {
            navigate('/seller/dashboard');
          } else if (tabId === 'assistant') {
            setIsAskAivaOpen(true);
          }
        }}
      />

    </div>
  );
}
