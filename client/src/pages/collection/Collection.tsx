import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import type { ChangeEvent } from "react";
import type { Product } from "../../redux/productSlice";

import { setSearch } from "../../redux/searchSlice";
import ProductItem from "../../components/ProductItem";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import search_icon from "../../assets/search_icon.png";

type SortType = "relevant" | "low-high" | "high-low";

const Collection = () => {
  const dispatch = useAppDispatch();

  const products = useAppSelector((state) => state.products.products);
  const search = useAppSelector((state) => state.search.search);

  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string[]>([]);
  const [sortType, setSortType] = useState<SortType>("relevant");

  const categories = [...new Set(products.map((item) => item.category))];

  const toggleCategory = (e: ChangeEvent<HTMLInputElement>) => {

    if (category.includes(e.target.value)) {
      setCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setCategory((prev) => [...prev, e.target.value]);
    }
  };

  const applyCategory = () => {
    let productsCopy = [...products];

    if (search) {
      productsCopy = productsCopy.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        category.includes(item.category)
      );
    }

    if (sortType === "low-high") {
      productsCopy.sort((a, b) => a.price - b.price);
    } else if (sortType === "high-low") {
      productsCopy.sort((a, b) => b.price - a.price);
    }

    setCategoryProducts(productsCopy);
  };

  useEffect(() => {
    applyCategory();
  }, [category, search, sortType]);

  return (
    <div className="w-full">
      <Navbar />

      <div className="px-4 sm:px-8 md:px-12 lg:px-16">

        <div className="flex justify-center border-gray-200 bg-gray-50">
          <div className="flex items-center w-3/4 sm:w-1/2 px-4 py-2 my-5 border border-gray-400 rounded-full">
            <input
              value={search}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                dispatch(setSearch(e.target.value))
              }
              className="w-full text-sm outline-none bg-inherit"
              type="text"
              placeholder="Search..."
            />

            <img
              className="w-4"
              src={search_icon}
              alt="Search"
            />
          </div>
        </div>

        <div className="my-12">
          <div className="text-center mb-8">
            <h2 className="text-gray-500 text-xl">
              ALL COLLECTIONS
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              Explore our complete collection and find the perfect
              products that match your style.
            </p>
          </div>

          <div className="flex flex-col gap-6 pt-6 sm:flex-row sm:gap-10">

            <div className="w-full sm:w-48">

              <div className="border border-gray-300 pl-5 py-3">
                <p className="mb-3 text-sm font-medium">
                  CATEGORIES
                </p>

                {categories.length > 0 ? (
                  <div className="flex flex-col gap-2 text-sm text-gray-700">
                    {categories.map((cat, idx) => (
                      <label
                        key={idx}
                        className="flex gap-2 cursor-pointer"
                      >
                        <input
                          className="w-3"
                          type="checkbox"
                          value={cat}
                          onChange={toggleCategory}
                          checked={category.includes(cat)}
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No categories found.
                  </p>
                )}
              </div>

              <button
                className="px-4 py-2 mt-2 text-white bg-black"
                onClick={() => setCategory([])}
              >
                Clear Categories
              </button>

            </div>

            <div className="flex-1">

              <div className="flex justify-end mb-6">
                <select
                  value={sortType}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setSortType(e.target.value as SortType)
                  }
                  className="px-2 text-sm border border-gray-300"
                >
                  <option value="relevant">Sort by: Relevant</option>
                  <option value="low-high">Sort by: Low to High</option>
                  <option value="high-low">Sort by: High to Low</option>
                </select>
              </div>

              {categoryProducts.length > 0 ? (
                <div className="flex flex-wrap">
                  {categoryProducts.map((item) => (
                    <div
                      key={item._id}
                      className="w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5 px-2 mb-6"
                    >
                      <ProductItem
                        id={item._id}
                        name={item.name}
                        image={item.image}
                        price={item.price}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-10 text-center text-gray-500">
                  No products found.
                </p>
              )}

            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Collection;