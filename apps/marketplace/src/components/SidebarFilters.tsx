import React from "react";

interface SidebarFiltersProps {
  category: string;
  setCategory: (val: string) => void;
  distance: number;
  setDistance: (val: number) => void;
  quantityRange: string;
  setQuantityRange: (val: string) => void;
}

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  category,
  setCategory,
  distance,
  setDistance,
  quantityRange,
  setQuantityRange,
}) => {
  return (
    <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-6">
      <div className="bg-surface dark:bg-inverse-surface/10 rounded-lg p-6 shadow-level-2 border border-outline-variant dark:border-outline/30 transition-colors duration-200">
        <h2 className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim mb-4">
          Filters
        </h2>
        <div className="space-y-4">
          {/* Category */}
          <div>
            <label className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant block mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md transition-colors duration-200"
            >
              <option value="All Categories">All Categories</option>
              <option value="Bakery">Bakery</option>
              <option value="Produce">Produce</option>
              <option value="Dairy">Dairy</option>
              <option value="Prepared Meals">Prepared Meals</option>
            </select>
          </div>

          {/* Distance */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">
                Distance
              </label>
              <span className="text-label-sm font-semibold text-primary dark:text-primary-fixed-dim">
                {distance} mi
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={distance}
              onChange={(e) => setDistance(Number(e.target.value))}
              className="w-full accent-primary dark:accent-primary-fixed-dim cursor-pointer"
            />
            <div className="flex justify-between text-label-sm font-label-sm text-outline dark:text-outline-variant mt-1">
              <span>1 mi</span>
              <span>50 mi</span>
            </div>
          </div>

          {/* Quantity Required */}
          <div>
            <label className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant block mb-2">
              Quantity Required
            </label>
            <select
              value={quantityRange}
              onChange={(e) => setQuantityRange(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md transition-colors duration-200"
            >
              <option value="Any">Any</option>
              <option value="< 10">&lt; 10 lbs/units</option>
              <option value="10-50">10 - 50 lbs/units</option>
              <option value="> 50">&gt; 50 lbs/units</option>
            </select>
          </div>
        </div>
      </div>
    </aside>
  );
};
