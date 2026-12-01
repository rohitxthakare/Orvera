import hero_img from "../assets/hero_img.png";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div className="flex flex-col sm:flex-row border border-gray-300">

      <div className="flex justify-center items-center w-full py-10">
        <div className="flex flex-col justify-center items-start px-6">
          <p className="text-2xl sm:text-3xl md:text-4xl text-gray-500 mb-3">
            EXPLORE OUR BEST SELLERS
          </p>

          <h1 className="text-xl sm:text-2xl text-gray-800 mb-5">
            and Latest Collections
          </h1>

          <Link
            to="/collection"
            className="border-b border-gray-800 pb-1 hover:text-gray-500"
          >
            SHOP NOW
          </Link>
        </div>
      </div>

      <img
        src={hero_img}
        className="w-full sm:w-1/2"
        alt="Latest collection"
      />

    </div>
  );
};

export default Hero;