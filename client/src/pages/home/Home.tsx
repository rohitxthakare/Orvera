import Hero from '../../components/Hero'
import LatestCollection from './LatestCollection'
import BestSeller from './BestSeller'
import OurPolicy from '../../components/OurPolicy'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import Contact from './Contact'

const Home = () => {
  return (
    <div className="w-full">
      <Navbar />

      <Hero />
      <LatestCollection />
      <BestSeller />
      <OurPolicy />
      <Contact />

      <Footer />
    </div>
  )
}

export default Home