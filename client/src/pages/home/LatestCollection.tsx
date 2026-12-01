import { useAppSelector } from "../../redux/hooks";
import ProductItem from "../../components/ProductItem";

const LatestCollection = () => {
  const products = useAppSelector((state) => state.products.products);

  const latestProducts = products.slice(0, 5);

  return (
    <div className="my-12">
      <div className="text-center mb-8">
        <h2 className="text-gray-500 text-xl">LATEST COLLECTIONS</h2>

        <p className="text-sm text-gray-600 mt-2">
          Step into a world of elegance with our Latest Collections,
          thoughtfully chosen to elevate your style.
        </p>
      </div>

      <div className="flex flex-wrap mx-10">
        {latestProducts.map((item) => (
          <div
            key={item._id}
            className="px-2 w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5 mb-6"
          >
            <ProductItem
              id={item._id}
              image={item.image}
              name={item.name}
              price={item.price}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LatestCollection;