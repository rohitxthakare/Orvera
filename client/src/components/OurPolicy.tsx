import exchange_icon from "../assets/exchange_icon.png";
import quality_icon from "../assets/quality_icon.png";
import support_img from "../assets/support_img.png";

const OurPolicy = () => {
  return (
    <div className="w-full my-12 flex flex-col sm:flex-row justify-around gap-8 text-center text-gray-500">
      <div>
        <img
          src={exchange_icon}
          className="w-12 mx-auto mb-3"
          alt="Exchange"
        />
        <p className="mb-2">Return & Exchange Policy</p>
        <p className="text-sm text-gray-400">
          Quick & easy 10-day return window.
        </p>
      </div>

      <div>
        <img
          src={quality_icon}
          className="w-12 mx-auto mb-3"
          alt="Quality"
        />
        <p className="mb-2">Our Quality Policy</p>
        <p className="text-sm text-gray-400">
          Revora is quality you can trust.
        </p>
      </div>

      <div>
        <img
          src={support_img}
          className="w-12 mx-auto mb-3"
          alt="Support"
        />
        <p className="mb-2">Best Customer Support</p>
        <p className="text-sm text-gray-400">
          Your support, anytime, anywhere.
        </p>
      </div>
    </div>
  );
};

export default OurPolicy;