import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Category,
  IngredientItem,
  Product,
  PurchaseRecord,
  RestaurantSettings,
} from '../../../types';
import { apiRequest, formatMoney } from '../../../lib/api';

interface MenuInventoryViewProps {
  tab: string;
  token: string;
  products: Product[];
  categories: Category[];
  ingredients: IngredientItem[];
  purchases: PurchaseRecord[];
  settings: RestaurantSettings;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

export const MenuInventoryView: React.FC<MenuInventoryViewProps> = ({
  tab,
  token,
  products,
  categories,
  ingredients,
  purchases,
  settings,
  onRefresh,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [newCat, setNewCat] = useState({ name: '', chineseName: '', description: '' });
  const [newIng, setNewIng] = useState({
    name: '',
    category: 'Pantry',
    unit: 'kg',
    stockQty: 10,
    minStock: 4,
    costPerUnit: 12,
    supplier: '',
    linkedProductId: '',
  });
  const [restockTarget, setRestockTarget] = useState<IngredientItem | null>(null);
  const [restockQty, setRestockQty] = useState(5);
  const [restockCost, setRestockCost] = useState(50);

  const sym = settings.currencySymbol;
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  const openNewDish = () => {
    setEditing({
      name: '',
      chineseName: '',
      categoryId: categories[0]?.id || '',
      price: 24,
      costPrice: 8,
      description: '',
      story: '',
      accentHue: '#214e3f',
      ingredients: [],
      dietaryTags: [],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 15,
      servingNote: '',
      customizations: [],
    });
  };

  useEffect(() => {
    if (tab === 'add_dish' && !editing) {
      openNewDish();
    }
  }, [tab]);

  const saveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const isNew = !editing.id;
      const url = isNew ? '/api/admin/products' : `/api/admin/products/${editing.id}`;
      await apiRequest(url, {
        method: isNew ? 'POST' : 'PUT',
        token,
        body: JSON.stringify(editing),
      });
      onNotify(isNew ? 'Dish created & synced to storefront' : 'Dish updated');
      setEditing(null);
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save dish.');
    }
  };

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ url: string }>('/api/admin/upload', {
          method: 'POST',
          token,
          body: JSON.stringify({ dataUrl: reader.result }),
        });
        setEditing((prev) => (prev ? { ...prev, imageUrl: res.url } : prev));
        onNotify('Image uploaded');
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleDishField = async (p: Product, patch: Partial<Product>) => {
    try {
      await apiRequest(`/api/admin/products/${p.id}`, {
        method: 'PUT',
        token,
        body: JSON.stringify({ ...p, ...patch }),
      });
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const deleteDish = async (id: string) => {
    try {
      await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE', token });
      onNotify('Dish removed');
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete dish.');
    }
  };

  // Categories
  if (tab === 'categories') {
    const addCategory = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await apiRequest('/api/admin/categories', {
          method: 'POST',
          token,
          body: JSON.stringify(newCat),
        });
        setNewCat({ name: '', chineseName: '', description: '' });
        onNotify('Category added');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to add category.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Menu Categories ({categories.length})</h2>
        <form onSubmit={addCategory} className={`${cardCls} grid grid-cols-1 gap-3 sm:grid-cols-4 items-end`}>
          <input
            required
            placeholder="Category name"
            value={newCat.name}
            onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
            className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            placeholder="Chinese name (e.g. 点心)"
            value={newCat.chineseName}
            onChange={(e) => setNewCat((c) => ({ ...c, chineseName: e.target.value }))}
            className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            placeholder="Short description"
            value={newCat.description}
            onChange={(e) => setNewCat((c) => ({ ...c, description: e.target.value }))}
            className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <button
            type="submit"
            className="rounded-full bg-neutral-900 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            + Add Category
          </button>
        </form>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className={cardCls}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-xs text-teal-600">{c.chineseName}</p>
                </div>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-mono-tabular text-[11px] dark:bg-neutral-800">
                  {products.filter((p) => p.categoryId === c.id).length} dishes
                </span>
              </div>
              <p className="mt-2 text-xs text-neutral-500">{c.description}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Ingredients & Inventory Management
  if (tab === 'ingredients' || tab === 'inventory') {
    const lowStockCount = ingredients.filter((i) => i.stockQty <= i.minStock).length;

    const addIngredient = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await apiRequest('/api/admin/inventory/ingredients', {
          method: 'POST',
          token,
          body: JSON.stringify({
            name: newIng.name,
            category: newIng.category,
            unit: newIng.unit,
            stockQty: Number(newIng.stockQty),
            minStock: Number(newIng.minStock),
            costPerUnit: Number(newIng.costPerUnit),
            supplier: newIng.supplier || 'House Supplier',
            linkedProductIds: newIng.linkedProductId ? [newIng.linkedProductId] : [],
          }),
        });
        setNewIng({ name: '', category: 'Pantry', unit: 'kg', stockQty: 10, minStock: 4, costPerUnit: 12, supplier: '', linkedProductId: '' });
        onNotify('Ingredient tracked');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to add ingredient.');
      }
    };

    const adjustStock = async (item: IngredientItem, nextQty: number) => {
      try {
        await apiRequest(`/api/admin/inventory/ingredients/${item.id}`, {
          method: 'PATCH',
          token,
          body: JSON.stringify({ stockQty: Math.max(0, nextQty) }),
        });
        onNotify(
          nextQty <= 0 && settings.autoStockAvailability
            ? `${item.name} depleted — linked dishes auto-paused`
            : `${item.name} updated`
        );
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Stock adjustment failed.');
      }
    };

    const submitRestock = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!restockTarget) return;
      try {
        await apiRequest('/api/admin/inventory/purchase', {
          method: 'POST',
          token,
          body: JSON.stringify({
            ingredientId: restockTarget.id,
            quantity: Number(restockQty),
            totalCost: Number(restockCost),
            supplier: restockTarget.supplier,
          }),
        });
        setRestockTarget(null);
        onNotify('Restock logged & recorded as ingredient expense');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Restock failed.');
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Inventory &amp; Ingredient Control</h2>
            <p className="text-xs text-neutral-500">
              Auto-availability is {settings.autoStockAvailability ? 'ON — zero stock automatically pauses linked dishes' : 'OFF'}.
            </p>
          </div>
          {lowStockCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" /> {lowStockCount} Low Stock Alert{lowStockCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <form onSubmit={addIngredient} className={`${cardCls} grid grid-cols-2 gap-3 lg:grid-cols-6 items-end`}>
          <input
            required
            placeholder="Ingredient name"
            value={newIng.name}
            onChange={(e) => setNewIng((x) => ({ ...x, name: e.target.value }))}
            className="col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            type="number"
            step="0.5"
            placeholder="Stock qty"
            value={newIng.stockQty}
            onChange={(e) => setNewIng((x) => ({ ...x, stockQty: Number(e.target.value) }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            type="number"
            step="0.5"
            placeholder="Min alert"
            value={newIng.minStock}
            onChange={(e) => setNewIng((x) => ({ ...x, minStock: Number(e.target.value) }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <select
            value={newIng.linkedProductId}
            onChange={(e) => setNewIng((x) => ({ ...x, linkedProductId: e.target.value }))}
            className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          >
            <option value="">Link to dish...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-full bg-neutral-900 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            + Track Item
          </button>
        </form>

        <div className={cardCls}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Ingredient</th>
                  <th className="py-2 pr-3">Supplier</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2 pr-3">Unit Cost</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {ingredients.map((item) => {
                  const low = item.stockQty <= item.minStock;
                  const out = item.stockQty <= 0;
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-3 font-medium">{item.name}</td>
                      <td className="py-3 pr-3 text-neutral-500">{item.supplier}</td>
                      <td className="py-3 pr-3 font-mono-tabular font-semibold">
                        {item.stockQty} / min {item.minStock} {item.unit}
                      </td>
                      <td className="py-3 pr-3 font-mono-tabular">{formatMoney(item.costPerUnit, sym)}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            out
                              ? 'bg-rose-100 text-rose-700'
                              : low
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {out ? 'Depleted' : low ? 'Low Stock' : 'Healthy'}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => adjustStock(item, item.stockQty - 1)}
                          className="rounded-full border border-neutral-200 px-2.5 py-1 text-[10px] dark:border-neutral-700 cursor-pointer"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustStock(item, 0)}
                          className="rounded-full border border-rose-200 px-2.5 py-1 text-[10px] text-rose-600 cursor-pointer"
                        >
                          Set 0
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRestockTarget(item);
                            setRestockQty(10);
                            setRestockCost(Number((10 * item.costPerUnit).toFixed(2)));
                          }}
                          className="rounded-full bg-teal-600 px-3 py-1 text-[10px] font-semibold text-white cursor-pointer"
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Purchases */}
        <div className={cardCls}>
          <h3 className="mb-3 text-sm font-semibold">Purchase Records</h3>
          <div className="space-y-2 text-xs">
            {purchases.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b border-neutral-100 pb-2 last:border-0 dark:border-neutral-800">
                <div>
                  <span className="font-medium">{p.ingredientName}</span>
                  <span className="ml-2 text-neutral-500">+{p.quantity} from {p.supplier}</span>
                </div>
                <span className="font-mono-tabular font-semibold">{formatMoney(p.totalCost, sym)}</span>
              </div>
            ))}
          </div>
        </div>

        {restockTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setRestockTarget(null)}>
            <form
              onSubmit={submitRestock}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] bg-white p-6 dark:bg-[#14191c] space-y-4"
            >
              <h3 className="text-base font-semibold">Log Purchase: {restockTarget.name}</h3>
              <div>
                <label className="text-xs text-neutral-500">Quantity ({restockTarget.unit})</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={restockQty}
                  onChange={(e) => {
                    const q = Number(e.target.value);
                    setRestockQty(q);
                    setRestockCost(Number((q * restockTarget.costPerUnit).toFixed(2)));
                  }}
                  className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500">Total Cost ({sym})</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={restockCost}
                  onChange={(e) => setRestockCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRestockTarget(null)}
                  className="flex-1 rounded-full border border-neutral-200 py-2 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-teal-600 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm Restock
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Variations / Add-ons overview
  if (tab === 'variations' || tab === 'addons') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">
          {tab === 'variations' ? 'Dish Variations & Portion Groups' : 'Add-ons & Paid Extras'}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {products
            .filter((p) => p.customizations.length > 0)
            .map((p) => (
              <div key={p.id} className={cardCls}>
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{p.name}</p>
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="text-xs font-medium text-teal-600 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {p.customizations.map((g) => (
                    <div key={g.name} className="rounded-[14px] bg-neutral-50 p-3 text-xs dark:bg-neutral-900/60">
                      <p className="font-medium">
                        {g.name} {g.required && <span className="text-amber-600">(Required)</span>}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {g.options.map((opt) => (
                          <span key={opt.label} className="rounded-full bg-white px-2.5 py-0.5 border border-neutral-200 dark:bg-neutral-800 dark:border-neutral-700">
                            {opt.label} {opt.priceDelta > 0 ? `+${formatMoney(opt.priceDelta, sym)}` : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    );
  }

  // All Food Items / Add Dish / Featured Dishes / Availability
  const list = products.filter((p) => {
    if (tab === 'featured_dishes' && !p.featured) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.chineseName.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">
            {tab === 'featured_dishes'
              ? 'Featured Signature Dishes'
              : tab === 'availability'
              ? 'Availability & 86 Matrix'
              : `Menu Catalog (${list.length} dishes)`}
          </h2>
          <p className="text-xs text-neutral-500">
            Changes sync immediately to the live customer menu &amp; checkout totals.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewDish}
          className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add New Dish
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dishes..."
          className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-4 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
        />
      </div>

      <div className={cardCls}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
              <tr>
                <th className="py-2 pr-3">Dish</th>
                <th className="py-2 pr-3">Price / Cost</th>
                <th className="py-2 pr-3">Margin</th>
                <th className="py-2 pr-3">Featured</th>
                <th className="py-2 pr-3">Available</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
              {list.map((p) => {
                const margin =
                  p.costPrice !== undefined && p.price > 0
                    ? Math.round(((p.price - p.costPrice) / p.price) * 100)
                    : null;
                return (
                  <tr key={p.id}>
                    <td className="py-3 pr-3">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-[11px] text-neutral-500">{p.chineseName} · {p.prepMinutes}m</p>
                    </td>
                    <td className="py-3 pr-3 font-mono-tabular">
                      <span className="font-semibold">{formatMoney(p.price, sym)}</span>
                      <span className="ml-1.5 text-neutral-400">
                        / {formatMoney(p.costPrice || 0, sym)}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-mono-tabular text-teal-600 font-semibold">
                      {margin !== null ? `${margin}%` : '—'}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => toggleDishField(p, { featured: !p.featured })}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer ${
                          p.featured ? 'bg-amber-100 text-amber-800' : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800'
                        }`}
                      >
                        <Star className={`h-3 w-3 ${p.featured ? 'fill-current' : ''}`} />
                        {p.featured ? 'Yes' : 'No'}
                      </button>
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => toggleDishField(p, { available: !p.available })}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer ${
                          p.available ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {p.available ? 'Live' : '86 / Paused'}
                      </button>
                    </td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1 text-[11px] dark:border-neutral-700 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDish(p.id)}
                        className="text-neutral-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Dish Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditing(null)}>
            <form
              onSubmit={saveDish}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 sm:p-8 dark:bg-[#14191c] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{editing.id ? 'Edit Dish' : 'Add New Dish'}</h3>
                <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-neutral-500">Dish Name</label>
                  <input
                    required
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="mt-1 w-full rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500">Chinese Name</label>
                  <input
                    value={editing.chineseName || ''}
                    onChange={(e) => setEditing({ ...editing, chineseName: e.target.value })}
                    className="mt-1 w-full rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500">Category</label>
                  <select
                    value={editing.categoryId || categories[0]?.id}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="mt-1 w-full rounded-full border border-neutral-200 bg-transparent px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-neutral-500">Price ({sym})</label>
                    <input
                      type="number"
                      step="0.5"
                      min={1}
                      value={editing.price ?? 0}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                      className="mt-1 w-full rounded-full border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-500">Unit Cost ({sym})</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      value={editing.costPrice ?? 0}
                      onChange={(e) => setEditing({ ...editing, costPrice: Number(e.target.value) })}
                      className="mt-1 w-full rounded-full border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-neutral-500">Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-[16px] border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500">Dish Photo Upload</label>
                <div className="mt-1 flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    className="text-xs"
                  />
                  {editing.imageUrl && (
                    <img src={editing.imageUrl} alt="preview" className="h-10 w-10 rounded-full object-cover" />
                  )}
                </div>
              </div>
              <div className="flex items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.available)}
                    onChange={(e) => setEditing({ ...editing, available: e.target.checked })}
                  />
                  Available for order
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.featured)}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  Featured signature dish
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-neutral-200 px-5 py-2 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-neutral-900 px-6 py-2 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
                >
                  Save Dish
                </button>
              </div>
            </form>
          </div>
      )}
    </div>
  );
};
