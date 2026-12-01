import ProductItem from "../../components/ProductItem";
import type { Product } from "../../redux/productSlice";

interface RelatedProductsProps {
  products: Product[];
  productId: string;
  category: string;
}

const RelatedProducts = ({
  products,
  productId,
  category,
}: RelatedProductsProps) => {

  const related = products
    .filter((item) =>
      item._id !== productId &&
      item.category === category
    )
    .slice(0, 5);

  return (
    <div className="my-16 max-w-6xl mx-auto">

      <div className="text-center mb-8">
        <h2 className="text-gray-500 text-xl">
          RELATED PRODUCTS
        </h2>

        <p className="text-sm text-gray-600 mt-2">
          Explore more products you might like.
        </p>
      </div>

      {related.length > 0 ? (
        <div className="flex flex-wrap justify-center">
          {related.map((item) => (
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
        <p className="py-6 text-center text-sm text-gray-500">
          No related products found.
        </p>
      )}

    </div>
  );
};

export default RelatedProducts;